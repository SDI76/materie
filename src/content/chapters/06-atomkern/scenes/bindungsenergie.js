import { hud } from '../../../../kit/index.js';
import { de } from '../../../../ui.js';
import { createPlot, text } from '../../05-quantenmechanik/scenes/lib/plot.js';
import { drawCurve, perNucleon, A_FORMULA, A_MAX, PEAK } from './lib/curve.js';

// Flache Szene: Bindungsenergie pro Nukleon über der Massenzahl (lib/curve.js), mit den Pfeilen
// «Fusion» und «Spaltung». Ein Zeiger folgt der Maus und zeigt Massenzahl und Wert.

export default function createScene() {
  const plot = createPlot('Bindungsenergie pro Nukleon über der Massenzahl');
  const { element, svg } = plot;
  let geo = null;
  let pointerA = 238;

  const display = hud([
    ['Massenzahl', ''],
    ['pro Nukleon', ''],
    ['Maximum der Kurve', `A = ${PEAK.A}, ${de(PEAK.B, 2)} MeV`, 'physik'],
    ['Z (stabilster Kern)', '', 'physik'],
  ], 'Linie: Tröpfchenformel, ab Massenzahl 12. Punkte: gemessen.');
  display.classList.add('k4-hud');

  function drawPointer() {
    const el = svg.querySelector('.k6-pointer');
    if (!geo || !el) return;
    const A = pointerA;
    const ok = A >= A_FORMULA;
    const B = ok ? perNucleon(A) : null;
    const x = geo.X(A);
    const y = ok ? geo.Y(B) : geo.yBot;
    const right = x > (geo.x0 + geo.x1) / 2;
    el.innerHTML = `
      <line class="k5-dash" style="stroke: var(--accent)" x1="${x}" y1="${geo.yTop}" x2="${x}" y2="${geo.yBot}" />
      ${ok ? `<circle class="k5-dot" style="--c: var(--accent)" cx="${x}" cy="${y}" r="5" />` : ''}
      ${text(x + (right ? -10 : 10), geo.yBot - 12, ok ? `A = ${A} · ${de(B, 2)} MeV` : `A = ${A} · Formel erst ab 12`, 'k5-strong', right ? 'end' : 'start')}`;
    display.set('Massenzahl', de(A, 0));
    display.set('pro Nukleon', ok ? `${de(B, 2)} MeV` : '–');
    display.set('Z (stabilster Kern)', ok ? de(A / (2 + 0.015 * A ** (2 / 3)), 1) : '–');
  }

  plot.onDraw((r) => {
    geo = drawCurve(r, { arrows: true });
    svg.innerHTML = `${geo.svg}<g class="k6-pointer"></g>`;
    drawPointer();
  });

  const move = (e) => {
    if (!geo) return;
    const box = svg.getBoundingClientRect();
    const A = Math.round(geo.A(e.clientX - box.left));
    if (A < 1 || A > A_MAX) return;
    pointerA = A;
    drawPointer();
  };
  element.addEventListener('pointermove', move);

  return {
    flat: true,
    element,
    hud: display,
    setLook() { plot.redraw(); },
    update() { plot.update(); },
    dispose() { element.removeEventListener('pointermove', move); },
  };
}
