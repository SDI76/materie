import * as THREE from 'three';
import { defineScene, line, circle, label, buttons, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { nucleus, radiusOf } from './lib/nucleus.js';

// Ein Kern als dichter Haufen aus Nukleonen: Protonen in pos, Neutronen in neutral. Alle Kerne im
// selben Massstab, damit man die Grössen vergleichen kann. Ein Ring zeigt den Radius nach der Formel
// R = 1,2 fm · A^(1/3). Halbwertszeiten aus FAKTEN.md.

const S = 0.1; // Szeneneinheiten pro fm
const CAMERA = [0, 0.5, 3.1];
const NUCLEI = [
  { id: 'h1', label: 'H-1', name: 'Wasserstoff-1', Z: 1, N: 0 },
  { id: 'h2', label: 'H-2', name: 'Deuterium', Z: 1, N: 1 },
  { id: 'h3', label: 'H-3', name: 'Tritium', Z: 1, N: 2, half: '12,3 Jahre' },
  { id: 'he4', label: 'He-4', name: 'Helium-4', Z: 2, N: 2 },
  { id: 'c12', label: 'C-12', name: 'Kohlenstoff-12', Z: 6, N: 6 },
  { id: 'c14', label: 'C-14', name: 'Kohlenstoff-14', Z: 6, N: 8, half: 'rund 5700 Jahre' },
  { id: 'o16', label: 'O-16', name: 'Sauerstoff-16', Z: 8, N: 8 },
  { id: 'fe56', label: 'Fe-56', name: 'Eisen-56', Z: 26, N: 30 },
  { id: 'u235', label: 'U-235', name: 'Uran-235', Z: 92, N: 143, half: '704 Mio. Jahre' },
  { id: 'u238', label: 'U-238', name: 'Uran-238', Z: 92, N: 146, half: '4,47 Mrd. Jahre' },
];
const byId = Object.fromEntries(NUCLEI.map((n) => [n.id, n]));
const R_MAX = radiusOf(238) * S + 0.09; // der grösste Kern bestimmt den Bildausschnitt

export default defineScene({
  camera: { position: CAMERA, autoRotate: true },
  state: { id: 'c12' },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const n = byId[state.id];
    const core = nucleus({ look, colors, Z: n.Z, N: n.N, scale: S, key: n.id });
    view.add(core);

    // Radius nach der Formel: ein Ring, der immer zur Kamera zeigt.
    const R = radiusOf(n.Z + n.N) * S;
    const ring = new THREE.Group();
    ring.add(line({ look, color: colors.neutral, points: circle(R, 'xy', 128), closed: true, gain: { nebula: 0.35, stardust: 0.6, hologram: 0.55 }[look.id] }));
    const tag = label({ text: `R = ${de(radiusOf(n.Z + n.N), 1)} fm`, kind: 'value' });
    tag.position.set(R * 0.71, R * 0.71, 0);
    ring.add(tag);
    view.add(ring);

    onFrame(() => {
      place(view, stage, [R_MAX, R_MAX], distance, 0.06);
      ring.quaternion.copy(stage.camera.quaternion);
      core.shade(stage.camera);
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(buttons({
      label: 'Kern',
      entries: NUCLEI.map((n) => [n.id, n.label]),
      value: state.id,
      onPick: (id) => {
        state.id = id;
        state.refresh();
        rebuild();
      },
    }));
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    state.refresh = () => {
      const n = byId[state.id];
      const A = n.Z + n.N;
      display.fill([
        ['Kern', n.name],
        ['Protonen', de(n.Z, 0)],
        ['Neutronen', de(n.N, 0)],
        ['Massenzahl', de(A, 0)],
        ['Radius', `${de(radiusOf(A), 1)} fm`],
        ['Formel', `1,2 fm · ${de(A, 0)}^(1/3)`, 'physik'],
        ['Halbwertszeit', n.half ?? 'stabil'],
      ], 'Alle Kerne im selben Massstab.');
      // Die Zahlen in den Farben der Nukleonen: Sie sind zugleich die Legende.
      const dd = display.querySelectorAll('dd');
      dd[1].style.color = 'var(--pos)';
      dd[2].style.color = 'var(--neutral)';
    };
    state.refresh();
    return display;
  },
});
