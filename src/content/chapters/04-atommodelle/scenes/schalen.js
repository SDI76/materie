import * as THREE from 'three';
import { defineScene, body, point, line, circle, label, slider, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { at } from '../../../../kit/parts.js';
import { place } from '../../../../kit/fit.js';

// Schalenmodell für die Elemente 1 bis 18: drei Ringe mit 2, 8 und 8 Plätzen.
// Die Ringe sind Energiestufen, keine Bahnen; die Elektronen stehen darum still.

const ELEMENTS = [
  ['H', 'Wasserstoff'], ['He', 'Helium'], ['Li', 'Lithium'], ['Be', 'Beryllium'], ['B', 'Bor'],
  ['C', 'Kohlenstoff'], ['N', 'Stickstoff'], ['O', 'Sauerstoff'], ['F', 'Fluor'], ['Ne', 'Neon'],
  ['Na', 'Natrium'], ['Mg', 'Magnesium'], ['Al', 'Aluminium'], ['Si', 'Silicium'], ['P', 'Phosphor'],
  ['S', 'Schwefel'], ['Cl', 'Chlor'], ['Ar', 'Argon'],
];
const PLACES = [2, 8, 8];
const RADII = [0.22, 0.42, 0.62];
const TAG_ANGLE = [-0.6, -1.0, -1.35]; // Beschriftung der Ringe zwischen zwei Plätzen
// Reihenfolge der Plätze auf einem Ring: oben, unten, rechts, links, dann die Diagonalen.
const ORDER = [90, 270, 0, 180, 45, 225, 135, 315].map((d) => (d * Math.PI) / 180);
// Unterschalen bis Argon, in der Reihenfolge der Füllung.
const SUBSHELLS = [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6]];

export function shells(z) {
  const out = [];
  let left = z;
  for (const p of PLACES) {
    if (left <= 0) break;
    out.push(Math.min(p, left));
    left -= p;
  }
  return out;
}

const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶' };
export function orbitalNotation(z) {
  const parts = [];
  let left = z;
  for (const [name, size] of SUBSHELLS) {
    if (left <= 0) break;
    const k = Math.min(size, left);
    parts.push(`${name}${SUP[k]}`);
    left -= k;
  }
  return parts.join(' ');
}

const isNobleGas = (z) => z === 2 || z === 10 || z === 18;
const CAMERA = [0, 0, 3.1];

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { z: 11 },

  build({ look, colors, group: scene, state, stage, onFrame }) {
    // Etwas nach oben, damit die Messwert-Anzeige die Ringe nicht verdeckt (nur auf breiten
    // Fenstern; unter 900 px verschiebt die Bühne das Bild schon selbst).
    const group = new THREE.Group();
    scene.add(group);
    // Unter 900 px in den Streifen zwischen Kopfzeile, Textpanel und Messwert-Anzeige (wie rutherford).
    const distance = Math.hypot(...CAMERA);
    onFrame(() => {
      if (window.innerWidth > 900) {
        group.scale.setScalar(1);
        group.position.set(0, 0.15, 0);
      }
      else place(group, stage, [0.72, 0.72], distance);
    });
    const filled = shells(state.z);
    const full = isNobleGas(state.z);
    group.add(body({ look, color: colors.nucleus, radius: 0.06 }));
    group.add(at(label({ look, text: `Kern +${state.z}`, kind: 'value' }), 0, 0.08, 0));
    RADII.forEach((r, k) => {
      const outer = k === filled.length - 1;
      // Ringe zurückhaltend: Sie sind nur Hilfslinien, die Elektronen sind die Sache. Eine volle
      // äussere Schale (Edelgas) leuchtet heller; eine eigene Farbe fiele mit den Elektronen zusammen.
      const dim = look.id === 'nebula' ? 0.25 : 0.45;
      group.add(line({ look, color: colors.neutral, points: circle(r, 'xy', 96), closed: true, gain: outer && full ? 2.5 * dim : dim }));
      for (let i = 0; i < PLACES[k]; i++) {
        const a = ORDER[i] + (k === 2 ? Math.PI / 8 : 0);
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        const occupied = i < (filled[k] ?? 0);
        group.add(at(point({ look, color: occupied ? colors.neg : colors.neutral, size: occupied ? { nebula: 0.1, stardust: 0.075, hologram: 0.055 }[look.id] : 0.02 }), x, y, 0));
      }
      group.add(at(label({ look, text: `n = ${k + 1} · ${filled[k] ?? 0}/${PLACES[k]}`, kind: 'value' }), r * Math.cos(TAG_ANGLE[k]), r * Math.sin(TAG_ANGLE[k]), 0));
    });
  },

  ui({ state, rebuild }) {
    const ui = h(`
      <div class="scene-ui kit-ui">
        <div class="k4-element-card">
          <span class="k4-symbol"></span>
          <span class="k4-element-text"><b class="k4-name"></b><span class="k4-config"></span></span>
          <span class="k4-noble">Edelgas</span>
        </div>
        <div class="k4-z"></div>
      </div>`);
    const show = () => {
      const [symbol, name] = ELEMENTS[state.z - 1];
      ui.querySelector('.k4-symbol').textContent = symbol;
      ui.querySelector('.k4-name').textContent = name;
      ui.querySelector('.k4-config').textContent = `Elektronen: ${shells(state.z).join(', ')}`;
      ui.querySelector('.k4-noble').hidden = !isNobleGas(state.z);
    };
    ui.querySelector('.k4-z').append(slider({
      label: 'Kernladungszahl',
      min: 1, max: 18, step: 1, value: state.z,
      format: (z) => `${z} · ${ELEMENTS[z - 1][0]}`,
      onInput: (z) => {
        state.z = z;
        show();
        state.refresh();
        rebuild();
      },
    }));
    show();
    return ui;
  },

  hud({ state }) {
    const display = hud(
      [['Element', ''], ['Elektronen', ''], ['Schalen', ''], ['äusserste Schale', ''], ['Konfiguration', '', 'physik']],
      'Ringe sind Energiestufen, keine Bahnen. Abstände nicht massstäblich.',
    );
    display.classList.add('k4-hud');
    state.refresh = () => {
      const s = shells(state.z);
      const outer = s.at(-1);
      display.set('Element', `${ELEMENTS[state.z - 1][0]} · ${ELEMENTS[state.z - 1][1]}`);
      display.set('Elektronen', de(state.z, 0));
      display.set('Schalen', s.join(' · '));
      display.set('äusserste Schale', `${outer} von ${PLACES[s.length - 1]}${isNobleGas(state.z) ? ' · voll' : ''}`);
      display.set('Konfiguration', orbitalNotation(state.z));
    };
    state.refresh();
    return display;
  },
});
