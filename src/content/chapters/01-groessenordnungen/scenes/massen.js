import { slider, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';

// Flache Szene: eine Balkenwaage. Links liegt ein Proton, rechts so viele Elektronen, wie der
// Regler sagt. Massen aus FAKTEN.md. Die Punkte zeigen die Anzahl, nicht die Grösse.

const M_P = 938.272; // MeV/c²
const M_E = 0.511; // MeV/c²
const KG_P = 1.6726e-27;
const KG_E = 9.109e-31;
const MAX = 2000;
const COLS = 50; // Elektronen pro Reihe auf der rechten Schale
const DOT = 2.4; // Abstand der Punkte in SVG-Einheiten

const W = 640;
const H = 400;
const PIVOT = { x: 320, y: 112 };
const ARM = 210;
const STRING = 150;

// Zahl in wissenschaftlicher Schreibweise: 1,6726 × 10⁻²⁷
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
function sci(x, digits) {
  const e = Math.floor(Math.log10(x));
  const m = x / 10 ** e;
  return `${de(m, digits)} × 10${String(e).split('').map((c) => SUP[c]).join('')}`;
}

// Neigung der Waage in Grad: positiv, wenn die rechte Seite (Elektronen) schwerer ist.
// Aussehen: Linien und Beschriftung in den Farben des Looks (CSS-Variablen aus style.css).
const LINE = 'fill: none; stroke: var(--k1-frame); stroke-width: 1.5; stroke-linecap: round;';
const TAG = 'fill: var(--text); font-size: 13px;';

const tilt = (n) => 14 * Math.tanh((3 * (n * M_E - M_P)) / M_P);
const balanced = (n) => Math.abs(n * M_E - M_P) < M_E / 2;

export default function createScene() {
  const state = { n: 1, angle: tilt(1) };

  const element = h(`
    <div class="k1-scale" style="position: absolute; inset: 0 0 150px; display: flex; align-items: center; justify-content: center;">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Balkenwaage: links ein Proton, rechts Elektronen"
        style="width: 100%; height: 100%; max-width: 760px; overflow: visible; font-family: var(--mono);">
        <defs>
          <pattern id="k1-dots" width="${DOT}" height="${DOT}" patternUnits="userSpaceOnUse">
            <circle cx="${DOT / 2}" cy="${DOT / 2}" r="0.85" style="fill: var(--k1-electron);" />
          </pattern>
        </defs>
        <path d="M${PIVOT.x} ${PIVOT.y} L${PIVOT.x} ${H - 22} M${PIVOT.x - 70} ${H - 22} L${PIVOT.x + 70} ${H - 22}" style="${LINE}" />
        <path d="M${PIVOT.x - 10} ${PIVOT.y + 18} L${PIVOT.x} ${PIVOT.y} L${PIVOT.x + 10} ${PIVOT.y + 18}" style="${LINE}" />
        <g class="k1-beam"><path d="M${PIVOT.x - ARM} ${PIVOT.y} L${PIVOT.x + ARM} ${PIVOT.y}" style="${LINE} stroke-width: 3;" /><path d="M${PIVOT.x} ${PIVOT.y} L${PIVOT.x} ${PIVOT.y - 40}" style="${LINE} stroke: var(--accent);" /></g>
        <circle cx="${PIVOT.x}" cy="${PIVOT.y}" r="4" style="fill: var(--text);" />
        <g class="k1-pan k1-left">
          <path d="M0 0 L-70 ${STRING} M0 0 L70 ${STRING}" style="${LINE} opacity: 0.55;" />
          <path d="M-80 ${STRING} Q0 ${STRING + 26} 80 ${STRING}" style="${LINE} stroke-width: 2;" />
          <circle cx="0" cy="${STRING - 5}" r="12" style="fill: var(--k1-proton); opacity: 0.18;" />
          <circle cx="0" cy="${STRING - 5}" r="3.2" style="fill: var(--k1-proton); filter: drop-shadow(0 0 4px var(--k1-proton));" />
          <text x="0" y="${STRING + 44}" text-anchor="middle" style="${TAG}">1 Proton</text>
        </g>
        <g class="k1-pan k1-right">
          <path d="M0 0 L-70 ${STRING} M0 0 L70 ${STRING}" style="${LINE} opacity: 0.55;" />
          <rect class="k1-heap-rows" fill="url(#k1-dots)" style="filter: drop-shadow(0 0 2px var(--k1-electron));" />
          <rect class="k1-heap-rest" fill="url(#k1-dots)" style="filter: drop-shadow(0 0 2px var(--k1-electron));" />
          <path d="M-80 ${STRING} Q0 ${STRING + 26} 80 ${STRING}" style="${LINE} stroke-width: 2;" />
          <text class="k1-count" x="0" y="${STRING + 44}" text-anchor="middle" style="${TAG}"></text>
        </g>
        <text class="k1-status" x="${PIVOT.x}" y="${PIVOT.y - 54}" text-anchor="middle" style="${TAG} fill: var(--accent); letter-spacing: 0.12em; text-transform: uppercase;"></text>
      </svg>
    </div>`);

  const beam = element.querySelector('.k1-beam');
  const left = element.querySelector('.k1-left');
  const right = element.querySelector('.k1-right');
  const rows = element.querySelector('.k1-heap-rows');
  const rest = element.querySelector('.k1-heap-rest');
  const count = element.querySelector('.k1-count');
  const status = element.querySelector('.k1-status');

  // Haufen der Elektronen: volle Reihen von unten nach oben, darüber die angefangene Reihe.
  const x0 = -(COLS * DOT) / 2;
  const floor = STRING - 2;
  function drawHeap() {
    const full = Math.floor(state.n / COLS);
    const extra = state.n % COLS;
    Object.entries({ x: x0, y: floor - full * DOT, width: COLS * DOT, height: full * DOT })
      .forEach(([k, v]) => rows.setAttribute(k, v));
    Object.entries({ x: x0, y: floor - (full + 1) * DOT, width: extra * DOT, height: DOT })
      .forEach(([k, v]) => rest.setAttribute(k, v));
    count.textContent = `${de(state.n, 0)} ${state.n === 1 ? 'Elektron' : 'Elektronen'}`;
    status.textContent = balanced(state.n) ? 'im Gleichgewicht' : '';
  }

  let shown = null;
  function drawBeam() {
    if (shown !== null && Math.abs(shown - state.angle) < 0.005) return;
    shown = state.angle;
    const a = (state.angle * Math.PI) / 180;
    beam.setAttribute('transform', `rotate(${state.angle.toFixed(3)} ${PIVOT.x} ${PIVOT.y})`);
    const dx = Math.cos(a) * ARM;
    const dy = Math.sin(a) * ARM;
    left.setAttribute('transform', `translate(${(PIVOT.x - dx).toFixed(2)} ${(PIVOT.y - dy).toFixed(2)})`);
    right.setAttribute('transform', `translate(${(PIVOT.x + dx).toFixed(2)} ${(PIVOT.y + dy).toFixed(2)})`);
  }

  const display = hud([
    ['Proton', `${de(M_P, 3)} MeV/c²`],
    ['Elektronen', ''],
    ['Waage', ''],
    ['Proton in kg', `${sci(KG_P, 4)} kg`, 'physik'],
    ['Elektronen in kg', '', 'physik'],
  ], 'Die Punkte zeigen die Zahl der Teilchen, nicht ihre Grösse.');

  function refresh() {
    const n = state.n;
    display.set('Elektronen', `${de(n, 0)} × ${de(M_E, 3)} = ${de(n * M_E, 3)} MeV/c²`);
    display.set('Waage', balanced(n) ? 'im Gleichgewicht' : n * M_E < M_P ? 'Proton schwerer' : 'Elektronen schwerer');
    display.set('Elektronen in kg', `${sci(n * KG_E, 3)} kg`);
    drawHeap();
  }

  function setN(n) {
    state.n = Math.min(MAX, Math.max(1, Math.round(n)));
    refresh();
  }

  const ui = h('<div class="scene-ui kit-ui"><div class="kit-row" role="group" aria-label="Elektronen einzeln dazu oder weg"></div></div>');
  const amount = slider({
    label: 'Elektronen rechts',
    min: 1, max: MAX, step: 1, value: state.n,
    format: (x) => de(x, 0),
    onInput: (x) => setN(x),
  });
  ui.prepend(amount);
  for (const [text, d] of [['−10', -10], ['−1', -1], ['+1', 1], ['+10', 10]]) {
    ui.querySelector('.kit-row').append(button({
      label: text,
      onClick: () => {
        setN(state.n + d);
        amount.set(state.n);
      },
    }));
  }

  refresh();
  drawBeam();

  return {
    flat: true,
    element,
    ui,
    hud: display,
    setLook(look) {
      const c = look.colors;
      element.style.setProperty('--k1-proton', c.pos);
      element.style.setProperty('--k1-electron', c.neg);
      element.style.setProperty('--k1-frame', c.neutral);
    },
    update(t, dt) {
      const target = tilt(state.n);
      state.angle += (target - state.angle) * (1 - Math.exp(-Math.min(dt, 0.1) * 5));
      drawBeam();
    },
    dispose() {},
  };
}
