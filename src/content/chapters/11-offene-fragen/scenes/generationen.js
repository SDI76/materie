import { hud } from '../../../../kit/index.js';
import { particles } from '../../../index.js';
import { createPlot, text, corners } from '../../05-quantenmechanik/scenes/lib/plot.js';
import { svgText } from './lib/axis.js';

// Flache Szene: die Massen der zwölf Materieteilchen als Balken auf einer logarithmischen Achse
// (0,1 eV bis 1000 GeV). Neutrinos: nur eine Obergrenze (kleiner als 1 eV), ihr Balken ist
// gedämpft, gestrichelt und endet mit «< 1 eV». Zwei Klammern über den Balken zeigen die Faktoren:
// Neutrino-Grenze zu Elektron (mehr als 500'000) und Elektron zu Top-Quark (rund 340'000).
// Massen aus particles.json (FAKTEN.md). Farben: lepton und quark aus look.colors.

const byId = Object.fromEntries(particles.map((p) => [p.id, p]));
const ROWS = ['nu-e', 'nu-mu', 'nu-tau', 'electron', 'muon', 'tau', 'up', 'down', 'strange', 'charm', 'bottom', 'top'].map((id) => byId[id]);
const LOG_MIN = -1; // 0,1 eV
const LOG_MAX = 12; // 1000 GeV
const TICKS = [[-1, '0,1 eV'], [0, '1 eV'], [3, '1 keV'], [6, '1 MeV'], [9, '1 GeV'], [12, '1000 GeV']];

const short = (p) => p.mass.text.replace('/c²', '').replace('kleiner als ', '< ');
const isLimit = (p) => p.mass.text.startsWith('kleiner');
// Symbol mit Tiefstellung: ν_μ
const sym = (s) => s.replace(/_(.)/, '<tspan dy="3" font-size="10">$1</tspan>');

