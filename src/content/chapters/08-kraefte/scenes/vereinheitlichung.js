import { createPlot, path, corners, text } from '../../05-quantenmechanik/scenes/lib/plot.js';
import { FORCES } from './lib/forces.js';

// Flache Szene, schematisch: die Stärke dreier Kräfte über der Energie. Links stehen die
// Grössenordnungen aus FAKTEN.md (1, 10⁻², 10⁻⁶). Elektromagnetische und schwache Kraft treffen
// sich bei rund 100 GeV (Paket 11) und laufen als elektroschwache Kraft weiter. Ausgezogen ist,
// was gemessen ist; die Fortsetzung zur starken Kraft ist gestrichelt und als Vermutung beschriftet.
// Die Form der Linien ist schematisch, die waagrechte Achse hat keine Zahlen ausser der Marke.

const X_EW = 0.4; // Lage von rund 100 GeV auf der schematischen Achse 0…1
const X_SOLID = 0.56; // bis hier ausgezogen
const X_MEET = 0.92; // vermuteter Treffpunkt
const Y_EW = -1.75; // log10 der Stärke beim Treffen von elektromagnetisch und schwach
const Y_MEET = -1.5;

const strong = (x) => Y_MEET * (x / X_MEET) ** 0.8;
const em = (x) => (x <= X_EW ? -2 + (Y_EW + 2) * (x / X_EW) : Y_EW + (Y_MEET - Y_EW) * ((x - X_EW) / (X_MEET - X_EW)));
const weak = (x) => (x <= X_EW ? Y_EW - (6 + Y_EW) * ((X_EW - x) / X_EW) ** 1.4 : em(x));

const COLOR = Object.fromEntries(FORCES.map((f) => [f.id, f.color]));

const CSS = `
.k8-unify .k8-dashed { stroke-dasharray: 7 7; }
[data-look='stardust'] .k8-unify .k8-dashed { stroke-dasharray: 0 9; }
.k8-unify .k8-meet { fill: none; stroke: var(--accent); stroke-width: 1.5; stroke-dasharray: 3 4; }
`;

export default function createScene() {
  const plot = createPlot('Stärke der Kräfte über der Energie, schematisch');
  const { element, svg } = plot;
  element.classList.add('k8-unify');
  element.insertAdjacentHTML('afterbegin', `<style>${CSS}</style>`);

  plot.onDraw((r) => {
    const narrow = r.y1 - r.y0 < 300;
    const x0 = r.x0 + (narrow ? 52 : 76);
    const x1 = r.x1 - (narrow ? 96 : 130);
    const yTop = r.y0 + (narrow ? 20 : 44);
    const yBot = r.y1 - (narrow ? 34 : 52);
    const X = (x) => x0 + x * (x1 - x0);
    const Y = (l) => yTop + ((0.4 - l) / 6.8) * (yBot - yTop); // log10 von 0,4 bis −6,4
    const curve = (fn, a, b) => {
      const xs = [];
      const ys = [];
      for (let i = 0; i <= 80; i++) {
        const x = a + ((b - a) * i) / 80;
        xs.push(X(x));
        ys.push(Y(fn(x)));
      }
      return path(xs, ys);
    };
    const line = (fn, a, b, c, dashed = false) => `<path class="k5-curve${dashed ? ' k8-dashed' : ''}" style="--c: var(--${c})" d="${curve(fn, a, b)}" />`;
    const lab = (x, y, t, c, anchor = 'start') => text(x, y, t, 'k5-strong', anchor, `style="fill: var(--${c})"`);

    svg.innerHTML = `
      ${narrow ? '' : text(x0, r.y0 + 16, 'Stärke der Kräfte über der Energie (schematisch)', 'k5-title')}
      ${corners(x0 - 8, yTop - 8, x1 + 8, yBot + 8)}
      <line class="k5-axis" x1="${x0}" y1="${yBot}" x2="${x1 + 30}" y2="${yBot}" />
      <path class="k5-axis" d="M${x1 + 22} ${yBot - 5}L${x1 + 30} ${yBot}L${x1 + 22} ${yBot + 5}" />
      <line class="k5-axis" x1="${x0}" y1="${yBot}" x2="${x0}" y2="${yTop - 6}" />
      ${text(x1 + 30, yBot + 20, 'Energie', '', 'end')}
      ${narrow ? text(x0 + 8, yTop - 2, 'Stärke', '', 'start') : text(x0 - 10, yTop + 4, 'Stärke', '', 'end')}
      <line class="k5-dash" x1="${X(X_EW)}" y1="${yTop}" x2="${X(X_EW)}" y2="${yBot}" />
      ${text(X(X_EW), yBot + 20, 'rund 100 GeV', 'k5-strong', 'middle')}
      ${line(strong, 0, X_SOLID, COLOR.strong)}
      ${line(strong, X_SOLID, X_MEET, COLOR.strong, true)}
      ${line(em, 0, X_SOLID, COLOR.em)}
      ${line(em, X_SOLID, X_MEET, COLOR.em, true)}
      ${line(weak, 0, X_EW, COLOR.weak)}
      <circle class="k8-meet" cx="${X(X_MEET)}" cy="${Y(Y_MEET)}" r="14" />
      ${text(X(X_MEET) + 20, Y(Y_MEET) + 4, 'Vermutung', 'k5-strong')}
      ${lab(x0 - 10, Y(0) + 4, '1', COLOR.strong, 'end')}
      ${lab(x0 - 10, Y(-2) + 4, '10⁻²', COLOR.em, 'end')}
      ${lab(x0 - 10, Y(-6) + 4, '10⁻⁶', COLOR.weak, 'end')}
      ${lab(X(narrow ? 0.18 : 0.04), Y(strong(narrow ? 0.18 : 0.04)) - 10, 'stark', COLOR.strong)}
      ${lab(X(0.04), Y(em(0.04)) - 12, 'elektromagnetisch', COLOR.em)}
      ${lab(X(0.12), Y(weak(0.12)) + 22, 'schwach', COLOR.weak)}
      ${lab(X(X_EW) + 10, Y(em(X_EW + 0.05)) + 24, 'elektroschwach', COLOR.em)}
      ${narrow ? '' : text(x0, yBot + 40, 'Gravitation: 10⁻³⁸, weit unter dem Bild', '', 'start')}`;
  });

  return {
    flat: true,
    element,
    setLook() { plot.redraw(); },
    update() { plot.update(); },
    dispose() {},
  };
}
