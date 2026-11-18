import { h, isSymbolic } from '../ui.js';

// Flache Diagramme (SVG), zuerst für Kapitel 5, heute in den Kapiteln 5, 6, 8, 10 und 11.
// Farben kommen aus den CSS-Variablen des Looks (dieselben Werte wie LOOKS[look].colors).
// Pro Look eine eigene Strichart: Nebula leuchtende Schläuche, Sternenstaub Punktketten,
// Hologramm feine Linien mit Rahmenecken.

const CSS = `
.k5-plot { position: absolute; inset: 0; }
.k5-plot svg { position: absolute; left: 0; top: 0; overflow: visible; font-family: var(--mono); }
.k5-plot text { fill: var(--muted); font-size: 12px; paint-order: stroke; stroke: var(--bg); stroke-width: 4px; stroke-linejoin: round; }
.k5-plot .k5-title { fill: var(--text); font-family: var(--font); font-size: 13px; letter-spacing: 0.02em; }
.k5-plot .k5-strong { fill: var(--text); }
.k5-plot .k5-axis { stroke: var(--muted); stroke-width: 1; fill: none; }
.k5-plot .k5-grid { stroke: var(--line); stroke-width: 1; fill: none; }
.k5-plot .k5-dash { stroke: var(--muted); stroke-width: 1; stroke-dasharray: 3 4; fill: none; }
.k5-plot .k5-curve { fill: none; stroke: var(--c); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.k5-plot .k5-thin { fill: none; stroke: var(--c); stroke-width: 1.2; opacity: 0.55; }
.k5-plot .k5-fill { fill: var(--c); stroke: none; opacity: 0.16; }
.k5-plot .k5-bar { fill: var(--c); fill-opacity: 0.07; stroke: var(--c); stroke-opacity: 0.45; stroke-width: 1; }
.k5-plot .k5-dot { fill: var(--c); }
.k5-plot .k5-frame { display: none; stroke: var(--line); stroke-width: 1.5; fill: none; }

[data-look='nebula'] .k5-plot .k5-curve { stroke-width: 2.6; filter: drop-shadow(0 0 3px var(--c)) drop-shadow(0 0 9px var(--c)); }
[data-look='nebula'] .k5-plot .k5-fill { opacity: 0.22; }
[data-look='nebula'] .k5-plot .k5-dot { filter: drop-shadow(0 0 4px var(--c)); }

[data-look='stardust'] .k5-plot .k5-curve { stroke-width: 2.4; stroke-dasharray: 0 4.2; filter: drop-shadow(0 0 2px var(--c)); }
[data-look='stardust'] .k5-plot .k5-thin { stroke-dasharray: 0 3.5; stroke-width: 1.6; stroke-linecap: round; }
[data-look='stardust'] .k5-plot .k5-fill { opacity: 0.07; }
[data-look='stardust'] .k5-plot .k5-bar { stroke-dasharray: 1 3; stroke-opacity: 0.7; }

[data-look='hologram'] .k5-plot .k5-curve { stroke-width: 1.4; filter: drop-shadow(0 0 2px var(--c)); }
[data-look='hologram'] .k5-plot .k5-fill { opacity: 0.1; }
[data-look='hologram'] .k5-plot .k5-frame { display: inline; }
[data-look='hologram'] .k5-plot .k5-title { text-transform: uppercase; letter-spacing: 0.12em; font-size: 12px; }
`;

// Zeichenfläche für eine flache Szene. draw(rect) zeichnet alles neu; rect ist der freie Bereich
// in Pixeln ({ x0, y0, x1, y1, narrow }). Die Fläche zeichnet neu, wenn sich Grösse oder Lage der
// Messwert-Anzeige ändern. update() in jedem Bild aufrufen.
export function createPlot(ariaLabel) {
  const element = h(`<div class="k5-plot"><style>${CSS}</style><svg role="img"></svg></div>`);
  const svg = element.querySelector('svg');
  svg.setAttribute('aria-label', ariaLabel);
  let shown = '';
  let draw = () => {};

  // Freier Bereich: auf breiten Fenstern über der Messwert-Anzeige unten rechts, unter 900 px
  // links von ihr (sie steht dann oben rechts, Klasse k4-hud).
  function free() {
    const w = element.clientWidth;
    const hgt = element.clientHeight;
    const own = element.getBoundingClientRect();
    const rect = { x0: 4, y0: 4, x1: w - 4, y1: hgt - 4, narrow: window.innerWidth <= 900 };
    const hud = document.querySelector('.hud')?.getBoundingClientRect();
    if (hud && hud.width) {
      if (rect.narrow) rect.x1 = Math.min(rect.x1, hud.left - own.left - 12);
      else rect.y1 = Math.min(rect.y1, hud.top - own.top - 14);
    }
    return rect;
  }

  function update(force = false) {
    const r = free();
    if (r.x1 - r.x0 < 40 || r.y1 - r.y0 < 40) return;
    const key = [r.x0, r.y0, r.x1, r.y1].map(Math.round).join(',');
    if (key === shown && !force) return;
    shown = key;
    svg.setAttribute('width', element.clientWidth);
    svg.setAttribute('height', element.clientHeight);
    draw(r);
  }

  return {
    element,
    svg,
    onDraw(fn) { draw = fn; },
    update,
    redraw: () => update(true),
  };
}

// SVG-Pfad durch die Punkte (xs[i], ys[i]), in Pixeln.
export function path(xs, ys) {
  let d = '';
  for (let i = 0; i < xs.length; i++) d += `${i ? 'L' : 'M'}${xs[i].toFixed(1)} ${ys[i].toFixed(1)}`;
  return d;
}

// Fläche zwischen der Kurve und der Grundlinie y0.
export function area(xs, ys, y0) {
  return `${path(xs, ys)}L${xs.at(-1).toFixed(1)} ${y0.toFixed(1)}L${xs[0].toFixed(1)} ${y0.toFixed(1)}Z`;
}

// Rahmenecken (nur im Hologramm sichtbar, Klasse k5-frame).
export function corners(x0, y0, x1, y1, s = 10) {
  return `<path class="k5-frame" d="M${x0} ${y0 + s}V${y0}H${x0 + s}M${x1 - s} ${y0}H${x1}V${y0 + s}M${x1} ${y1 - s}V${y1}H${x1 - s}M${x0 + s} ${y1}H${x0}V${y1 - s}" />`;
}

// Text mit Klasse, Anker und optionalen Attributen; der Inhalt wird maskiert. Symbole und Zahlen
// mit Einheit behalten ihre Schreibung, auch wo der Look Grossbuchstaben setzt (keep-case).
export function text(x, y, content, cls = '', anchor = 'start', extra = '') {
  const safe = String(content).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  if (isSymbolic(String(content))) cls = `${cls} keep-case`.trim();
  return `<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" ${extra}>${safe}</text>`;
}
