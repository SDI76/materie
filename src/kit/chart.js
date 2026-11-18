import { h } from '../ui.js';

// Kleines Diagramm in der Messwert-Anzeige (Klasse wide, wie die Diagramme in Kapitel 4 und 5),
// mit Beschriftungen in der Grösse der Messwerte (12 px). Farben über CSS-Variablen des Looks.
// Pro Look eine eigene Strichart wie in plot.js.

const CSS = `
.k6-chart { margin-top: 10px !important; }
.k6-chart svg { display: block; margin-left: auto; overflow: visible; font-family: var(--mono); }
.k6-chart text { fill: var(--muted); font-size: 12px; }
.k6-chart .k6-strong { fill: var(--text); }
.k6-chart .k6-axis { stroke: var(--muted); stroke-width: 1; fill: none; }
.k6-chart .k6-grid { stroke: var(--line); stroke-width: 1; fill: none; }
.k6-chart .k6-dash { stroke: var(--c); stroke-width: 1.2; stroke-dasharray: 3 3; fill: none; }
.k6-chart .k6-curve { fill: none; stroke: var(--c); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.k6-chart .k6-dot { fill: var(--c); }
[data-look='nebula'] .k6-chart .k6-curve { filter: drop-shadow(0 0 3px var(--c)); }
[data-look='stardust'] .k6-chart .k6-curve { stroke-dasharray: 0 3.6; stroke-width: 2.6; filter: drop-shadow(0 0 2px var(--c)); }
[data-look='hologram'] .k6-chart .k6-curve { stroke-width: 1.4; }
/* Unter 900 px steht die Anzeige oben rechts über der Szene (k4-hud) und darf nicht in das Textpanel
   reichen: Diagramm kleiner, Hinweiszeile weg (sie wiederholt den Modell-Hinweis). */
@media (max-width: 900px) {
  .k6-chart svg { width: 240px; height: auto; }
  .k6-chart text { font-size: 15px; } /* 15 · 240/300 = 12 px, so gross wie die Messwerte */
  .k4-hud:has(.k6-chart) > .wide:not(.k6-chart) { display: none; }
}
`;

export function chart(width, height, ariaLabel) {
  const el = h(`<div class="wide k6-chart"><style>${CSS}</style><svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img"></svg></div>`);
  el.querySelector('svg').setAttribute('aria-label', ariaLabel);
  el.svg = el.querySelector('svg');
  return el;
}
