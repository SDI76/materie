import * as THREE from 'three';
import { defineScene, point, line, circle, label, slider, buttons, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { v3 } from '../../../../kit/parts.js';
import { place } from '../../../../kit/fit.js';
import { path, text } from '../../../../kit/plot.js';
import { chart } from '../../../../kit/chart.js';
import { fluxTube } from '../../../../kit/flux.js';
import { fieldGroup } from './lib/field.js';
import { dragInPlane } from './lib/drag.js';

// Experiment Confinement: Ein Antiquark (links, fest) und ein Quark (rechts) hängen an einer
// Flussröhre. Zieht man das Quark weg, wächst die Energie mit 1 GeV pro fm (FAKTEN.md). Bei 1,5 fm
// (im Bild gewählt, Paket 11) reisst die Röhre: Ein neues Quark-Antiquark-Paar entsteht an der
// Rissstelle, übrig sind zwei farbneutrale Paare. Zum Vergleich dieselbe Anordnung mit zwei
// Elementarladungen: Die Energie zum Trennen ab 0,4 fm ist 1,44 MeV fm · (1/0,4 − 1/r) und bleibt
// unter 3,6 MeV.

const CAMERA = [0, 0, 2.7];
const S = 0.5; // Szeneneinheiten pro fm
const R0 = 0.4; // Abstand am Anfang und Länge der kurzen Röhren, fm
const R_MAX = 3;
const BREAK = 1.5; // fm, im Bild gewählt
const TENSION = 1; // GeV pro fm
const KE = 1.44; // MeV fm
const XA = -(R_MAX * S) / 2; // Ort des Antiquarks
const AXIS_Y = -0.56;
const SETTLE = 0.7; // Sekunden, bis das neue Paar an seinem Platz ist

const strongEnergy = (r) => TENSION * r; // GeV
const electricEnergy = (r) => KE * (1 / R0 - 1 / r); // MeV
const ease = (x) => 1 - (1 - Math.min(1, x)) ** 3;

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { mode: 'strong', r: R0, broken: false, since: 0 },

  build({ look, colors, group, state, stage, onFrame, onDispose }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];
    const strong = state.mode === 'strong';
    const size = g({ nebula: 0.14, stardust: 0.2, hologram: 0.12 });
    const gain = g({ nebula: 1.15, stardust: 1.4, hologram: 1.1 });

    // Massstab unter den Teilchen, ab dem Antiquark
    const axisGain = g({ nebula: 0.35, stardust: 0.6, hologram: 0.55 });
    view.add(line({ look, color: colors.neutral, smooth: false, gain: axisGain, points: [v3(XA, AXIS_Y, 0), v3(XA + R_MAX * S, AXIS_Y, 0)] }));
    for (let f = 0; f <= R_MAX; f++) {
      view.add(line({ look, color: colors.neutral, smooth: false, gain: axisGain, points: [v3(XA + f * S, AXIS_Y - 0.03, 0), v3(XA + f * S, AXIS_Y + 0.03, 0)] }));
      const l = label({ text: `${f} fm`, kind: 'value', gain: 0.85 });
      l.position.set(XA + f * S, AXIS_Y - 0.05, 0);
      view.add(l);
    }

    // Ein Teilchen: Lichtpunkt, beim Antiteilchen mit Ring, darüber ein Etikett.
    const rings = [];
    function particle(c, text, anti) {
      const p = point({ look, color: c, size, gain: anti ? gain * 0.85 : gain });
      view.add(p);
      if (anti) {
        const ring = line({ look, color: c, points: circle(0.075, 'xy', 64), closed: true, gain: g({ nebula: 1, stardust: 0.8, hologram: 0.8 }) });
        view.add(ring);
        rings.push([ring, p]);
      }
      const t = label({ text });
      view.add(t);
      return { p, t, anti };
    }
    // Unter 900 px liegen Quark und Antiquark eines Paars so nah, dass sich ihre Etiketten
    // berühren. Dort steht das Etikett des Antiteilchens eine Etikettenhöhe höher.
    const place2 = (o, x) => {
      o.p.position.set(x, 0, 0);
      const up = o.anti && window.innerWidth <= 900 ? 0.19 : 0;
      o.t.position.set(x, size * 0.55 + up, 0);
    };

    let update = () => {};
    if (strong) {
      const tubeOptions = {
        look, color: colors.boson, width: g({ nebula: 0.7, stardust: 1.4, hologram: 1 }), gain: g({ nebula: 0.16, stardust: 0.5, hologram: 0.95 }),
        field: g({ nebula: 500, stardust: 600, hologram: 700 }), fieldGain: g({ nebula: 0.45, stardust: 0.7, hologram: 0.9 }),
      };
      const antiQ = particle(colors.red, 'q̄', true);
      const quark = particle(colors.red, 'q', false);
      const tube = fluxTube(tubeOptions);
      view.add(tube);
      // Das neue Paar und die zweite Röhre, sichtbar erst nach dem Riss
      const newQ = particle(colors.red, 'q', false);
      const newAnti = particle(colors.red, 'q̄', true);
      const tube2 = fluxTube(tubeOptions);
      view.add(tube2);
      const neutral = [0, 1].map(() => {
        const l = label({ text: 'farbneutral', kind: 'value', gain: 0.9 });
        view.add(l);
        return l;
      });
      const a = v3(0, 0, 0);
      const b = v3(0, 0, 0);
      update = (t, dt) => {
        const xq = XA + state.r * S;
        place2(antiQ, XA);
        place2(quark, xq);
        const after = state.broken;
        for (const o of [newQ, newAnti]) {
          o.p.visible = after;
          o.t.visible = after;
        }
        tube2.visible = after;
        // Unter 900 px stehen die Paare zu eng für zwei Etiketten; die Anzeige nennt sie.
        const roomy = window.innerWidth > 900;
        neutral[0].visible = roomy;
        neutral[1].visible = roomy && after && state.since > SETTLE;
        if (!after) {
          tube.set(a.set(XA, 0, 0), b.set(xq, 0, 0)).update(t, dt);
          neutral[0].position.set((XA + xq) / 2, -0.15, 0);
          return;
        }
        state.since += dt;
        const k = ease(state.since / SETTLE);
        const mid = XA + (BREAK / 2) * S;
        const x1 = mid + (XA + R0 * S - mid) * k; // neues Quark, gehört zum linken Paar
        const x2 = mid + (xq - R0 * S - mid) * k; // neues Antiquark, gehört zum rechten Paar
        place2(newQ, x1);
        place2(newAnti, x2);
        tube.set(a.set(XA, 0, 0), b.set(x1, 0, 0)).update(t, dt);
        tube2.set(a.set(x2, 0, 0), b.set(xq, 0, 0)).update(t, dt);
        neutral[0].position.set((XA + x1) / 2, -0.15, 0);
        neutral[1].position.set((x2 + xq) / 2, -0.15, 0);
      };
    } else {
      const plus = particle(colors.pos, '+e', false);
      const minus = particle(colors.neg, '−e', false);
      const lines = fieldGroup({
        look, color: colors.neutral, box: [1.25, 0.48], perCharge: g({ nebula: 14, stardust: 16, hologram: 18 }),
        gain: g({ nebula: 0.4, stardust: 0.75, hologram: 0.6 }),
      });
      view.add(lines);
      let shown = null;
      update = () => {
        const xq = XA + state.r * S;
        place2(plus, XA);
        place2(minus, xq);
        if (shown !== state.r) {
          shown = state.r;
          lines.set([{ x: XA, y: 0, q: 1 }, { x: xq, y: 0, q: -1 }]);
        }
        lines.update();
      };
    }

    dragInPlane({
      stage, object: view, onDispose, cursor: 'ew-resize',
      down(q) {
        const xq = XA + state.r * S;
        return Math.abs(q.x - xq) < 0.25 && Math.abs(q.y) < 0.25;
      },
      move(q) { state.setR((q.x - XA) / S); },
    });

    onFrame((t, dt, s) => {
      place(view, s, [R_MAX * S / 2 + 0.25, 0.62], distance, 0.2);
      update(t, dt);
      for (const [ring, p] of rings) {
        ring.position.copy(p.position);
        ring.visible = p.visible;
        ring.quaternion.copy(s.camera.quaternion);
      }
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(buttons({
      label: 'Kraft',
      entries: [['strong', 'stark'], ['electric', 'Vergleich: elektrisch']],
      value: state.mode,
      onPick: (mode) => {
        state.mode = mode;
        Object.assign(state, { r: R0, broken: false, since: 0 });
        distanceSlider.set(R0);
        rebuild();
        state.refresh();
      },
    }));
    const distanceSlider = slider({
      label: 'Abstand', min: R0, max: R_MAX, step: 0.01, value: state.r, unit: 'fm',
      format: (x) => de(x, 2),
      onInput: (x) => state.setR(x, false),
    });
    ui.append(distanceSlider);
    // Neuer Abstand. Erreicht er in der starken Kraft die Rissstelle, reisst die Röhre; danach
    // bewegt sich das rechte Paar als Ganzes und darf das linke nicht berühren.
    state.setR = (r, moveSlider = true) => {
      const min = state.broken ? 2 * R0 + 0.3 : R0;
      r = Math.min(R_MAX, Math.max(min, r));
      if (state.mode === 'strong' && !state.broken && r >= BREAK) {
        r = BREAK;
        state.broken = true;
        state.since = 0;
      }
      state.r = r;
      if (moveSlider) distanceSlider.set(r);
      state.refresh();
    };
    const row = h('<div class="kit-row"></div>');
    row.append(button({
      label: 'Zurücksetzen',
      onClick: () => {
        Object.assign(state, { r: R0, broken: false, since: 0 });
        distanceSlider.set(R0);
        rebuild();
        state.refresh();
      },
    }));
    ui.append(row);
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    const plot = chart(300, 132, 'Energie über dem Abstand');
    display.append(plot);
    const P = { x0: 46, x1: 292, y0: 8, y1: 98 };
    const X = (r) => P.x0 + (r / R_MAX) * (P.x1 - P.x0);
    state.refresh = () => {
      const strong = state.mode === 'strong';
      const r = state.r;
      if (strong) {
        display.fill([
          ['Abstand', `${de(r, 2)} fm`],
          ['Energie', state.broken ? `${de(strongEnergy(BREAK), 2)} GeV, gerissen` : `${de(strongEnergy(r), 2)} GeV`],
          ['Quarks', state.broken ? '4, zwei farbneutrale Paare' : '2, ein farbneutrales Paar'],
          ['Spannung', '1 GeV pro fm', 'physik'],
        ], 'Energie in der Röhre: wächst gleichmässig. Rissstelle im Bild gewählt.');
      } else {
        display.fill([
          ['Abstand', `${de(r, 2)} fm`],
          ['Energie', `${de(electricEnergy(r), 2)} MeV`],
          ['Ladungen', '2, +e und −e'],
          ['Grenzwert', `${de(KE / R0, 1)} MeV`, 'physik'],
        ], 'Energie zum Trennen ab 0,4 fm: wächst immer langsamer.');
      }
      // Diagramm: Energie über dem Abstand für die gewählte Kraft
      const top = strong ? 1.6 : 4;
      const Y = (e) => P.y1 - (Math.min(e, top) / top) * (P.y1 - P.y0);
      const ticks = strong ? [0, 0.5, 1, 1.5] : [0, 1, 2, 3, 4];
      const unit = strong ? 'GeV' : 'MeV';
      const xs = [];
      const ys = [];
      const end = strong ? BREAK : R_MAX;
      for (let x = R0; x <= end + 1e-6; x += 0.02) {
        xs.push(X(x));
        ys.push(Y(strong ? strongEnergy(x) : electricEnergy(x)));
      }
      const e = strong ? strongEnergy(state.broken ? BREAK : r) : electricEnergy(r);
      const xr = X(strong && state.broken ? BREAK : r);
      plot.svg.innerHTML = `
        ${ticks.map((v) => `<line class="k6-grid" x1="${P.x0}" y1="${Y(v)}" x2="${P.x1}" y2="${Y(v)}" />${text(P.x0 - 6, Y(v) + 4, de(v, strong && v % 1 ? 1 : 0), '', 'end')}`).join('')}
        <line class="k6-axis" x1="${P.x0}" y1="${P.y1}" x2="${P.x1}" y2="${P.y1}" />
        ${[0, 1, 2, 3].map((v) => text(X(v), P.y1 + 16, String(v), '', 'middle')).join('')}
        ${text(P.x1, P.y1 + 30, `Abstand in fm · Energie in ${unit}`, '', 'end')}
        ${strong ? '' : `<line class="k6-dash" style="--c: var(--muted)" x1="${P.x0}" y1="${Y(KE / R0)}" x2="${P.x1}" y2="${Y(KE / R0)}" />`}
        <path class="k6-curve" style="--c: var(${strong ? '--boson' : '--pos'})" d="${path(xs, ys)}" />
        ${strong ? text(X(BREAK) + 6, Y(BREAK) + 4, 'Riss', 'k6-strong') : ''}
        <line class="k6-dash" style="--c: var(--accent)" x1="${xr}" y1="${P.y0}" x2="${xr}" y2="${P.y1}" />
        <circle class="k6-dot" style="--c: var(--text)" cx="${xr}" cy="${Y(e)}" r="3.5" />`;
    };
    state.refresh();
    return display;
  },
});