export default function createScene() {
  const plot = createPlot('Massen der zwölf Materieteilchen als Balken auf einer logarithmischen Achse von 0,1 Elektronenvolt bis 1000 Gigaelektronenvolt');
  const { svg } = plot;
  let look = null;

  const display = hud([
    ['Neutrino zu Elektron', 'über 500\'000-mal'],
    ['Elektron zu Top-Quark', 'rund 340\'000-mal'],
    ['Top zu Neutrino', 'über 10¹¹-mal', 'physik'],
  ], 'Quarkmassen sind Richtwerte. Neutrinos: nur Obergrenze.');
  display.classList.add('k4-hud');

  // Ein Feld aus Balken: rows von oben nach unten, Achse darunter. Gibt Markup und die Lage der Balkenenden zurück.
  function panel(c, { xa, xb, y0, pitch, rows, names, ticks, axisTitle, narrow }) {
    const X = (e) => xa + ((e - LOG_MIN) / (LOG_MAX - LOG_MIN)) * (xb - xa);
    const yAxis = y0 + rows.length * pitch + 6;
    const barH = Math.max(7, Math.min(pitch * 0.55, 18));
    let out = '';
    for (const [e, label] of ticks) {
      out += `<line class="k5-grid" x1="${X(e)}" y1="${y0 - 4}" x2="${X(e)}" y2="${yAxis}" />`;
      out += text(X(e), yAxis + 18, label, '', e === LOG_MAX ? 'end' : e === LOG_MIN ? 'start' : 'middle');
    }
    out += `<line class="k5-axis" x1="${xa}" y1="${yAxis}" x2="${xb}" y2="${yAxis}" />`;
    if (axisTitle) out += text(xb, yAxis + 34, axisTitle, '', 'end');
    const ends = {};
    rows.forEach((p, i) => {
      const y = y0 + i * pitch + (pitch - barH) / 2;
      const color = c[p.class];
      const e = Math.log10(p.mass.ev);
      const x1 = X(e);
      ends[p.id] = { x: x1, y: y + barH / 2, top: y, bottom: y + barH };
      const limit = isLimit(p);
      const style = limit
        ? `fill: ${color}; fill-opacity: 0.12; stroke: ${color}; stroke-opacity: 0.8; stroke-dasharray: 3 3;`
        : look.id === 'nebula'
          ? `fill: ${color}; fill-opacity: 0.55; stroke: none; filter: drop-shadow(0 0 4px ${color});`
          : look.id === 'stardust'
            ? `fill: ${color}; fill-opacity: 0.25; stroke: ${color}; stroke-dasharray: 1 3; stroke-linecap: round;`
            : `fill: ${color}; fill-opacity: 0.22; stroke: ${color};`;
      out += `<rect x="${xa}" y="${y.toFixed(1)}" width="${(x1 - xa).toFixed(1)}" height="${barH.toFixed(1)}" style="${style}" />`;
      out += svgText(xa - 8, y + barH / 2 + 4, names ? `${sym(p.symbol)}  ${p.name}` : sym(p.symbol), '', 'end', `style="fill: ${color}"`);
      out += text(x1 + 6, y + barH / 2 + 4, short(p), 'k5-strong', 'start');
    });
    return { out, X, ends };
  }

  plot.onDraw((r) => {
    if (!look) return;
    const c = look.colors;
    const narrow = r.narrow;
    const W = r.x1 - r.x0;
    const H = r.y1 - r.y0;
    let out = corners(r.x0, r.y0, r.x1, r.y1);

    if (narrow) {
      // Schmaler Streifen: zwei Felder nebeneinander, links die Leptonen, rechts die Quarks. Die
      // Faktoren stehen dann nur in der Messwert-Anzeige.
      const rows = [ROWS.slice(0, 6), ROWS.slice(6)];
      const titles = ['Leptonen, Masse in eV/c²', 'Quarks, Masse in eV/c²'];
      const colW = (W - 16) / 2;
      const pitch = Math.max(14, Math.min(24, (H - 64) / 6));
      const y0 = r.y0 + Math.max(30, (H - 6 * pitch - 36) / 2 + 12);
      rows.forEach((rs, k) => {
        const x0 = r.x0 + 8 + k * (colW + 0);
        const xa = x0 + 30;
        const xb = x0 + colW - 62;
        const ticks = [[0, '1 eV'], [6, '1 MeV'], [12, '1 TeV']];
        const p = panel(c, { xa, xb, y0, pitch, rows: rs, names: false, ticks, narrow });
        out += text(x0 + 4, y0 - 12, titles[k], 'k5-strong', 'start');
        out += p.out;
      });
      svg.innerHTML = out;
      return;
    }

    const labelW = 168;
    const xa = r.x0 + 12 + labelW;
    const xb = r.x1 - 80;
    const topPad = 74; // Platz für die Klammern
    const botPad = 38; // Platz für die Achse
    const pitch = Math.max(15, Math.min(34, (H - topPad - botPad) / ROWS.length));
    const y0 = r.y0 + Math.max(topPad, (H - ROWS.length * pitch - botPad) / 2 + 8);
    const ticks = [[-1, '0,1 eV'], [0, '1 eV'], [3, '1 keV'], [6, '1 MeV'], [9, '1 GeV'], [12, '1000 GeV']];
    const p = panel(c, { xa, xb, y0, pitch, rows: ROWS, names: true, ticks, axisTitle: 'Masse in eV/c², logarithmisch', narrow });
    out += p.out;

    // Klammern über den Balken: Neutrino-Grenze bis Elektron, Elektron bis Top
    const e = p.ends;
    const xe = e.electron.x;
    const xt = e.top.x;
    const xn = p.X(0);
    const yB = y0 - 30;
    const bracket = (a, b, color, label) => `
      <path class="k5-curve" style="--c: ${color}" d="M${a} ${yB + 8}V${yB}H${b}V${yB + 8}" />
      ${text((a + b) / 2, yB - 8, label, 'k5-strong', 'middle')}`;
    out += bracket(xn, xe, c.lepton, 'über 500\'000-mal schwerer');
    out += bracket(xe, xt, c.quark, 'rund 340\'000-mal schwerer');
    // Hilfslinien von den Balkenenden zur Klammer
    out += `<line class="k5-dash" x1="${xe}" y1="${yB + 8}" x2="${xe}" y2="${e.electron.top}" />`;
    out += `<line class="k5-dash" x1="${xt}" y1="${yB + 8}" x2="${xt}" y2="${e.top.top}" />`;
    out += `<line class="k5-dash" x1="${xn}" y1="${yB + 8}" x2="${xn}" y2="${e['nu-tau'].bottom}" />`;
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
