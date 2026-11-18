import * as THREE from 'three';
import { defineScene, dispose, point, line, label, hud } from '../../../../kit/index.js';
import { de } from '../../../../ui.js';
import { particles } from '../../../index.js';
import { at, v3 } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { tag as symbolTag } from './lib/tag.js';

// Elektron, Myon und Tauon nebeneinander, darunter Balken für die Masse, massstäblich (Massen aus
// particles.json, Verhältnis 1 zu 207 zu 3477). Myon und Tauon zerfallen nach einer zufälligen Zeit
// (Exponentialverteilung) in leichtere Teilchen und erscheinen danach neu. Die mittleren Zeiten im
// Bild sind stark gedehnt und nicht im echten Verhältnis (Modell-Hinweis).
// Im Hintergrund zieht ein gleichmässiger Strom blasser Neutrinos durch das ganze Bild, ohne auf
// etwas zu reagieren.

const CAMERA = [0, 0.1, 3.2];
const byId = Object.fromEntries(particles.map((p) => [p.id, p]));
const LEPTONS = [
  { id: 'electron', x: -1, mean: Infinity },
  { id: 'muon', x: 0, mean: 5 }, // Sekunden im Bild
  { id: 'tau', x: 1, mean: 2.5 },
];
const BAR_MAX = 1.05; // Höhe des Tauon-Balkens
const BAR_W = 0.16;
const BASE = -0.72; // Grundlinie der Balken, sie wachsen nach oben
const Y_POINT = 0.6;
const AWAY = 1.4; // Sekunden, bis ein zerfallenes Teilchen neu erscheint
const NEUTRINOS = 70;
const FIELD = { x: 3.2, y: 1.9, z: 1.2 }; // halbe Ausdehnung des Neutrinostroms

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { decays: { muon: 0, tau: 0 } },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];
    const tau = byId.tau.mass.ev;
    const size = g({ nebula: 0.17, stardust: 0.2, hologram: 0.11 });
    const gain = g({ nebula: 1.1, stardust: 1.3, hologram: 1 });

    const items = LEPTONS.map((L) => {
      const p = byId[L.id];
      const dot = at(point({ look, color: colors.lepton, size, gain }), L.x, Y_POINT, 0);
      view.add(dot);
      view.add(at(symbolTag({ text: `${p.name} ${p.symbol}` }), L.x, Y_POINT + 0.11, 0));
      // Balken: Umriss und senkrechte Füllstriche, Höhe proportional zur Masse
      const hgt = Math.max(0.002, (p.mass.ev / tau) * BAR_MAX);
      const x0 = L.x - BAR_W / 2;
      const x1 = L.x + BAR_W / 2;
      const TOP = BASE + hgt;
      const y1 = BASE;
      const barGain = g({ nebula: 0.55, stardust: 0.8, hologram: 0.8 });
      view.add(line({ look, color: colors.lepton, smooth: false, closed: true, gain: barGain, points: [v3(x0, TOP, 0), v3(x1, TOP, 0), v3(x1, y1, 0), v3(x0, y1, 0)] }));
      if (hgt > 0.02) {
        for (let k = 1; k < 4; k++) {
          const x = x0 + (k / 4) * BAR_W;
          view.add(line({ look, color: colors.lepton, smooth: false, gain: barGain * 0.45, points: [v3(x, TOP, 0), v3(x, y1, 0)] }));
        }
      }
      const ratio = p.mass.ev / byId.electron.mass.ev;
      // Masse über dem Balken; beim Elektron unter der Grundlinie, damit sie nicht mit der des
      // Myons zusammenstösst, wenn das Bild klein ist.
      const massTag = label({ text: `${p.mass.text} · ${de(ratio, 0)}×`, kind: 'value' });
      if (L.id === 'electron') {
        massTag.center.set(0.5, 0);
        view.add(at(massTag, L.x, BASE - 0.04, 0));
      } else {
        // Tauon: Etikett nach rechts versetzt, weg vom Myon
        if (L.id === 'tau') massTag.center.set(0.2, 1);
        view.add(at(massTag, L.x, TOP + 0.02, 0));
      }
      return { ...L, dot, gain, age: 0, life: sample(L.mean), away: 0, fragments: [] };
    });
    // Grundlinie der Balken
    view.add(line({ look, color: colors.neutral, smooth: false, gain: g({ nebula: 0.3, stardust: 0.5, hologram: 0.5 }), points: [v3(-1.3, BASE, 0), v3(1.3, BASE, 0)] }));

    // Bruchstücke eines Zerfalls: ein leichteres geladenes Teilchen und zwei blasse Neutrinos
    function decay(it) {
      const frags = [];
      const base = Math.random() * Math.PI * 2;
      for (let k = 0; k < 3; k++) {
        const a = base + (k * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.6;
        const faint = k > 0;
        const f = point({ look, color: colors.lepton, size: size * (faint ? 0.45 : 0.6), gain: faint ? 0.35 : 0.9 });
        f.position.copy(it.dot.position);
        f.userData.v = v3(Math.cos(a), Math.sin(a), (Math.random() - 0.5) * 0.4).multiplyScalar(faint ? 0.75 : 0.5);
        f.userData.g = faint ? 0.35 : 0.9;
        view.add(f);
        frags.push(f);
      }
      it.fragments = frags;
      it.flash = 0;
    }

    // Neutrinostrom: gerade, gleich schnell, schräg durchs Bild; nicht in view, damit er das ganze
    // Bild füllt und nicht mit der Szene verkleinert wird.
    const stream = new THREE.Group();
    group.add(stream);
    const nuDir = v3(1, -0.32, 0.12).normalize();
    const nus = [];
    for (let i = 0; i < NEUTRINOS; i++) {
      const n = point({ look, color: colors.lepton, size: g({ nebula: 0.035, stardust: 0.05, hologram: 0.016 }), gain: g({ nebula: 0.32, stardust: 0.4, hologram: 0.3 }) });
      n.position.set((Math.random() * 2 - 1) * FIELD.x, (Math.random() * 2 - 1) * FIELD.y, (Math.random() * 2 - 1) * FIELD.z);
      stream.add(n);
      nus.push(n);
    }

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [1.35, 0.95], distance, 0.12);
      for (const n of nus) {
        n.position.addScaledVector(nuDir, dt * 0.9);
        if (n.position.x > FIELD.x) n.position.x -= 2 * FIELD.x;
        if (n.position.y < -FIELD.y) n.position.y += 2 * FIELD.y;
        if (n.position.z > FIELD.z) n.position.z -= 2 * FIELD.z;
      }
      for (const it of items) {
        if (it.mean === Infinity) continue;
        if (it.away > 0) {
          it.away -= dt;
          if (it.away <= 0) {
            it.age = 0;
            it.life = sample(it.mean);
          }
        } else {
          it.age += dt;
          if (it.age >= it.life) {
            decay(it);
            it.away = AWAY;
            state.decays[it.id]++;
            state.refresh?.();
          }
        }
        // Helligkeit: kurzes Aufleuchten beim Zerfall, dann weg; Einblenden beim Neuerscheinen
        if (it.away > 0) {
          const since = AWAY - it.away;
          it.dot.setGain(since < 0.15 ? it.gain * (1.6 - since * 10) : 0);
          it.dot.scale.setScalar(since < 0.15 ? 1 + since * 4 : 1);
        } else {
          it.dot.setGain(it.gain * Math.min(1, it.age / 0.4));
          it.dot.scale.setScalar(1);
        }
        for (const f of it.fragments) {
          const since = AWAY - it.away;
          f.position.addScaledVector(f.userData.v, dt);
          f.setGain(f.userData.g * Math.max(0, 1 - since / 1.2));
        }
        if (it.fragments.length && it.away <= 0) {
          for (const f of it.fragments) dispose(f);
          it.fragments = [];
        }
      }
    });
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    state.refresh = () => {
      display.fill([
        ['Elektron', 'stabil'],
        ['Myon, Lebensdauer', '2,2 µs'],
        ['Tauon, Lebensdauer', '2,9 · 10⁻¹³ s'],
        ['Zerfälle Myon', de(state.decays.muon, 0)],
        ['Zerfälle Tauon', de(state.decays.tau, 0)],
        ['Neutrinos', 'reagieren nicht'],
      ], 'Zeit stark gedehnt. Massenbalken massstäblich.');
    };
    state.refresh();
    return display;
  },
});

// Zeit bis zum Zerfall: exponentialverteilt mit dem Mittelwert mean
function sample(mean) {
  return -Math.log(1 - Math.random()) * mean;
}
