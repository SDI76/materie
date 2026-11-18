import * as THREE from 'three';
import { defineScene, point, line, circle, buttons, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { particles } from '../../../index.js';
import { v3 } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { tag } from '../../07-standardmodell/scenes/lib/tag.js';
import { field } from './lib/field.js';
import { speedOf } from './lib/physics.js';

// Das Higgs-Feld als Fläche, die über einer Bezugsebene (Feldwert null) schwebt. Vier Teilchen
// liegen auf je einer Bahn: Photon, Elektron, Myon, Top-Quark. Jedes trägt einen Hof, dessen Grösse
// mit dem Logarithmus der Kopplung wächst (Kopplung proportional zur Masse); das Photon hat keinen.
// «Anstossen» gibt jedem massiven Teilchen denselben Impuls. Die Geschwindigkeit folgt der
// Relativitätstheorie (speedOf); danach bleibt sie, wie sie ist: Nichts bremst. Das Photon läuft
// immer mit Lichtgeschwindigkeit. Die Bahnen sind an den Enden verbunden.

const CAMERA = [0, 1.85, 3.0];
const SIZE = 3.4;
const FIELD_Y = 0.28;
const GROUND_Y = -0.42;
const XL = 1.05; // Bahn von -XL bis XL
const START = -0.8; // hier ruhen die Teilchen am Anfang
const C_VIS = 0.45; // Lichtgeschwindigkeit im Bild, Szeneneinheiten pro Sekunde
const KICK = 5; // Impuls pro Stoss in MeV/c, im Bild gewählt
const byId = Object.fromEntries(particles.map((p) => [p.id, p]));
const MEV = (id) => byId[id].mass.ev / 1e6;
const LANES = [
  { id: 'photon', key: 'Photon', z: -0.66, color: 'boson' },
  { id: 'electron', key: 'Elektron', z: -0.22, color: 'lepton' },
  { id: 'muon', key: 'Myon', z: 0.22, color: 'lepton' },
  { id: 'top', key: 'Top-Quark', z: 0.66, color: 'quark' },
];
const ratio = (id) => MEV(id) / MEV('electron');
const haloRadius = (id) => (MEV(id) === 0 ? 0 : 0.055 + 0.03 * Math.log10(ratio(id)));

// Geschwindigkeit als Text: 0,995 c oder 2,9 · 10⁻⁵ c
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
function speedText(v) {
  if (v === 0) return '0 (in Ruhe)';
  if (v === 1) return 'c (Lichtgeschwindigkeit)';
  if (v >= 0.001) return `${de(v, v > 0.99 ? 4 : 3)} c`;
  const e = Math.floor(Math.log10(v));
  return `${de(v / 10 ** e, 1)} · 10${String(e).split('').map((ch) => SUP[ch]).join('')} c`;
}

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { selected: 'electron', p: { photon: 0, electron: 0, muon: 0, top: 0 }, x: { photon: START, electron: START, muon: START, top: START }, kicks: 0 },

  build({ look, colors, group, state, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];

    // Das Feld: flach, aber über der Bezugsebene
    const surf = field({
      look, color: colors.higgs, size: SIZE, resolution: 72, range: 0.1, height: () => 0,
      gain: g({ nebula: 0.55, stardust: 0.6, hologram: 0.45 }),
    });
    surf.position.y = FIELD_Y;
    view.add(surf);

    // Bezugsebene (Feldwert null): Rahmen unter den Bahnen, an den Ecken mit dem Feld verbunden.
    // Der Abstand steht für den Wert des Felds.
    const groundGain = g({ nebula: 0.2, stardust: 0.4, hologram: 0.35 });
    const RX = XL + 0.1;
    const RZ = 0.9;
    const corners = [v3(-RX, 0, -RZ), v3(RX, 0, -RZ), v3(RX, 0, RZ), v3(-RX, 0, RZ)];
    view.add(line({ look, color: colors.neutral, points: corners.map((c) => v3(c.x, GROUND_Y, c.z)), closed: true, smooth: false, gain: groundGain }));
    for (const c of corners) {
      view.add(line({ look, color: colors.neutral, points: [v3(c.x, GROUND_Y, c.z), v3(c.x, FIELD_Y, c.z)], smooth: false, gain: groundGain * 0.7 }));
    }
    const mark = corners[1];
    const valueTag = tag({ text: 'Feldwert 246 GeV', kind: 'value', gain: 0.9 });
    valueTag.position.set(mark.x, FIELD_Y + 0.04, mark.z);
    const zeroTag = tag({ text: 'Feldwert null', kind: 'value', gain: 0.7 });
    zeroTag.position.set(mark.x, GROUND_Y + 0.02, mark.z);
    view.add(valueTag, zeroTag);

    // Teilchen mit Hof
    const size = g({ nebula: 0.13, stardust: 0.12, hologram: 0.085 });
    const items = LANES.map((lane) => {
      const holder = new THREE.Group();
      const c = colors[lane.color];
      const selected = lane.id === state.selected;
      const p = point({ look, color: c, size, gain: g({ nebula: 1.1, stardust: 1.4, hologram: 1.1 }) });
      p.position.y = 0.035;
      holder.add(p);
      const r = haloRadius(lane.id);
      const halo = new THREE.Group();
      if (r > 0) {
        const k = g({ nebula: 0.55, stardust: 0.85, hologram: 0.75 });
        halo.add(line({ look, color: c, points: circle(r, 'xz', 96), closed: true, gain: k }));
        halo.add(line({ look, color: c, points: circle(r * 0.6, 'xz', 64), closed: true, gain: k * 0.5 }));
      }
      halo.position.y = 0.004;
      holder.add(halo);
      const t = tag({ text: byId[lane.id].symbol, kind: 'name', gain: selected ? 1 : 0.6 });
      t.position.set(0, 0.12, 0);
      holder.add(t);
      // Bahn als schwache Linie
      view.add(line({ look, color: colors.neutral, points: [v3(-XL, FIELD_Y + 0.003, lane.z), v3(XL, FIELD_Y + 0.003, lane.z)], smooth: false, gain: g({ nebula: 0.06, stardust: 0.22, hologram: 0.16 }) * (selected ? 1.8 : 1) }));
      view.add(holder);
      return { lane, holder, p, halo, t, selected, flash: 0 };
    });

    state.kick = () => {
      for (const it of items) {
        if (it.lane.id !== 'photon') state.p[it.lane.id] += KICK;
        it.flash = 1;
      }
      state.kicks++;
      state.refresh();
    };

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [1.45, 0.95], distance, 0.12);
      // Unter 900 px stünden die Etiketten über der Fläche; der Feldwert steht dann in der Anzeige.
      valueTag.visible = zeroTag.visible = window.innerWidth > 900;
      for (const it of items) {
        const id = it.lane.id;
        const v = id === 'photon' ? 1 : speedOf(state.p[id], MEV(id));
        let x = state.x[id] + v * C_VIS * dt;
        if (x > XL) x -= 2 * XL;
        state.x[id] = x;
        it.holder.position.set(x, FIELD_Y, it.lane.z);
        // An den Enden der Bahn aus- und einblenden
        const edge = THREE.MathUtils.smoothstep(XL - Math.abs(x), 0, 0.18);
        const fade = id === 'photon' || state.p[id] > 0 ? edge : 1;
        it.p.setGain(g({ nebula: 1.1, stardust: 1.4, hologram: 1.1 }) * fade);
        it.flash = Math.max(0, it.flash - dt * 2.5);
        it.halo.scale.setScalar(1 + 0.25 * it.flash);
        it.halo.visible = fade > 0.05;
        it.t.visible = it.selected || window.innerWidth > 900;
      }
      state.tick?.();
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(buttons({
      label: 'Teilchen',
      entries: LANES.map((l) => [l.id, l.key]),
      value: state.selected,
      onPick: (id) => {
        state.selected = id;
        state.refresh();
        rebuild();
      },
    }));
    const row = h('<div class="kit-row"></div>');
    row.append(button({ label: 'Anstossen', onClick: () => state.kick?.() }));
    row.append(button({
      label: 'Zurücksetzen',
      onClick: () => {
        for (const l of LANES) {
          state.p[l.id] = 0;
          state.x[l.id] = START;
        }
        state.kicks = 0;
        state.refresh();
      },
    }));
    ui.append(row);
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    let shown = '';
    state.refresh = () => {
      const id = state.selected;
      const p = byId[id];
      display.fill([
        ['Higgs-Feld', 'überall 246 GeV'],
        ['Teilchen', p.name],
        ['Masse', p.mass.text === '0' ? '0 (masselos)' : p.mass.text],
        ['Kopplung', id === 'photon' ? 'keine' : id === 'electron' ? '1 × Elektron' : `rund ${de(Math.round(ratio(id) / (ratio(id) > 1000 ? 1000 : 1)) * (ratio(id) > 1000 ? 1000 : 1), 0)} × Elektron`],
        ['Geschwindigkeit', ''],
        ['Stösse', String(state.kicks)],
        ['Impuls je Stoss', `${KICK} MeV/c`, 'physik'],
      ], 'Hof: Grösse wächst mit dem Logarithmus der Kopplung.');
      shown = '';
      state.tick();
    };
    state.tick = () => {
      const id = state.selected;
      const text = speedText(id === 'photon' ? 1 : speedOf(state.p[id], MEV(id)));
      if (text === shown) return;
      shown = text;
      display.set('Geschwindigkeit', text);
    };
    state.refresh();
    return display;
  },
});
