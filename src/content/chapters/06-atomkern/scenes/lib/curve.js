import { de } from '../../../../../ui.js';
import { path, corners, text } from '../../../05-quantenmechanik/scenes/lib/plot.js';

// Bindungsenergie pro Nukleon über der Massenzahl, für die Szenen «bindungsenergie» und
// «elemente-entstehung». Kurve aus der Tröpfchenformel (Koeffizienten aus Paket 09) entlang der
// stabilsten Protonenzahl, Messpunkte aus FAKTEN.md.

export const A_MAX = 240;
export const A_FORMULA = 12; // die Formel gilt erst für schwerere Kerne
const E_MAX = 10; // MeV

export const stableZ = (A) => A / (2 + 0.015 * A ** (2 / 3));
export function perNucleon(A) {
  const Z = stableZ(A);
  return 15.75 - 17.8 / A ** (1 / 3) - (0.711 * Z * (Z - 1)) / A ** (4 / 3) - (23.7 * (A - 2 * Z) ** 2) / A ** 2;
}

export const MEASURED = [
  { A: 2, B: 1.1, name: 'Deuterium', dx: 8, dy: 4, anchor: 'start' },
  { A: 4, B: 7.07, name: 'Helium-4', dx: 9, dy: 4, anchor: 'start' },
  { A: 56, B: 8.79, name: 'Eisen-56', dx: -8, dy: 18, anchor: 'end', wideOnly: true },
  { A: 62, B: 8.795, name: 'Nickel-62', dx: 6, dy: -10, anchor: 'start' },
  { A: 238, B: 7.57, name: 'Uran-238', dx: 0, dy: -12, anchor: 'end' },
];

// Maximum der Kurve (für Pfeile und Messwerte), auf ganze Massenzahlen.
export const PEAK = (() => {
  let best = { A: A_FORMULA, B: 0 };
  for (let A = A_FORMULA; A <= A_MAX; A++) if (perNucleon(A) > best.B) best = { A, B: perNucleon(A) };
  return best;
})();

// Pfeil längs der Kurve, etwas darüber, von a nach b (Massenzahlen).
function arrow(X, Y, a, b, lift) {
  const xs = [];
  const ys = [];
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const A = a + ((b - a) * i) / n;
    xs.push(X(A));
    ys.push(Y(perNucleon(A)) - lift);
  }
  const ex = xs[n];
  const ey = ys[n];
  const ang = Math.atan2(ey - ys[n - 2], ex - xs[n - 2]);
  const s = 9;
  const head = `M${(ex - s * Math.cos(ang - 0.45)).toFixed(1)} ${(ey - s * Math.sin(ang - 0.45)).toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${(ex - s * Math.cos(ang + 0.45)).toFixed(1)} ${(ey - s * Math.sin(ang + 0.45)).toFixed(1)}`;
  return { d: path(xs, ys) + head, x: xs[n / 2], y: ys[n / 2] };
}

// Zeichnet Achsen, Kurve, Messpunkte und auf Wunsch die Pfeile «Fusion» und «Spaltung» in den
// freien Bereich r (von createPlot). under: SVG, das unter die Kurve kommt (Bereiche), bekommt die
// Umrechnungen X und Y. Gibt { X, Y, A, x0, x1, yTop, yBot, svg } zurück.
export function drawCurve(r, { arrows = false, under = () => '' } = {}) {
  const narrow = r.narrow;
  const x0 = r.x0 + (narrow ? 48 : 70);
  const x1 = r.x1 - (narrow ? 10 : 24);
  const yTop = r.y0 + (narrow ? 14 : 40);
  const yBot = r.y1 - 40;
  const X = (A) => x0 + (A / A_MAX) * (x1 - x0);
  const Y = (B) => yBot - (B / E_MAX) * (yBot - yTop);
  const A = (x) => ((x - x0) / (x1 - x0)) * A_MAX;
  const xs = [];
  const ys = [];
  for (let a = A_FORMULA; a <= A_MAX; a += 1) {
    xs.push(X(a));
    ys.push(Y(perNucleon(a)));
  }
  const grid = [];
  for (let b = 0; b <= E_MAX; b += 2) {
    grid.push(`<line class="k5-grid" x1="${x0}" y1="${Y(b)}" x2="${x1}" y2="${Y(b)}" />`);
    grid.push(text(x0 - 8, Y(b) + 4, `${de(b, 0)} MeV`, '', 'end'));
  }
  for (let a = 0; a <= A_MAX; a += 40) grid.push(text(X(a), yBot + 20, de(a, 0), '', 'middle'));
  let arrowSvg = '';
  if (arrows) {
    const f = arrow(X, Y, 14, PEAK.A - 6, 16);
    const s = arrow(X, Y, 222, PEAK.A + 10, 26);
    arrowSvg = `
      <path class="k5-curve" style="--c: var(--accent)" d="${f.d}" />
      <path class="k5-curve" style="--c: var(--accent)" d="${s.d}" />
      ${text(f.x - 6, f.y - 12, 'Fusion', 'k5-strong', 'end')}
      ${text(s.x, s.y - 14, 'Spaltung', 'k5-strong', 'middle')}`;
  }
  const marks = MEASURED.map((m) => `
      <circle class="k5-dot" style="--c: var(--text)" cx="${X(m.A)}" cy="${Y(m.B)}" r="4.5" />
      <circle cx="${X(m.A)}" cy="${Y(m.B)}" r="8" style="fill: none; stroke: var(--text); stroke-opacity: 0.5" />
      ${m.wideOnly && narrow ? '' : text(X(m.A) + m.dx, Y(m.B) + m.dy, m.name, 'k5-strong', m.anchor)}`).join('');
  const svg = `
    ${narrow ? '' : text(x0, r.y0 + 14, 'Bindungsenergie pro Nukleon', 'k5-title')}
    ${corners(x0 - 6, yTop - 6, x1 + 6, yBot + 6)}
    ${grid.join('')}
    ${under({ X, Y, x0, x1, yTop, yBot })}
    <line class="k5-axis" x1="${x0}" y1="${yBot}" x2="${x1}" y2="${yBot}" />
    ${text(x1, yBot + 36, 'Massenzahl (Zahl der Nukleonen)', '', 'end')}
    <path class="k5-curve" style="--c: var(--nucleus)" d="${path(xs, ys)}" />
    ${arrowSvg}
    ${marks}`;
  return { X, Y, A, x0, x1, yTop, yBot, svg };
}
