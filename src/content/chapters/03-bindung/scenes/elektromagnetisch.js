import { h } from '../../../../ui.js';

// Flache Szene: Bindungsenergien auf einer logarithmischen Achse, von Van-der-Waals bis zum
// Atomkern. Ein Klick auf einen Eintrag zeigt ein Beispiel. Werte aus FAKTEN.md und Paket 07.

// Grosse Ansicht: feste Zeichenfläche 760 × 380, die mit der Breite skaliert. Bei wenig Höhe
// (schmales Fenster) zeichnet die Szene in Bildschirmpixeln, damit die Schrift lesbar bleibt, und
// lässt dafür Beschriftungen weg (compact).
const W = 760;
const H = 380;
const LOG_MIN = -3; // 1 meV
const LOG_MAX = 7; // 10 MeV
const MIN_WIDE = 300; // so viel Höhe braucht die grosse Ansicht
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const pow10 = (k) => (k === 0 ? '1' : `10${String(k).split('').map((c) => SUP[c]).join('')}`);
const KT = 0.025; // Wärmeenergie bei Zimmertemperatur

const ENTRIES = [
  {
    id: 'vdw', name: 'Van-der-Waals', from: 0.005, to: 0.05, value: '0,005 bis 0,05 eV', kind: 'chem',
    example: 'Zwei Argonatome binden sich mit 0,0104 eV. Das ist weniger als die Wärmeenergie bei Zimmertemperatur, darum ist Argon dort ein Gas.',
  },
  {
    id: 'hbr', name: 'Wasserstoffbrücke', from: 0.2, value: 'rund 0,2 eV', kind: 'chem',
    example: 'Zwei Wassermoleküle halten mit rund 0,2 eV zusammen, achtmal mehr als die mittlere Wärmeenergie bei Zimmertemperatur. Darum bleibt Wasser flüssig, bis es kocht.',
  },
  {
    id: 'cov', name: 'kovalent', from: 2, to: 10, value: '2 bis 10 eV', kind: 'chem',
    example: 'Die beiden Atome im Wasserstoffmolekül H₂ halten mit 4,52 eV zusammen. Sie teilen sich ein Elektronenpaar.',
  },
  {
    id: 'ion', name: 'ionisch', from: 5.1, value: '5,1 eV', kind: 'chem',
    example: 'Ein Natrium- und ein Chlorion im Abstand von 282 pm, wie im Kochsalz, ziehen sich mit 5,1 eV an.',
  },
  {
    id: 'core', name: 'Atomkern', from: 8.79e6, value: 'bis 8,79 MeV', kind: 'core',
    example: 'Im Kern bindet die starke Kraft jeden Kernbaustein mit bis zu 8,79 MeV, rund zwei Millionen Mal so viel wie die Bindung im H₂. Hier wirkt nicht mehr die elektrische Kraft allein.',
  },
];

