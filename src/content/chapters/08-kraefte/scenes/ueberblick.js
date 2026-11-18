import { createPlot, corners, text } from '../../05-quantenmechanik/scenes/lib/plot.js';
import { FORCES, FEELERS, pow10 } from './lib/forces.js';

// Flache Szene: vier Karten nebeneinander, je mit der Stärke als Balken auf einer
// logarithmischen Achse (10⁻⁴⁰ bis 1, ein Strich pro Zehnerpotenz), Reichweite, Überträger und
// Ladung. Ein Klick auf eine Karte hebt darunter die Teilchen hervor, die diese Kraft spüren.
// Werte aus FAKTEN.md (lib/forces.js).

const LOG_MIN = -40;

const CSS = `
.k8-over .k8-card { cursor: pointer; outline: none; }
.k8-over .k8-frame { fill: var(--panel); stroke: var(--line); stroke-width: 1; }
.k8-over .k8-card:hover .k8-frame, .k8-over .k8-card:focus-visible .k8-frame { stroke: var(--muted); }
.k8-over .k8-card.on .k8-frame { stroke: var(--c); stroke-width: 1.5; }
.k8-over .k8-name { fill: var(--text); font-family: var(--font); font-size: 16px; }
.k8-over .k8-cap { fill: var(--muted); font-size: 12px; }
.k8-over .k8-val { fill: var(--text); font-size: 13.5px; }
.k8-over .k8-track { stroke: var(--line); stroke-width: 1; }
.k8-over .k8-tick { stroke: var(--muted); stroke-width: 1; opacity: 0.6; }
.k8-over .k8-bar { stroke: var(--c); stroke-width: 7; stroke-linecap: round; }
.k8-over .k8-chip rect { fill: none; stroke: var(--line); stroke-width: 1; }
.k8-over .k8-chip text { fill: var(--muted); font-size: 12px; }
.k8-over .k8-chip.on rect { fill: var(--c); fill-opacity: 0.16; stroke: var(--c); }
.k8-over .k8-chip.on text { fill: var(--text); }
[data-look='nebula'] .k8-over .k8-bar { filter: drop-shadow(0 0 3px var(--c)) drop-shadow(0 0 8px var(--c)); stroke-width: 6; }
[data-look='nebula'] .k8-over .k8-card.on .k8-frame { filter: drop-shadow(0 0 6px var(--c)); }
[data-look='stardust'] .k8-over .k8-bar { stroke-dasharray: 0 5; stroke-width: 4.5; filter: drop-shadow(0 0 2px var(--c)); }
[data-look='stardust'] .k8-over .k8-frame { fill: none; stroke-dasharray: 1 3; }
[data-look='stardust'] .k8-over .k8-chip rect { stroke-dasharray: 1 3; }
[data-look='hologram'] .k8-over .k8-bar { stroke-linecap: butt; stroke-width: 5; filter: drop-shadow(0 0 2px var(--c)); }
[data-look='hologram'] .k8-over .k8-name { text-transform: uppercase; letter-spacing: 0.08em; font-size: 13px; }
`;

