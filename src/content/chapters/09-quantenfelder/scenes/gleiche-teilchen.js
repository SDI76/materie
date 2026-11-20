import * as THREE from 'three';
import { defineScene, buttons, hud, label } from '../../../../kit/index.js';
import { h } from '../../../../ui.js';
import { particles } from '../../../index.js';
import { place } from '../../../../kit/fit.js';
import { field, pick } from './lib/field.js';
import { packet, move } from './lib/physics.js';

// Vier Felder als durchscheinende Flächen übereinander, je in der Farbe ihrer Teilchenklasse.
// Das gewählte Feld leuchtet auf und trägt zwei Anregungen, die mit derselben Geschwindigkeit
// nebeneinander laufen: dieselbe Form, dieselbe Grösse, dieselbe Farbe. Die Anzeige nennt für
// beide dieselben Werte aus particles.json.

const CAMERA = [0, 1.25, 3.4];
const SIZE = 2.3;
const RES = 72;
const GAP = 0.5; // Abstand der Flächen
const WAVE = { L: SIZE, amp: 0.13, sigma: 0.17, k: 26 };
const SPEED = 0.28;
const FIELDS = [
  { id: 'electron', name: 'Elektron-Feld', color: 'lepton' },
  { id: 'photon', name: 'Photon-Feld', color: 'boson' },
  { id: 'up', name: 'Up-Quark-Feld', color: 'quark' },
  { id: 'higgs', name: 'Higgs-Feld', color: 'higgs' },
];
const byId = Object.fromEntries(particles.map((p) => [p.id, p]));
const levelOf = (i) => (1.5 - i) * GAP;

export default defineScene({
  camera: { position: CAMERA, autoRotate: true },
  state: { selected: 'electron' },

  build({ look, colors, group, state, onFrame, onPointer }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];

    // Zwei gleiche Pakete, nebeneinander, gleiche Richtung und Geschwindigkeit.
    const pair = [{ x: -0.7, z: -0.32, ux: 1, uz: 0 }, { x: -0.7, z: 0.32, ux: 1, uz: 0 }];
    const height = (x, z) => packet(pair[0], x, z, WAVE) + packet(pair[1], x, z, WAVE);
    const flat = () => 0;

    const on = g({ nebula: 0.75, stardust: 1.2, hologram: 0.95 });
    const off = g({ nebula: 0.32, stardust: 0.4, hologram: 0.3 });
    // Weiss (Higgs) leuchtet in Nebula und Hologramm stärker als die Farben.
    const white = g({ nebula: 0.6, stardust: 0.85, hologram: 0.7 });
    // Nebula: Dunkles Gold (boson) wirkt braun; heller liest sich das Photon-Feld als goldenes Leuchten.
    const gold = g({ nebula: 1.8, stardust: 1, hologram: 1 });
    const layers = FIELDS.map((f, i) => {
      const active = f.id === state.selected;
      const k = f.color === 'higgs' ? white : f.color === 'boson' ? gold : 1;
      const surf = field({
        look, color: colors[f.color], size: SIZE, resolution: RES, range: WAVE.amp * 1.15,
        height: active ? height : flat, gain: (active ? on : off) * k,
      });
      surf.position.y = levelOf(i);
      const name = label({ text: f.name, kind: 'name', gain: active ? 1 : 0.55 });
      name.position.set(-SIZE * 0.47, levelOf(i) + 0.02, 0);
      view.add(surf, name);
      return { f, surf, name, active };
    });

    onPointer((raycaster) => {
      // Von oben nach unten: die erste Fläche, die der Strahl innerhalb ihres Randes trifft.
      for (let i = 0; i < FIELDS.length; i++) {
        const q = pick(raycaster, view, levelOf(i));
        if (q && Math.hypot(q.x, q.z) < SIZE * 0.4) {
          state.choose(FIELDS[i].id);
          return;
        }
      }
    });

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [1.3, 1.15], distance, 0.08);
      for (const p of pair) move(p, dt, SPEED, SIZE);
      for (const l of layers) {
        if (l.active) l.surf.update(t);
        // Unter 900 px ist der Stapel klein; nur das gewählte Feld behält sein Etikett.
        l.name.visible = l.active || window.innerWidth > 900;
      }
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    const pickField = buttons({
      label: 'Feld',
      entries: FIELDS.map((f) => [f.id, f.name.replace('-Feld', '')]),
      value: state.selected,
      onPick: (id) => state.choose(id),
    });
    state.choose = (id) => {
      state.selected = id;
      pickField.set(id);
      state.refresh();
      rebuild();
    };
    ui.append(pickField);
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    state.refresh = () => {
      const f = FIELDS.find((x) => x.id === state.selected);
      const p = byId[f.id];
      const one = `Masse ${p.mass.text}, Ladung ${p.charge.text}`;
      display.fill([
        ['Feld', f.name],
        ['Anregung 1', one],
        ['Anregung 2', one],
        ['Spin', `${p.spin} und ${p.spin}`, 'physik'],
      ], `Zwei Anregungen desselben Felds: ${p.name === 'Higgs-Boson' ? 'zwei Higgs-Bosonen' : `zwei ${plural(p.name)}`}.`);
    };
    state.refresh();
    return display;
  },
});

function plural(name) {
  return { Elektron: 'Elektronen', Photon: 'Photonen', 'Up-Quark': 'Up-Quarks' }[name] ?? name;
}
