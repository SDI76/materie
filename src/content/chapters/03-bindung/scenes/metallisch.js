import * as THREE from 'three';
import { defineScene, body, point, cloud, line, label, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { at, v3, withBloom } from '../../02-stoffe/scenes/lib/parts.js';
import { fit } from '../../02-stoffe/scenes/lib/fit.js';

// Metallbindung in einer Ebene: ein Gitter positiver Ionen, dazwischen freie Elektronen in
// ungeordneter Bewegung und ein schwacher Schleier für ihre ausgedehnten Wellen. «Spannung» gibt
// allen Elektronen eine kleine Drift nach links; «Verformen» schiebt die obere Hälfte des Gitters
// um einen Platz nach rechts. Massstab und Geschwindigkeiten sind frei gewählt.

const COLS = 8;
const ROWS = 6;
const A = 0.24; // Gitterabstand in Szeneneinheiten
const CAMERA = [0, 0.15, 3.1];
const ELECTRONS = 64;
const SPEED = 0.55; // ungeordnete Bewegung, Szeneneinheiten pro Sekunde
const SCATTER = 2.5; // Stösse pro Sekunde: dann eine neue, zufällige Richtung
const DRIFT = 0.09; // Drift bei Spannung, stark übertrieben
const SLIP_TIME = 1.2;
const MAX_SLIP = 3;

const X0 = -((COLS - 1) * A) / 2; // linke Spalte
const Y0 = -((ROWS - 1) * A) / 2; // unterste Reihe
const EDGE = A / 2; // Rand des Metalls jenseits der äussersten Ionen
const top = (row) => row >= ROWS / 2;

export default withBloom(defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { voltage: false, slip: 0, shown: 0, electrons: null, crossings: 0 },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const halfW = (COLS * A) / 2 + MAX_SLIP * A * 0.5;
    onFrame(() => {
      fit(view, stage, [halfW + 0.05, (ROWS * A) / 2 + 0.12], distance, 0.1);
      view.position.x = 0;
      // Unter 900 px steht die Messwert-Anzeige oben rechts (k4-hud): Gitter links daneben halten.
      if (window.innerWidth > 900) return;
      const box = document.querySelector('.hud.k4-hud')?.getBoundingClientRect();
      if (!box || !box.width) return;
      const ppu = window.innerHeight / 2 / (Math.tan(THREE.MathUtils.degToRad(stage.camera.fov) / 2) * distance);
      // Tatsächliche Ausdehnung, auch ganz verschoben (content ist nach links versetzt).
      const x0 = X0 - EDGE + content.position.x - 0.05;
      const x1 = X0 + (COLS - 1 + MAX_SLIP) * A + EDGE + content.position.x + 0.05;
      const avail = box.left - 12 - 16;
      let half = ((x1 - x0) / 2) * view.scale.x * ppu;
      if (2 * half > avail) {
        view.scale.multiplyScalar(avail / (2 * half));
        half = avail / 2;
      }
      const center = Math.max(16 + half, Math.min(window.innerWidth / 2, box.left - 12 - half));
      view.position.x = (center - window.innerWidth / 2) / ppu - view.scale.x * (x0 + x1) / 2;
    });
    // Mitte des Bildes zwischen dem unverschobenen und dem ganz verschobenen Gitter.
    const content = new THREE.Group();
    content.position.x = -MAX_SLIP * A * 0.25;
    view.add(content);
    const g = (v) => v[look.id];

    // Zwei Hälften: Die obere gleitet. Jede Hälfte hat ihre Ionen und ihren Schleier.
    const halves = [new THREE.Group(), new THREE.Group()];
    content.add(...halves);
    const ionGain = g({ nebula: 0.7, stardust: 0.7, hologram: 0.9 });
    const ionRadius = g({ nebula: 0.07, stardust: 0.06, hologram: 0.055 });
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      halves[top(r) ? 1 : 0].add(at(body({ look, color: colors.pos, radius: ionRadius, gain: ionGain }), X0 + c * A, Y0 + r * A, 0));
    }
    const sea = (y0, y1) => {
      const n = 2400;
      const positions = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        positions.set([
          X0 - EDGE + Math.random() * COLS * A,
          y0 + Math.random() * (y1 - y0),
          (Math.random() * 2 - 1) * 0.05,
        ], i * 3);
      }
      return cloud({ look, color: colors.neg, positions, reveal: false, gain: g({ nebula: 0.15, stardust: 0.35, hologram: 0.5 }) });
    };
    const mid = Y0 + (ROWS / 2 - 0.5) * A;
    const seas = [sea(Y0 - EDGE, mid), sea(mid, Y0 + (ROWS - 1) * A + EDGE)];
    halves[0].add(seas[0]);
    halves[1].add(seas[1]);
    onFrame((t, dt) => seas.forEach((s) => s.update(t, dt)));

    // Gleitebene als schwache Linie.
    const slipLine = line({
      look, color: colors.neutral, smooth: false,
      points: [v3(X0 - EDGE, mid, 0), v3(X0 + (COLS - 1 + MAX_SLIP) * A + EDGE, mid, 0)],
      gain: 0,
    });
    content.add(slipLine);

    // Freie Elektronen. Lage und Richtung bleiben über einen Neubau erhalten.
    if (!state.electrons) {
      state.electrons = Array.from({ length: ELECTRONS }, () => {
        const a = Math.random() * Math.PI * 2;
        return { x: X0 - EDGE + Math.random() * COLS * A, y: Y0 - EDGE + Math.random() * ROWS * A, a };
      });
    }
    const size = g({ nebula: 0.05, stardust: 0.075, hologram: 0.032 });
    const dots = state.electrons.map(() => {
      const p = point({ look, color: colors.neg, size });
      content.add(p);
      return p;
    });
    content.add(at(label({ text: 'Ion' }), X0, Y0 + (ROWS - 1) * A + 0.08, 0));

    const yMin = Y0 - EDGE;
    const yMax = Y0 + (ROWS - 1) * A + EDGE;
    const width = COLS * A;
    onFrame((t, dt) => {
      dt = Math.min(dt, 0.05);
      // Gleiten: die obere Hälfte rückt auf state.slip Plätze zu.
      const target = state.slip * A;
      const before = state.shown;
      state.shown += Math.sign(target - state.shown) * Math.min(Math.abs(target - state.shown), (A / SLIP_TIME) * dt * 1.5);
      halves[1].position.x = state.shown;
      slipLine.setGain(Math.abs(target - before) > 1e-4 ? g({ nebula: 0.25, stardust: 0.5, hologram: 0.45 }) : 0);

      const vd = state.voltage ? -DRIFT : 0;
      for (let i = 0; i < ELECTRONS; i++) {
        const e = state.electrons[i];
        if (Math.random() < SCATTER * dt) e.a = Math.random() * Math.PI * 2;
        const xOld = e.x;
        e.x += (Math.cos(e.a) * SPEED + vd) * dt;
        e.y += Math.sin(e.a) * SPEED * dt;
        if (e.y < yMin) { e.y = 2 * yMin - e.y; e.a = -e.a; }
        if (e.y > yMax) { e.y = 2 * yMax - e.y; e.a = -e.a; }
        // Links hinaus, rechts wieder herein: wie in einem geschlossenen Stromkreis. Jede Hälfte
        // hat ihren eigenen Bereich.
        const left = X0 - EDGE + (e.y > mid ? state.shown : 0);
        let wrapped = false;
        if (e.x < left) { e.x += width; wrapped = true; }
        if (e.x > left + width) { e.x -= width; wrapped = true; }
        // Netto durch die Mitte des Gitters gezählt: nach links +1, nach rechts −1.
        const cx = X0 + ((COLS - 1) * A) / 2 + (e.y > mid ? state.shown : 0);
        if (!wrapped && xOld >= cx && e.x < cx) state.crossings++;
        if (!wrapped && xOld < cx && e.x >= cx) state.crossings--;
        dots[i].position.set(e.x, e.y, 0);
      }
      state.refresh?.();
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"><div class="kit-row"></div></div>');
    const voltage = button({
      label: 'Spannung',
      toggle: true,
      onClick: (on) => {
        state.voltage = on;
        state.crossings = 0;
      },
    });
    const deform = button({
      label: 'Verformen',
      onClick: () => {
        state.slip = Math.min(MAX_SLIP, state.slip + 1);
        deform.hidden = state.slip >= MAX_SLIP;
      },
    });
    const reset = button({
      label: 'Zurücksetzen',
      onClick: () => {
        Object.assign(state, { voltage: false, slip: 0, shown: 0, crossings: 0 });
        voltage.set(false);
        deform.hidden = false;
      },
    });
    voltage.set(state.voltage);
    ui.querySelector('.kit-row').append(voltage, deform, reset);
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Spannung', ''],
      ['Netto nach links', ''],
      ['Verschoben', ''],
      ['echte Drift', 'Bruchteile eines mm/s', 'physik'],
    ], 'Gitter eben gezeichnet, Drift stark übertrieben.');
    // Unter 900 px bleibt die Anzeige oben rechts sichtbar (style.css, .k4-hud).
    display.classList.add('k4-hud');
    let last = '';
    state.refresh = () => {
      const text = [
        state.voltage ? 'an' : 'aus',
        `${state.crossings > 0 ? '+' : ''}${de(state.crossings, 0)} Elektronen`,
        state.slip ? `um ${de(state.slip, 0)} ${state.slip === 1 ? 'Platz' : 'Plätze'}, hält zusammen` : 'nein',
      ];
      const key = text.join('|');
      if (key === last) return;
      last = key;
      display.set('Spannung', text[0]);
      display.set('Netto nach links', text[1]);
      display.set('Verschoben', text[2]);
    };
    state.refresh();
    return display;
  },
}), {
  nebula: { strength: 0.6, radius: 0.45, threshold: 0.12 },
});
