import * as THREE from 'three';
import { defineScene, body, line, label, dispose, slider, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { at, v3 } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { path, text } from '../../05-quantenmechanik/scenes/lib/plot.js';
import { chart } from './lib/chart.js';

// Zwei Protonen, das rechte lässt sich verschieben (Regler oder Klick). Darunter in der
// Messwert-Anzeige die Lageenergie über dem Abstand: elektrisch genau (1,44 MeV fm / r, FAKTEN.md),
// Kernkraft schematisch (Mulde um 1 fm, ausgelaufen bis 2,5 fm, steiler Anstieg unter 0,5 fm).
// Ein Pfeil am rechten Proton zeigt die Summe der Kräfte.

const S = 0.4; // Szeneneinheiten pro fm
const R_MIN = 0.3;
const R_MAX = 4;
const X0 = -((R_MIN + R_MAX) / 2) * S; // Ort des festen Protons
const CAMERA = [0, 0.15, 3.2];

const coulomb = (r) => 1.44 / r; // MeV
// Schematisch: Mulde mit Boden bei 1 fm, abstossender Kern darunter. Keine Messwerte.
const nuclear = (r) => -12 * Math.exp(-(((r - 1) / 0.55) ** 2)) + 60 * Math.exp(-(r - 0.3) / 0.09);
// Kraft auf das rechte Proton in MeV/fm, positiv nach aussen (abstossend).
const force = (r) => {
  const e = 1e-4;
  const V = (x) => coulomb(x) + nuclear(x);
  return -(V(r + e) - V(r - e)) / (2 * e);
};
const direction = (F) => (Math.abs(F) < 0.05 ? 'fast im Gleichgewicht' : F > 0 ? 'abstossend' : 'anziehend');

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { r: 2.8 },

  build({ look, colors, group, state, stage, onFrame, onPointer }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];
    const R = 0.5 * S; // gezeichneter Radius, kleiner als 0,84 fm (Modell-Hinweis)
    view.add(at(body({ look, color: colors.pos, radius: R, gain: g({ nebula: 0.9, stardust: 1, hologram: 1 }) }), X0, 0, 0));
    view.add(at(label({ text: 'Proton' }), X0, R + 0.04, 0));
    const moving = new THREE.Group();
    moving.add(body({ look, color: colors.pos, radius: R, gain: g({ nebula: 0.9, stardust: 1, hologram: 1 }) }));
    moving.add(at(label({ text: 'Proton' }), 0, R + 0.04, 0));
    view.add(moving);
    // Abstandslinie mit Massstab: Striche bei jedem Femtometer
    const axisGain = g({ nebula: 0.35, stardust: 0.6, hologram: 0.6 });
    const y = -R - 0.12;
    view.add(line({ look, color: colors.neutral, smooth: false, gain: axisGain, points: [v3(X0, y, 0), v3(X0 + R_MAX * S, y, 0)] }));
    for (let f = 0; f <= R_MAX; f++) {
      view.add(line({ look, color: colors.neutral, smooth: false, gain: axisGain, points: [v3(X0 + f * S, y - 0.03, 0), v3(X0 + f * S, y + 0.03, 0)] }));
      view.add(at(label({ text: `${f} fm`, kind: 'value', gain: 0.8 }), X0 + f * S, y - 0.05, 0));
    }

    let arrow = null;
    let shown = null;
    function draw() {
      if (shown === state.r) return;
      shown = state.r;
      moving.position.x = X0 + state.r * S;
      if (arrow) dispose(arrow);
      const F = force(state.r);
      const len = Math.min(0.5, 0.08 + 0.1 * Math.log10(1 + Math.abs(F) / 0.05));
      const s = Math.sign(F) || 1;
      const x0 = s > 0 ? R + 0.03 : -R - 0.03;
      const x1 = x0 + s * len;
      const head = 0.05;
      arrow = line({
        look, color: colors.accent, smooth: false, gain: Math.abs(F) < 0.05 ? 0.25 : 1,
        points: [v3(x0, 0, 0), v3(x1, 0, 0), v3(x1 - s * head, head * 0.7, 0), v3(x1, 0, 0), v3(x1 - s * head, -head * 0.7, 0)],
      });
      moving.add(arrow);
    }

    onPointer((raycaster) => {
      const hit = raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), new THREE.Vector3());
      if (!hit) return;
      view.worldToLocal(hit);
      state.set(THREE.MathUtils.clamp((hit.x - X0) / S, R_MIN, R_MAX));
    });

    onFrame(() => {
      place(view, stage, [((R_MAX - R_MIN) / 2) * S + 0.6, 0.45], distance, 0.3);
      draw();
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    const s = slider({
      label: 'Abstand der Protonen', min: R_MIN, max: R_MAX, step: 0.05, value: state.r, unit: 'fm',
      format: (v) => de(v, 2),
      onInput: (v) => state.set(v, false),
    });
    ui.append(s);
    state.set = (r, moveSlider = true) => {
      state.r = Math.round(r * 100) / 100;
      if (moveSlider) s.set(state.r);
      state.refresh();
    };
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    const plot = chart(300, 150, 'Lageenergie zweier Protonen über dem Abstand');
    display.append(plot);
    const P = { x0: 46, x1: 292, y0: 6, y1: 116 };
    const E = [-14, 6];
    const X = (r) => P.x0 + (r / R_MAX) * (P.x1 - P.x0);
    const Y = (e) => P.y1 - ((Math.min(Math.max(e, E[0]), E[1]) - E[0]) / (E[1] - E[0])) * (P.y1 - P.y0);
    const curve = (fn) => {
      const xs = [];
      const ys = [];
      for (let r = 0.25; r <= R_MAX + 1e-6; r += 0.02) {
        xs.push(X(r));
        ys.push(Y(fn(r)));
      }
      return path(xs, ys);
    };
    const base = `
      <line class="k6-grid" x1="${P.x0}" y1="${Y(0)}" x2="${P.x1}" y2="${Y(0)}" />
      ${[4].map((e) => `<line class="k6-grid" x1="${P.x0}" y1="${Y(e)}" x2="${P.x1}" y2="${Y(e)}" />${text(P.x0 - 6, Y(e) + 4, `+${e} MeV`, '', 'end')}`).join('')}
      ${text(P.x0 - 6, Y(0) + 4, '0', '', 'end')}
      <line class="k6-axis" x1="${P.x0}" y1="${P.y1}" x2="${P.x1}" y2="${P.y1}" />
      ${[0, 1, 2, 3, 4].map((r) => text(X(r), P.y1 + 16, `${r}`, '', 'middle')).join('')}
      ${text(P.x1, P.y1 + 30, 'Abstand in fm', '', 'end')}
      <path class="k6-curve" style="--c: var(--nucleus)" d="${curve(nuclear)}" />
      <path class="k6-curve" style="--c: var(--pos)" d="${curve(coulomb)}" />
      ${text(X(2.3), Y(coulomb(2.3)) - 8, 'elektrisch', 'k6-strong', 'start', 'style="fill: var(--pos)"')}
      ${text(P.x1, Y(-7), 'Kernkraft', 'k6-strong', 'end', 'style="fill: var(--nucleus)"')}
      ${text(P.x1, Y(-7) + 16, '(schematisch)', 'k6-strong', 'end', 'style="fill: var(--nucleus)"')}`;
    state.refresh = () => {
      const F = force(state.r);
      display.fill([
        ['Abstand', `${de(state.r, 2)} fm`],
        ['Gesamtkraft', direction(F)],
        ['elektrisch', `${de(coulomb(state.r), 2)} MeV`, 'physik'],
      ], 'Lageenergie: elektrisch genau, Kernkraft schematisch.');
      plot.svg.innerHTML = `${base}
        <line class="k6-dash" style="--c: var(--accent)" x1="${X(state.r)}" y1="${P.y0}" x2="${X(state.r)}" y2="${P.y1}" />
        <circle class="k6-dot" style="--c: var(--pos)" cx="${X(state.r)}" cy="${Y(coulomb(state.r))}" r="3.5" />
        <circle class="k6-dot" style="--c: var(--nucleus)" cx="${X(state.r)}" cy="${Y(nuclear(state.r))}" r="3.5" />`;
    };
    state.refresh();
    return display;
  },
});
