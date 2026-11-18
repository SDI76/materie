import * as THREE from 'three';
import { defineScene, body, line, label, slider, buttons, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { H, EV } from '../../../../physics/constants.js';
import { at, v3, withBloom } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from './lib/place.js';

// Materiewelle λ = h/p. Ein Wellenzug läuft durchs Bild, darunter ein Wasserstoffatom (0,11 nm)
// im selben Massstab: 2,5 Szeneneinheiten pro Nanometer. Massen aus FAKTEN.md; die Masse des
// Fussballs (0,43 kg) steht nicht dort und ist eine Annahme.

const S = 2.5; // Einheiten pro nm
const ATOM_NM = 0.11;
const PARTICLES = {
  // Bereiche so gewählt, dass die Startwerte auf dem Regler liegen: Elektron 5930 km/s (100 eV,
  // 0,123 nm), Proton mit etwa derselben Wellenlänge, Fussball 20 m/s.
  electron: { name: 'Elektron', m: 9.109e-31, v: [1.8e5, 1e7], start: 0.87 },
  proton: { name: 'Proton', m: 1.6726e-27, v: [100, 2e4], start: 0.66 },
  ball: { name: 'Fussball', m: 0.43, v: [1, 20 ** 1.25], start: 0.8 },
};
const CAMERA = [0, 0.1, 3.0];
const WAVE_Y = 0.2;
const ATOM_Y = -0.42;
const PACKET = 1.8; // Länge des Wellenzugs im Bild (frei gewählt)
const SPEED = 0.55; // Einheiten pro Sekunde im Bild
const VIEW = 1.35; // halbe Breite des sichtbaren Streifens

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
// Zahl in wissenschaftlicher Schreibweise: 7,7 × 10⁻³⁵
function sci(x, digits = 1) {
  const e = Math.floor(Math.log10(x));
  if (e >= 0 && e < 3) return de(x, digits);
  const m = x / 10 ** e;
  return `${de(m, digits)} × 10${String(e).split('').map((c) => SUP[c]).join('')}`;
}

const speedOf = (p, u) => p.v[0] * (p.v[1] / p.v[0]) ** u;
const lambdaNm = (p, v) => (H / (p.m * v)) * 1e9;

function speedText(v) {
  if (v >= 1e5) return `${de(v / 1000, 0)} km/s`;
  if (v >= 100) return `${de(v, 0)} m/s`;
  return `${de(v, v < 10 ? 1 : 0)} m/s`;
}

function lengthText(nm) {
  if (nm < 1e-6) return `${sci(nm * 1e-9)} m`;
  if (nm < 0.1) return `${de(nm * 1000, 1)} pm`;
  if (nm < 10) return `${de(nm, 3)} nm`;
  return `${de(nm, 0)} nm`;
}

export default withBloom(defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { particle: 'electron', u: PARTICLES.electron.start },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    onFrame(() => place(view, stage, [VIEW + 0.1, 0.75], distance, 0.08));
    const g = (v) => v[look.id];
    const p = PARTICLES[state.particle];
    const lam = lambdaNm(p, speedOf(p, state.u)) * S; // Wellenlänge in Szeneneinheiten
    const drawable = lam > 0.03;

    // Wellenzug mit weicher Hülle. Zu kurze Wellen werden zur geraden Linie.
    const n = Math.min(1600, Math.max(160, Math.ceil((PACKET / Math.max(lam, 0.03)) * 18)));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const x = (i / n - 0.5) * PACKET;
      const env = Math.cos((Math.PI * x) / PACKET) ** 2;
      const y = drawable ? 0.2 * env * Math.sin((2 * Math.PI * x) / lam) : 0;
      pts.push(v3(x, y, 0));
    }
    const color = state.particle === 'proton' ? colors.pos : state.particle === 'ball' ? colors.neutral : colors.neg;
    const waveGain = g({ nebula: 0.8, stardust: 1, hologram: 1 });
    const wave = line({ look, color, points: pts, gain: waveGain });
    wave.position.y = WAVE_Y;
    view.add(wave);
    // Laufrichtung als ruhige Achse
    view.add(line({ look, color: colors.neutral, smooth: false, points: [v3(-VIEW, WAVE_Y, 0), v3(VIEW, WAVE_Y, 0)], gain: g({ nebula: 0.12, stardust: 0.3, hologram: 0.25 }) }));

    // Wasserstoffatom im selben Massstab, mit Massstab 0,1 nm
    const r = (ATOM_NM / 2) * S;
    view.add(at(body({ look, color: colors.elements.H, radius: r, gain: g({ nebula: 0.85, stardust: 0.55, hologram: 0.9 }) }), 0, ATOM_Y, 0));
    // Unter 900 px ist das Bild klein; die Etiketten lägen auf dem Atom. Dort nennt die Anzeige es.
    const narrow = window.innerWidth <= 900;
    onFrame(() => { if ((window.innerWidth <= 900) !== narrow) state.rebuild?.(); });
    if (!narrow) {
      view.add(at(label({ text: 'Wasserstoffatom, 0,11 nm' }), 0, ATOM_Y - r - 0.12, 0));
      const bar = 0.1 * S;
      const by = ATOM_Y - 0.02;
      view.add(line({ look, color: colors.neutral, smooth: false, points: [v3(0.45, by, 0), v3(0.45 + bar, by, 0)], gain: 0.7 }));
      view.add(at(label({ text: '0,1 nm', kind: 'value' }), 0.45 + bar / 2, by + 0.01, 0));
    }

    // Wellenlänge als Klammer über der Welle, so lang wie eine Welle im Bild.
    const ky = WAVE_Y + 0.38;
    if (drawable && lam < 2 * VIEW) {
      const a = -lam / 2;
      const b = lam / 2;
      const tick = 0.04;
      view.add(line({
        look, color, smooth: false, gain: 0.8,
        points: [v3(a, ky - tick, 0), v3(a, ky, 0), v3(b, ky, 0), v3(b, ky - tick, 0)],
      }));
      view.add(at(label({ text: `λ = ${lengthText(lam / S)}`, kind: 'value' }), 0, ky + 0.02, 0));
    } else {
      view.add(at(label({ text: drawable ? 'λ länger als der Ausschnitt' : 'λ zu klein, um sie zu zeichnen', kind: 'value' }), 0, ky + 0.02, 0));
    }

    // Der Wellenzug läuft durch den Streifen und blendet an dessen Rändern aus.
    // Die Mitte läuft von −END bis END; am Anfang und am Ende blendet der Zug über FADE ein und aus.
    const FADE = 0.35;
    const END = VIEW - PACKET / 2 + FADE;
    let x = -END;
    onFrame((_, dt) => {
      x += SPEED * Math.min(dt, 0.1);
      if (x > END) x = -END;
      wave.position.x = x;
      wave.setGain(waveGain * Math.min(1, (END - Math.abs(x)) / FADE));
    });
  },

  ui({ state, rebuild }) {
    state.rebuild = rebuild;
    const ui = h('<div class="scene-ui kit-ui"></div>');
    const speed = slider({
      label: 'Geschwindigkeit', min: 0, max: 1, step: 0.01, value: state.u,
      format: (u) => speedText(speedOf(PARTICLES[state.particle], u)),
      onInput: (u) => {
        state.u = u;
        state.refresh();
        rebuild();
      },
    });
    ui.append(
      buttons({
        label: 'Teilchen',
        entries: Object.entries(PARTICLES).map(([k, p]) => [k, p.name]),
        value: state.particle,
        onPick: (k) => {
          state.particle = k;
          state.u = PARTICLES[k].start;
          speed.set(state.u);
          state.refresh();
          rebuild();
        },
      }),
      speed,
    );
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Teilchen', ''],
      ['Geschwindigkeit', ''],
      ['Wellenlänge', ''],
      ['im Vergleich', ''],
      ['Impuls', '', 'physik'],
      ['Bewegungsenergie', '', 'physik'],
    ], 'Kugel: Wasserstoffatom, 0,11 nm, im selben Massstab wie die Welle. Länge des Wellenzugs frei gewählt.');
    display.classList.add('k4-hud');
    state.refresh = () => {
      const p = PARTICLES[state.particle];
      const v = speedOf(p, state.u);
      const nm = lambdaNm(p, v);
      const ratio = nm / ATOM_NM;
      display.set('Teilchen', state.particle === 'ball' ? 'Fussball, 0,43 kg' : p.name);
      display.set('Geschwindigkeit', speedText(v));
      display.set('Wellenlänge', lengthText(nm));
      display.set('im Vergleich', state.particle === 'ball'
        ? 'zu klein, um sie zu zeichnen'
        : ratio >= 1 ? `${de(ratio, ratio < 10 ? 1 : 0)} × Atomdurchmesser` : `1/${de(1 / ratio, 1 / ratio < 10 ? 1 : 0)} Atomdurchmesser`);
      display.set('Impuls', `${sci(p.m * v, 2)} kg m/s`);
      const ekin = (0.5 * p.m * v * v) / EV;
      display.set('Bewegungsenergie', state.particle === 'ball' ? `${de(0.5 * p.m * v * v, 1)} J` : ekin < 1 ? `${de(ekin * 1000, 1)} meV` : `${de(ekin, 1)} eV`);
    };
    state.refresh();
    return display;
  },
}), {
  nebula: { strength: 0.6, radius: 0.55, threshold: 0.12 },
});
