import { hud } from '../../../../kit/index.js';
import { createPlot, text, corners } from '../../05-quantenmechanik/scenes/lib/plot.js';

// Flache Szene: 100 Felder in einem Quadrat, ein Feld ist ein Prozent. Gewöhnliche Materie 5,
// dunkle Materie 27, dunkle Energie 68 Felder (Anteile aus FAKTEN.md, Stand 2026). Zusammen 100.
// Farben: accent, neutral und boson aus look.colors; die drei Anteile haben sonst keine Bedeutung.

const SHARES = [
  { n: 5, key: 'accent', name: 'gewöhnliche Materie', note: 'was das Standardmodell beschreibt' },
  { n: 27, key: 'neutral', name: 'dunkle Materie', note: 'Natur unbekannt' },
  { n: 68, key: 'boson', name: 'dunkle Energie', note: 'Natur unbekannt' },
];
const TOTAL = SHARES.reduce((a, s) => a + s.n, 0); // 100

export default function createScene() {
  const plot = createPlot('Anteile am Universum: 5 Prozent gewöhnliche Materie, 27 Prozent dunkle Materie, 68 Prozent dunkle Energie');
  const { svg } = plot;
  let look = null;

  const display = hud([
    ['Summe', '5 + 27 + 68 = 100 %'],
    ['Ein Feld', '1 %'],
  ], 'Gerundete Anteile, Stand 2026.');
  display.classList.add('k4-hud');

  plot.onDraw((r) => {
    if (!look) return;
    const c = look.colors;
    const W = r.x1 - r.x0;
    const H = r.y1 - r.y0;
    const legendW = r.narrow ? 190 : 250;
    const gap = 28;
    const s = Math.max(12, Math.min(40, (H - 56) / 10, (W - gap - legendW - 16) / 10));
    const grid = 10 * s;
    const total = grid + gap + legendW;
    const gx = r.x0 + Math.max(8, (W - total) / 2);
    const gy = r.y0 + Math.max(36, (H - grid) / 2 + 8);
    const pad = Math.max(1.5, s * 0.07);

    let out = corners(r.x0, r.y0, r.x1, r.y1);
    out += text(r.x0 + 12, r.y0 + 22, 'Inhalt des Universums, Stand 2026', 'k5-title');

    // Felder: zeilenweise, erst gewöhnliche Materie, dann dunkle Materie, dann dunkle Energie.
    let i = 0;
    for (const sh of SHARES) {
      const color = c[sh.key];
      let style = `fill: ${color}; fill-opacity: 0.5; stroke: ${color}; stroke-opacity: 0.8;`;
      let extra = '';
      if (look.id === 'nebula') {
        style = `fill: ${color}; fill-opacity: ${sh.n < 10 ? 0.9 : 0.4}; stroke: none; filter: drop-shadow(0 0 ${sh.n < 10 ? 6 : 3}px ${color});`;
        extra = `rx="${s * 0.22}"`;
      } else if (look.id === 'stardust') {
        style = `fill: ${color}; fill-opacity: ${sh.n < 10 ? 0.7 : 0.14}; stroke: ${color}; stroke-opacity: 0.9; stroke-dasharray: 1 3; stroke-linecap: round;`;
        extra = `rx="2"`;
      } else {
        style = `fill: ${color}; fill-opacity: ${sh.n < 10 ? 0.65 : 0.12}; stroke: ${color}; stroke-opacity: 0.85;`;
      }
      for (let k = 0; k < sh.n; k++, i++) {
        const x = gx + (i % 10) * s + pad;
        const y = gy + Math.floor(i / 10) * s + pad;
        out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(s - 2 * pad).toFixed(1)}" height="${(s - 2 * pad).toFixed(1)}" ${extra} style="${style}" />`;
      }
    }

    // Legende rechts vom Quadrat
    const lx = gx + grid + gap;
    const rowH = Math.max(52, Math.min(78, grid / 3.6));
    const ly = gy + Math.max(0, (grid - rowH * 3) / 2);
    SHARES.forEach((sh, k) => {
      const y = ly + k * rowH;
      const color = c[sh.key];
      out += `<rect x="${lx}" y="${y}" width="14" height="14" style="fill: ${color}; fill-opacity: 0.8" />`;
      out += text(lx + 24, y + 13, `${sh.n} %`, 'k5-strong', 'start', `style="font-size: 20px; fill: ${color}"`);
      out += text(lx + 24, y + 34, sh.name, 'k5-strong', 'start');
      if (!r.narrow) out += text(lx + 24, y + 52, sh.note, '', 'start');
    });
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
