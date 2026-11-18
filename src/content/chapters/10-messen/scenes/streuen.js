import * as THREE from 'three';
import { defineScene, point, cloud, line, circle, label, dispose, slider, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { HC_EV_NM } from '../../../../physics/constants.js';
import { v3 } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { nucleus } from '../../06-atomkern/scenes/lib/nucleus.js';
import { fluxTube } from '../../07-standardmodell/scenes/lib/flux.js';
import { tag } from '../../07-standardmodell/scenes/lib/tag.js';
import { lengthText } from './lib/units.js';

// Ein Elektronenstrahl trifft ein Ziel, in drei Stufen der Energie: 100 eV auf ein Atom, 100 MeV
// auf einen Goldkern, 20 GeV auf ein Proton. Jede Stufe hat ihren eigenen Massstab: Das Ziel misst
// im Bild immer gleich viel (Durchmesser 2 · R), die Welle oben links ist im selben Massstab
// gezeichnet wie das Ziel. Wellenlänge λ = hc/pc mit pc = √(E² + 2E·mₑc²) (FAKTEN.md:
// hc = 1239,84 eV nm, mₑc² = 0,511 MeV). Grössen aus FAKTEN.md: Wasserstoffatom 0,11 nm, Goldkern
// 14 fm, Proton Ladungsradius 0,84 fm.
//
// Die Ablenkungen sind schematisch, nicht gerechnet: am Atom breit gestreut, am Kern mässig, im
// Proton meist gering, aber hart und unter grossem Winkel, wenn ein Elektron ein Quark trifft.

const ME_EV = 0.511e6;
const CAMERA = [0, 0, 3.2];
const R = 0.42; // Radius des Ziels im Bild
const X_START = -1.55;
const X_END = 1.7;
const SPEED = 1.5; // Einheiten pro Sekunde
const RATE = 2; // Elektronen pro Sekunde
const FADE = 0.9;
const OUT = 1.3; // so weit fliegt ein Elektron nach der Ablenkung

const STAGES = [
  { E: 100, energy: '100 eV', target: 'Wasserstoffatom', size: 0.11, sees: 'Atome', field: 'atom' },
  { E: 100e6, energy: '100 MeV', target: 'Goldkern', size: 14e-6, sees: 'Atomkerne', field: 'nucleus' },
  { E: 20e9, energy: '20 GeV', target: 'Proton', size: 2 * 0.84e-6, sees: 'Quarks im Proton', field: 'proton' },
];
const wavelength = (E) => HC_EV_NM / Math.sqrt(E * E + 2 * E * ME_EV); // nm
const pcText = (E) => {
  const pc = Math.sqrt(E * E + 2 * E * ME_EV);
  if (pc >= 1e9) return `${de(pc / 1e9, 1)} GeV`;
  if (pc >= 1e6) return `${de(pc / 1e6, 1)} MeV`;
  if (pc >= 1e3) return `${de(pc / 1e3, 1)} keV`;
  return `${de(pc, 0)} eV`;
};

const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { stage: 0, from: 0, change: 1 },

  build({ look, colors, group, state, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];
    const beamGain = g({ nebula: 0.28, stardust: 0.6, hologram: 0.5 });

    // --- Ziele, je in eigener Gruppe; fade(k) blendet ein und aus ---
    function holder() {
      const o = new THREE.Group();
      o.items = [];
      o.keep = (obj, base) => {
        o.items.push([obj, base]);
        o.add(obj);
        return obj;
      };
      o.fade = (k) => {
        o.visible = k > 0.01;
        for (const [obj, base] of o.items) obj.setGain(base * k);
      };
      view.add(o);
      return o;
    }

    // Atom: Elektronenwolke (Grundzustand, Dichte ∝ e^(−2r/a)) mit winzigem Kern in der Mitte.
    const atom = holder();
    {
      const n = g({ nebula: 2600, stardust: 7000, hologram: 5000 });
      const pos = new Float32Array(n * 3);
      const a = R / 2.6;
      for (let i = 0; i < n; i++) {
        // Abstand aus der Verteilung r² e^(−2r/a): Summe dreier Exponentialzahlen
        const r = (-a / 2) * Math.log((1 - Math.random()) * (1 - Math.random()) * (1 - Math.random()));
        const d = new THREE.Vector3().randomDirection().multiplyScalar(Math.min(r, R * 1.6));
        pos.set([d.x, d.y, d.z * 0.3], i * 3);
      }
      const c = atom.keep(cloud({ look, color: colors.neg, positions: pos, reveal: false }), g({ nebula: 0.3, stardust: 0.75, hologram: 0.7 }));
      onFrame((t, dt) => c.update(t, dt));
      atom.keep(point({ look, color: colors.nucleus, size: g({ nebula: 0.03, stardust: 0.03, hologram: 0.025 }) }), 0.9);
    }

    // Goldkern: 79 Protonen, 118 Neutronen (Baukasten aus Kapitel 6).
    const nuc = holder();
    const gold = nucleus({ look, colors, Z: 79, N: 118, scale: R / 7, key: 'k10-gold' });
    nuc.add(gold);
    nuc.fade = (k) => {
      nuc.visible = k > 0.01;
      for (const n of gold.nucleons) n.gain = n.base ?? (n.base = n.gain);
      for (const n of gold.nucleons) n.gain = n.base * k;
    };

    // Proton: drei Valenzquarks mit Flussröhren und einem Schleier aus Gluonfeld.
    const proton = holder();
    const quarkSize = g({ nebula: 0.11, stardust: 0.11, hologram: 0.07 });
    const quarks = ['u', 'u', 'd'].map((s, i) => {
      const a = Math.PI / 2 + (i * 2 * Math.PI) / 3;
      const home = v3(Math.cos(a) * R * 0.55, Math.sin(a) * R * 0.55, 0);
      const p = proton.keep(point({ look, color: colors.quark, size: quarkSize }), g({ nebula: 1.1, stardust: 1.4, hologram: 1.1 }));
      const t = proton.keep(tag({ text: s, kind: 'name' }), 0.9);
      return { p, t, home, phase: Math.random() * 6, flash: 0 };
    });
    const tubes = quarks.map(() => proton.keep(fluxTube({
      look, color: colors.boson, width: g({ nebula: 1.4, stardust: 1.2, hologram: 1 }), gain: 1,
      field: g({ nebula: 250, stardust: 350, hologram: 400 }), fieldGain: g({ nebula: 0.8, stardust: 0.6, hologram: 0.8 }),
    }), g({ nebula: 0.22, stardust: 0.4, hologram: 0.6 })));
    const rim = proton.keep(line({ look, color: colors.neutral, points: circle(R, 'xy'), closed: true }), g({ nebula: 0.2, stardust: 0.35, hologram: 0.35 }));
    rim.renderOrder = -1;

    const targets = [atom, nuc, proton];

    // Beschriftung des Ziels und Massstab
    const name = label({ look, text: '' });
    name.position.set(0, R + 0.12, 0);
    view.add(name);
    const bar = line({ look, color: colors.neutral, points: [v3(-R, -R - 0.12, 0), v3(R, -R - 0.12, 0)], smooth: false, gain: 0.7 });
    const barText = label({ look, text: '', kind: 'value' });
    barText.position.set(0, -R - 0.1, 0);
    view.add(bar, barText);

    // Welle im Massstab des Ziels: Abschnitt oben links
    let wave = null;
    const waveText = label({ look, text: '', kind: 'value' });
    view.add(waveText);
    function drawWave() {
      if (wave) dispose(wave);
      const st = STAGES[state.stage];
      const lam = (wavelength(st.E) / st.size) * 2 * R; // in Bildeinheiten
      const x0 = X_START;
      const x1 = -0.55;
      const y = R + 0.3;
      const pts = [];
      const n = Math.min(1600, Math.ceil(((x1 - x0) / lam) * 24) + 2);
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n;
        pts.push(v3(x, y + 0.045 * Math.sin(((x - x0) / lam) * 2 * Math.PI), 0));
      }
      wave = line({ look, color: colors.lepton, points: pts, smooth: false, gain: g({ nebula: 0.8, stardust: 1, hologram: 0.9 }) });
      view.add(wave);
      waveText.position.set((x0 + x1) / 2, y + 0.1, 0);
      waveText.setText(`Wellenlänge ${lengthText(wavelength(st.E))}`);
      name.setText(st.target);
      barText.setText(lengthText(st.size));
    }
    drawWave();
    state.redraw = drawWave;

    // --- Elektronen ---
    const flights = [];
    let spawn = 0;
    function launch() {
      const b = (Math.random() * 2 - 1) * R * 1.15;
      const st = state.stage;
      let hit = null; // Ort der Ablenkung
      let angle = 0;
      let bright = false;
      if (st === 0 && Math.abs(b) < R * 1.05 && Math.random() < 0.75) {
        // Am Atom: breit gestreut, an der Wolke
        hit = v3(-Math.sqrt(Math.max(0, R * R - b * b)) * 0.4, b, 0);
        angle = gauss() * 0.9;
      } else if (st === 1 && Math.abs(b) < R && Math.random() < 0.8) {
        // Am Kern: dringt ein, mässige Ablenkung
        hit = v3(-Math.sqrt(R * R - b * b) * 0.2, b, 0);
        angle = gauss() * 0.45;
      } else if (st === 2 && Math.abs(b) < R) {
        // Im Proton: ein Treffer an einem Quark wirft hart zurück, sonst fast gerade hindurch
        const q = quarks.find((k) => Math.abs(k.p.position.y - b) < 0.055);
        if (q) {
          hit = v3(q.p.position.x, b, 0);
          angle = (Math.random() < 0.5 ? -1 : 1) * (1.1 + Math.random() * 1.7);
          bright = true;
          q.flash = 1;
        } else {
          hit = v3(0, b, 0);
          angle = gauss() * 0.06;
        }
      }
      const a = v3(X_START, b, 0);
      const pts = [a];
      let len = 0;
      if (hit) {
        pts.push(hit);
        const dir = v3(Math.cos(angle), Math.sin(angle), 0);
        pts.push(hit.clone().addScaledVector(dir, OUT));
        len = hit.distanceTo(a) + OUT;
      } else {
        pts.push(v3(X_END, b, 0));
        len = X_END - X_START;
      }
      const trail = line({ look, color: colors.lepton, points: pts, smooth: false, gain: bright ? beamGain * 1.6 : beamGain });
      trail.setProgress(0);
      const dot = point({ look, color: colors.lepton, size: g({ nebula: 0.05, stardust: 0.045, hologram: 0.035 }), gain: g({ nebula: 0.9, stardust: 1.2, hologram: 1 }) });
      view.add(trail, dot);
      const segs = [];
      for (let i = 1; i < pts.length; i++) segs.push(pts[i].distanceTo(pts[i - 1]));
      flights.push({ trail, dot, pts, segs, len, s: 0, age: 0, bright });
    }
    function posAt(f, s) {
      let rest = s;
      for (let i = 0; i < f.segs.length; i++) {
        if (rest <= f.segs[i]) return f.pts[i].clone().lerp(f.pts[i + 1], rest / f.segs[i]);
        rest -= f.segs[i];
      }
      return f.pts.at(-1).clone();
    }

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [1.75, 1.05], distance, 0.12);
      // Unter 900 px ist das Bild klein; der Name des Ziels steht dann nur in der Anzeige.
      name.setGain(window.innerWidth > 900 ? 1 : 0);

      // Übergang zwischen den Stufen: Das alte Ziel wächst und verblasst, das neue wächst heran
      // (beim Zurückgehen umgekehrt).
      state.change = Math.min(1, state.change + dt / 0.6);
      const u = state.change * state.change * (3 - 2 * state.change);
      const inward = state.stage > state.from ? 1 : -1;
      targets.forEach((o, i) => {
        if (i === state.stage) {
          o.fade(u);
          o.scale.setScalar(inward > 0 ? 0.25 + 0.75 * u : 3 - 2 * u);
        } else if (i === state.from && state.change < 1) {
          o.fade(1 - u);
          o.scale.setScalar(inward > 0 ? 1 + 3 * u : 1 - 0.75 * u);
        } else o.fade(0);
      });
      if (nuc.visible) gold.shade(s.camera);

      // Quarks: leichte Unruhe, Flussröhren zur Mitte
      const center = v3(0, 0, 0);
      quarks.forEach((q, i) => {
        q.p.position.copy(q.home).add(v3(Math.sin(t * 1.3 + q.phase) * 0.02, Math.cos(t * 1.1 + q.phase * 2) * 0.02, 0));
        q.t.position.copy(q.p.position).add(v3(0.07, 0.07, 0));
        q.flash = Math.max(0, q.flash - dt * 2.5);
        if (proton.visible) q.p.setGain(g({ nebula: 1.1, stardust: 1.4, hologram: 1.1 }) * (state.stage === 2 ? u : 1 - u) * (1 + 1.2 * q.flash));
        tubes[i].set(q.p.position, center).update(t, dt);
      });

      // Elektronen
      if (state.change >= 1) {
        spawn += dt * RATE;
        while (spawn >= 1) {
          spawn -= 1;
          launch();
        }
      }
      for (let i = flights.length - 1; i >= 0; i--) {
        const f = flights[i];
        f.s = Math.min(f.len, f.s + dt * SPEED);
        f.trail.setProgress(f.s / f.len);
        f.dot.position.copy(posAt(f, f.s));
        if (f.s >= f.len) {
          f.age += dt;
          f.dot.visible = false;
          f.trail.setGain((f.bright ? beamGain * 1.6 : beamGain) * Math.max(0, 1 - f.age / (f.bright ? FADE * 2 : FADE)));
        }
        if (f.age > (f.bright ? FADE * 2 : FADE) || state.change < 1) {
          dispose(f.trail);
          dispose(f.dot);
          flights.splice(i, 1);
        }
      }
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(slider({
      label: 'Energie der Elektronen',
      min: 0, max: 2, step: 1, value: state.stage,
      format: (v) => STAGES[v].energy,
      onInput: (v) => {
        if (v === state.stage) return;
        state.from = state.stage;
        state.stage = v;
        state.change = 0;
        state.redraw?.();
        state.refresh();
      },
    }));
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Energie', ''],
      ['Wellenlänge', ''],
      ['Impuls · c', '', 'physik'],
      ['Ziel', ''],
      ['löst auf', ''],
    ], 'Jede Stufe in eigenem Massstab. Ablenkungen schematisch.');
    display.classList.add('k4-hud');
    state.refresh = () => {
      const st = STAGES[state.stage];
      display.set('Energie', st.energy);
      display.set('Wellenlänge', lengthText(wavelength(st.E)));
      display.set('Impuls · c', pcText(st.E));
      display.set('Ziel', `${st.target}, ${lengthText(st.size)}`);
      display.set('löst auf', st.sees);
    };
    state.refresh();
    return display;
  },
});