export default function createScene() {
  const element = h(`
    <div class="k3-energies" style="position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;">
      <style>
        .k3-energies svg { flex: 0 1 auto; min-height: 0; width: 100%; max-width: 860px; overflow: visible; font-family: var(--mono); }
        .k3-energies svg.compact { flex: none; max-width: none; }
        .k3-energies .k3-grid { stroke: var(--line); stroke-width: 1; }
        .k3-energies .k3-axis { stroke: var(--muted); stroke-width: 1; }
        .k3-energies .k3-tick { fill: var(--muted); font-size: 11px; }
        .k3-energies .k3-name { fill: var(--text); font-size: 13px; font-family: var(--font, inherit); }
        .k3-energies .compact .k3-name { font-size: 12px; }
        .k3-energies .k3-value { fill: var(--muted); font-size: 11px; }
        .k3-energies .k3-hit { fill: transparent; }
        .k3-energies .k3-entry { cursor: pointer; outline: none; }
        .k3-energies .k3-entry .k3-bar, .k3-energies .k3-entry .k3-dot { fill: var(--k3-chem); opacity: 0.55; filter: drop-shadow(0 0 5px var(--k3-chem)); }
        .k3-energies .k3-entry.core .k3-dot { fill: var(--k3-core); filter: drop-shadow(0 0 6px var(--k3-core)); }
        .k3-energies .k3-entry:hover .k3-hit, .k3-energies .k3-entry:focus-visible .k3-hit { fill: var(--line); opacity: 0.35; }
        .k3-energies .k3-entry.on .k3-bar, .k3-energies .k3-entry.on .k3-dot { opacity: 1; }
        .k3-energies .k3-entry.on .k3-name, .k3-energies .k3-entry.on .k3-value { fill: var(--accent); }
        .k3-energies .k3-kt { stroke: var(--muted); stroke-width: 1.2; stroke-dasharray: 3 4; }
        .k3-energies .k3-kt-label { fill: var(--muted); font-size: 10.5px; }
        .k3-energies .compact .k3-kt-label { font-size: 11px; }
        .k3-energies .k3-band { fill: var(--k3-chem); opacity: 0.05; }
        .k3-energies .k3-example { flex: none; max-width: 620px; min-height: 3em; margin: 0 16px; color: var(--text); font-size: clamp(12px, 2vh, 15px); line-height: 1.45; text-align: center; }
        .k3-energies .k3-example b { color: var(--accent); font-weight: 600; }
      </style>
      <svg role="group" aria-label="Bindungsenergien auf einer logarithmischen Achse"></svg>
      <p class="k3-example" aria-live="polite"></p>
    </div>`);
  const svg = element.querySelector('svg');

  // Zeichnet das Diagramm in eine Fläche w × h. compact: Pixel, weniger Beschriftung.
  function draw(w, hgt, compact) {
    const plot = compact
      ? { x0: 132, x1: w - 20, y0: 22, y1: hgt - 20 }
      : { x0: 170, x1: 736, y0: 24, y1: 312 };
    const px = (e) => plot.x0 + ((Math.log10(e) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * (plot.x1 - plot.x0);
    const row = (plot.y1 - plot.y0) / ENTRIES.length;
    const rowY = (i) => plot.y0 + row * (i + 0.5);
    // Bei wenig Breite nur jede zweite Zehnerpotenz beschriften (Gitterlinien bleiben alle).
    const every = (plot.x1 - plot.x0) / (LOG_MAX - LOG_MIN) < 58 ? 2 : 1;
    const ticks = [];
    for (let k = LOG_MIN; k <= LOG_MAX; k++) {
      const x = px(10 ** k);
      ticks.push(`<line class="k3-grid" x1="${x}" y1="${plot.y0}" x2="${x}" y2="${plot.y1}" />`);
      if ((k - LOG_MIN) % every === 0) ticks.push(`<text class="k3-tick" x="${x}" y="${plot.y1 + 18}" text-anchor="middle">${pow10(k)} eV</text>`);
    }
    // Die Werte neben den Balken nur, wenn die Zeilen hoch genug sind; sonst stehen sie im Beispiel.
    const values = !compact || row >= 24;
    const bar = Math.min(14, row * 0.55);
    const rows = ENTRIES.map((e, i) => {
      const y = rowY(i);
      const x0 = px(e.from);
      const mark = e.to
        ? `<rect class="k3-bar" x="${x0}" y="${y - bar / 2}" width="${px(e.to) - x0}" height="${bar}" rx="${bar / 2}" />`
        : `<circle class="k3-dot" cx="${x0}" cy="${y}" r="${bar / 2}" />`;
      const value = values
        ? `<text class="k3-value" x="${e.to ? px(e.to) + 10 : x0 + 14}" y="${y + 4}" ${e.id === 'core' ? `text-anchor="end" dx="-28"` : ''}>${e.value}</text>`
        : '';
      return `
        <g class="k3-entry ${e.kind}" data-id="${e.id}" tabindex="0" role="button" aria-label="${e.name}: ${e.value}">
          <rect class="k3-hit" x="0" y="${y - row / 2}" width="${w}" height="${row}" />
          <text class="k3-name" x="${plot.x0 - 14}" y="${y + 4}" text-anchor="end">${e.name}</text>
          ${mark}
          ${value}
        </g>`;
    }).join('');
    const kt = px(KT);
    svg.classList.toggle('compact', compact);
    svg.setAttribute('viewBox', `0 0 ${w} ${hgt}`);
    svg.style.width = compact ? `${w}px` : '';
    svg.style.height = compact ? `${hgt}px` : '';
    svg.innerHTML = `
      <rect class="k3-band" x="${px(0.005)}" y="${plot.y0}" width="${px(10) - px(0.005)}" height="${plot.y1 - plot.y0}" />
      ${ticks.join('')}
      <line class="k3-axis" x1="${plot.x0}" y1="${plot.y1}" x2="${plot.x1}" y2="${plot.y1}" />
      <line class="k3-kt" x1="${kt}" y1="${plot.y0 - 10}" x2="${kt}" y2="${plot.y1}" />
      <text class="k3-kt-label" x="${kt + 6}" y="${plot.y0 - 2}">${compact ? 'Wärme bei Zimmertemperatur' : 'Wärme bei Zimmertemperatur, 0,025 eV'}</text>
      ${rows}
      ${compact ? '' : `<text class="k3-tick" x="${(plot.x0 + plot.x1) / 2}" y="${plot.y1 + 44}" text-anchor="middle">Bindungsenergie (logarithmisch: jeder Strich ein Faktor zehn)</text>`}`;
    for (const g of svg.querySelectorAll('.k3-entry')) {
      g.classList.toggle('on', g.dataset.id === current);
      g.addEventListener('click', () => pick(g.dataset.id));
      g.addEventListener('keydown', (ev) => {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        ev.preventDefault();
        pick(g.dataset.id);
      });
    }
  }

  const example = element.querySelector('.k3-example');
  let current = 'cov';
  function pick(id) {
    current = id;
    const e = ENTRIES.find((x) => x.id === id);
    for (const g of svg.querySelectorAll('.k3-entry')) g.classList.toggle('on', g.dataset.id === id);
    example.innerHTML = '';
    const b = document.createElement('b');
    b.textContent = `${e.name}. `;
    example.append(b, e.example);
  }
  pick(current);

  // Neu zeichnen, wenn sich die Grösse ändert: gross oder kompakt.
  let shown = '';
  function layout() {
    const avail = element.clientHeight - example.offsetHeight - 10;
    const compact = avail < MIN_WIDE;
    const key = compact ? `c${element.clientWidth}x${avail}` : 'wide';
    if (key === shown || element.clientWidth === 0) return;
    shown = key;
    if (compact) draw(element.clientWidth, Math.max(120, avail), true);
    else draw(W, H, false);
  }
  const observer = new ResizeObserver(layout);
  observer.observe(element);
  draw(W, H, false);

  return {
    flat: true,
    element,
    setLook(look) {
      element.style.setProperty('--k3-chem', look.colors.accent);
      element.style.setProperty('--k3-core', look.colors.nucleus);
    },
    update() {},
    dispose() { observer.disconnect(); },
  };
}
