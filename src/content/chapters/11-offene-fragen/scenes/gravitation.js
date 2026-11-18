import { hud } from '../../../../kit/index.js';
import { createPlot, text, corners } from '../../05-quantenmechanik/scenes/lib/plot.js';
import { pw, svgText } from './lib/axis.js';

// Flache Szene: eine logarithmische Längenachse von 10⁻¹⁰ m bis 10⁻³⁵ m (links gross, rechts klein).
// Marken: Wasserstoffatom (0,11 nm), Proton im Atomkern (0,84 fm), Auflösung der Beschleuniger
// (Grössenordnung 10⁻¹⁹ m, Wert aus dem Paket) und Planck-Länge (1,6 × 10⁻³⁵ m). Darunter zwei
// Klammern: Atom bis Proton (rund 5 Zehnerpotenzen) und Beschleuniger bis Planck-Länge (16).
// Farben aus look.colors.

const E0 = -10;
const E1 = -35;
const MARKS = [
  { e: Math.log10(1.1e-10), name: 'Atom', value: `rund ${pw(-10, ' m')}`, key: 'neutral' },
  { e: Math.log10(8.4e-16), name: 'Atomkern', value: `rund ${pw(-15, ' m')}`, key: 'nucleus' },
  { e: -19, name: 'Beschleuniger', value: `rund ${pw(-19, ' m')}`, key: 'boson' },
  { e: Math.log10(1.6e-35), name: 'Planck-Länge', value: `1,6 × ${pw(-35, ' m')}`, key: 'accent' },
];

export default function createScene() {
  const plot = createPlot('Logarithmische Längenachse von 10 hoch minus 10 bis 10 hoch minus 35 Meter mit Atom, Atomkern, Beschleunigern und Planck-Länge');
  const { svg } = plot;
  let look = null;

  const display = hud([
    ['Planck-Länge', '1,6 × 10⁻³⁵ m'],
    ['Beschleuniger', 'rund 10⁻¹⁹ m'],
    ['Lücke', '16 Zehnerpotenzen'],
    ['Atom bis Kern', 'rund 5 Zehnerpotenzen', 'physik'],
  ], 'Logarithmische Achse. Die Lücke ist bisher nicht erreicht (Stand 2026).');
  display.classList.add('k4-hud');

  plot.onDraw((r) => {
    if (!look) return;
    const c = look.colors;
    const W = r.x1 - r.x0;
    const H = r.y1 - r.y0;
    const pad = Math.min(60, W * 0.08);
    const xa = r.x0 + pad;
    const xb = r.x1 - pad;
    const X = (e) => xa + ((E0 - e) / (E0 - E1)) * (xb - xa);
    const narrow = r.narrow;
    const yA = narrow ? r.y0 + 62 : r.y0 + H * 0.4;
    let out = corners(r.x0, r.y0, r.x1, r.y1);
    if (!narrow) out += text(r.x0 + 12, r.y0 + 22, 'Länge in Metern, logarithmisch: nach rechts immer kleiner', 'k5-title');
    out += `<line class="k5-axis" x1="${xa}" y1="${yA}" x2="${xb}" y2="${yA}" />`;
    for (let e = E0; e >= E1; e -= 5) {
      out += `<line class="k5-axis" x1="${X(e)}" y1="${yA}" x2="${X(e)}" y2="${yA + 7}" />`;
      out += svgText(X(e), yA + 24, pw(e, ' m'), '', e === E1 ? 'end' : e === E0 ? 'start' : 'middle');
    }
    // Balken unter der Achse: zwei Stücke, die zeigen, wie gross der Abstand ist.
    const yB = yA + (narrow ? 44 : 76);
    const barH = narrow ? 14 : 22;
    const bar = (e0, e1, color, label, sub) => {
      const a = X(e0);
      const b = X(e1);
      return `<rect x="${a}" y="${yB}" width="${b - a}" height="${barH}" style="fill: ${color}; fill-opacity: 0.3; stroke: ${color}; stroke-width: 1.5; filter: drop-shadow(0 0 5px ${color})" />
        ${svgText((a + b) / 2, yB + barH + (narrow ? 17 : 20), label, 'k5-strong', 'middle')}
        ${sub && !narrow ? svgText((a + b) / 2, yB + barH + 38, sub, '', 'middle') : ''}`;
    };
    out += bar(MARKS[0].e, MARKS[1].e, c.neutral, `Faktor ${pw(5)}`, '');
    out += bar(MARKS[2].e, MARKS[3].e, c.accent, `16 Zehnerpotenzen, Faktor ${pw(16)}`, 'bisher nicht erreicht (Stand 2026)');
    // Marken mit Beschriftung über der Achse. Schmal: nur Namen, Atomkern eine Ebene höher.
    for (const m of MARKS) {
      const x = X(m.e);
      const color = c[m.key];
      const anchor = m === MARKS[3] ? 'end' : m === MARKS[0] ? 'start' : 'middle';
      const tx = anchor === 'end' ? x + 6 : anchor === 'start' ? x - 6 : x;
      const up = narrow && m === MARKS[1] ? 18 : 0;
      const yName = narrow ? yA - 16 - up : yA - 36;
      out += `<line class="k5-dash" x1="${x}" y1="${yA - 6}" x2="${x}" y2="${narrow ? yName + 4 : yA - 14}" />`;
      out += `<circle class="k5-dot" style="--c: ${color}" cx="${x}" cy="${yA}" r="7" />`;
      out += text(tx, yName, m.name, 'k5-strong', anchor, `style="fill: ${color}"`);
      if (!narrow) out += svgText(tx, yA - 20, m.value, '', anchor);
    }
    svg.innerHTML = out;
  });

  return {
    flat: true,
    element: plot.element,
    hud: display,
    setLook(next) {
      look = next;
      plot.redraw();
    },
    update() { plot.update(); },
    dispose() {},
  };
}