export default function createScene() {
  const plot = createPlot('Die vier Kräfte: Stärke, Reichweite, Überträger');
  const { element, svg } = plot;
  element.classList.add('k8-over');
  element.insertAdjacentHTML('afterbegin', `<style>${CSS}</style>`);
  let current = 'em';
  let lookId = 'nebula';
  let rect = null;

  function draw(r) {
    rect = r;
    const gap = 14;
    const w = r.x1 - r.x0;
    const hgt = r.y1 - r.y0;
    const compact = hgt < 330;
    const cw = Math.min(250, (w - 3 * gap) / 4);
    const x0 = r.x0 + (w - (4 * cw + 3 * gap)) / 2;
    const ch = compact ? 118 : 240;
    // Teilchenliste: Chips, so viele pro Zeile, wie Platz haben
    const chipW = FEELERS.map((f) => f.name.length * 7.3 + 20);
    const rows = [];
    let line = [];
    let used = 0;
    const total = 4 * cw + 3 * gap;
    chipW.forEach((cwi, i) => {
      if (line.length && used + cwi > total) {
        rows.push(line);
        line = [];
        used = 0;
      }
      line.push(i);
      used += cwi + 8;
    });
    rows.push(line);
    const chipsH = 30 + rows.length * 30;
    const sep = compact ? 8 : 18;
    const block = ch + sep + chipsH;
    const y0 = r.y0 + Math.max(0, (hgt - block) / 2);

    const cards = FORCES.map((f, i) => {
      const x = x0 + i * (cw + gap);
      const bx0 = x + 14;
      const bx1 = x + cw - 14;
      const bx = (e) => bx0 + ((e - LOG_MIN) / -LOG_MIN) * (bx1 - bx0);
      const by = y0 + (compact ? 40 : 64);
      const ticks = [];
      for (let k = LOG_MIN; k <= 0; k++) {
        const len = k % 10 === 0 ? 7 : 3;
        ticks.push(`<line class="k8-tick" x1="${bx(k)}" y1="${by + 6}" x2="${bx(k)}" y2="${by + 6 + len}" />`);
      }
      const facts = compact
        ? `${text(x + 14, by + 30, `Stärke ${f.strength}`, 'k8-cap')}${text(x + 14, by + 50, f.range, 'k8-val')}${text(x + 14, by + 68, f.carrier, 'k8-val')}`
        : [['Reichweite', f.range], ['Überträger', f.carrier], ['wirkt auf', f.acts]]
          .map(([cap, val], j) => `${text(x + 14, by + 50 + j * 42, cap, 'k8-cap')}${text(x + 14, by + 68 + j * 42, val, 'k8-val')}`).join('');
      return `
        <g class="k8-card${f.id === current ? ' on' : ''}" data-id="${f.id}" style="--c: var(--${f.color})" tabindex="0" role="button" aria-label="${f.long}: Stärke ${f.strength}, Reichweite ${f.range}, Überträger ${f.carrier}">
          <rect class="k8-frame" x="${x}" y="${y0}" width="${cw}" height="${ch}" rx="${lookId === 'nebula' ? 14 : 0}" />
          ${corners(x, y0, x + cw, y0 + ch, 8)}
          ${text(x + 14, y0 + 26, f.name, 'k8-name')}
          ${compact ? '' : text(x + cw - 14, y0 + 26, f.strength, 'k8-val', 'end')}
          <line class="k8-track" x1="${bx0}" y1="${by}" x2="${bx1}" y2="${by}" />
          ${ticks.join('')}
          <line class="k8-bar" x1="${bx0}" y1="${by}" x2="${Math.max(bx(f.exp), bx0 + 2)}" y2="${by}" />
          ${compact ? '' : `${text(bx0, by + 28, pow10(LOG_MIN), 'k8-cap')}${text(bx1, by + 28, '1', 'k8-cap', 'end')}`}
          ${facts}
        </g>`;
    }).join('');

    const force = FORCES.find((f) => f.id === current);
    let cy = y0 + ch + sep;
    const head = text(x0, cy + 14, `Wer spürt ${force.long}?`, 'k8-val');
    cy += 26;
    const chips = rows.map((rowIdx) => {
      let x = x0;
      const out = rowIdx.map((i) => {
        const f = FEELERS[i];
        const on = f.feels.includes(current);
        const s = `<g class="k8-chip${on ? ' on' : ''}" style="--c: var(--${force.color})"><rect x="${x}" y="${cy}" width="${chipW[i]}" height="22" rx="${lookId === 'nebula' ? 11 : 0}" />${text(x + chipW[i] / 2, cy + 15.5, f.name, '', 'middle')}</g>`;
        x += chipW[i] + 8;
        return s;
      }).join('');
      cy += 30;
      return out;
    }).join('');

    svg.innerHTML = cards + head + chips;
    for (const g of svg.querySelectorAll('.k8-card')) {
      g.addEventListener('click', () => pick(g.dataset.id));
      g.addEventListener('keydown', (ev) => {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        ev.preventDefault();
        pick(g.dataset.id);
      });
    }
  }

  function pick(id) {
    current = id;
    if (rect) draw(rect);
    svg.querySelector(`.k8-card[data-id="${id}"]`)?.focus({ preventScroll: true });
  }

  plot.onDraw(draw);

  return {
    flat: true,
    element,
    setLook(look) {
      lookId = look.id;
      plot.redraw();
    },
    update() { plot.update(); },
    dispose() {},
  };
}
