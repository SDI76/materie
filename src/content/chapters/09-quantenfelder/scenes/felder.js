import * as THREE from 'three';
import { defineScene, button, hud } from '../../../../kit/index.js';
import { h } from '../../../../ui.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { tag } from '../../07-standardmodell/scenes/lib/tag.js';
import { field, pick } from './lib/field.js';
import { packet, move, wrap } from './lib/physics.js';

// Das Elektron-Feld als Fläche. Jedes Teilchen ist ein Wellenpaket, das mit fester Geschwindigkeit
// läuft und seine Form behält; mehrere Pakete laufen durcheinander hindurch (die Höhen addieren
// sich). Ein Klick auf die Fläche oder der Knopf setzt ein Paket, immer ein ganzes.
// Der Ausschnitt ist an den Rändern verbunden: Was hinausläuft, kommt gegenüber wieder herein.

const CAMERA = [0, 1.7, 3.0];
const SIZE = 3.2;
const RES = 120;
const WAVE = { L: SIZE, amp: 0.16, sigma: 0.2, k: 24 };
const SPEED = 0.3; // Szeneneinheiten pro Sekunde, für alle Pakete gleich
const MAX = 12;
const INSIDE = 1.1; // so weit von der Mitte nimmt ein Klick ein Paket an

function make(x, z, a = Math.random() * Math.PI * 2) {
  return { x, z, ux: Math.cos(a), uz: Math.sin(a) };
}

export default defineScene({
  camera: { position: CAMERA, autoRotate: true },
  // Am Anfang laufen zwei Pakete aufeinander zu und treffen sich nach rund drei Sekunden.
  state: { packets: [make(-0.9, 0.12, -0.12), make(0.9, -0.12, Math.PI - 0.12)] },

  build({ look, colors, group, state, onFrame, onPointer }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];

    const height = (x, z) => {
      let y = 0;
      for (const p of state.packets) y += packet(p, x, z, WAVE);
      return y;
    };
    const surf = field({
      look, color: colors.lepton, size: SIZE, resolution: RES, height, range: WAVE.amp * 1.15,
      gain: g({ nebula: 0.7, stardust: 1.25, hologram: 0.9 }),
    });
    view.add(surf);

    const name = tag({ text: 'Elektron-Feld', kind: 'name', gain: 0.85 });
    name.position.set(0, 0.02, SIZE * 0.36);
    view.add(name);

    state.add = (x, z) => {
      if (state.packets.length >= MAX) return;
      state.packets.push(make(x, z));
      state.refresh();
    };
    onPointer((raycaster) => {
      const q = pick(raycaster, view);
      if (q && Math.hypot(q.x, q.z) < INSIDE) state.add(q.x, q.z);
    });

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [1.5, 0.9], distance, 0.1);
      for (const p of state.packets) move(p, dt, SPEED, SIZE);
      surf.update(t);
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    const row = h('<div class="kit-row"></div>');
    row.append(button({
      label: 'Teilchen erzeugen',
      onClick: () => {
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * 0.8;
        state.add(wrap(Math.cos(a) * r, SIZE), wrap(Math.sin(a) * r, SIZE));
      },
    }));
    row.append(button({
      label: 'Leeren',
      onClick: () => {
        state.packets.length = 0;
        state.refresh();
      },
    }));
    ui.append(row);
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Anregungen', ''],
      ['Geschwindigkeit', 'fest, für alle gleich'],
      ['Energie', '', 'physik'],
    ], `Klick auf die Fläche setzt eine Anregung, höchstens ${MAX}.`);
    display.classList.add('k4-hud');
    state.refresh = () => {
      const n = state.packets.length;
      display.set('Anregungen', String(n));
      display.set('Energie', n === 1 ? '1 Quant' : `${n} Quanten`);
    };
    state.refresh();
    return display;
  },
});
