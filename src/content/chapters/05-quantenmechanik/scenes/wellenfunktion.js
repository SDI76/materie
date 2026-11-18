import { slider, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { createPlot, path, area, corners, text } from '../../../../kit/plot.js';

// Flache Szene: Teilchen im Kasten mit unendlich hohen Wänden. Oben die Welle ψn(x) = sin(nπx/L),
// unten ihr Quadrat, die Wahrscheinlichkeitsdichte. «Messen» zieht einen Ort nach |ψ|² (echter
// Zufall, Verwerfungsmethode); die gezählten Orte wachsen als Säulen auf derselben Skala heran.

const SAMPLES = 240; // Punkte pro Kurve
const BINS = 36;
const RATE = 40; // Messungen pro Sekunde bei Dauermessung
const MAX_DOTS = 400; // so viele Messpunkte bleiben einzeln im Streifen sichtbar
const psi = (n, u) => Math.sin(n * Math.PI * u); // u = x/L von 0 bis 1
const density = (n, u) => 2 * psi(n, u) ** 2; // normiert: Integral über u gleich 1

function measure(n) {
  for (;;) {
    const u = Math.random();
    if (Math.random() * 2 < density(n, u)) return u;
  }
}

export default function createScene() {
  const state = { n: 2, counts: new Array(BINS).fill(0), total: 0, dots: [], running: false };
  const plot = createPlot('Teilchen im Kasten: Welle, Wahrscheinlichkeit und Messungen');
  const { element, svg } = plot;

  // Bewegliche Teile, die nicht bei jedem Bild neu entstehen.
  let barsEl = null;
  let dotsEl = null;
  let geo = null;

  plot.onDraw((r) => {
    const narrow = r.narrow;
    const left = r.x0 + (narrow ? 8 : 36);
    const right = r.x1 - (narrow ? 8 : 24);
    const width = Math.min(right - left, 760);
    const x0 = left + (right - left - width) / 2;
    const x1 = x0 + width;
    const X = (u) => x0 + u * (x1 - x0);
    const gap = narrow ? 18 : 34;
    const strip = narrow ? 14 : 28; // Streifen für die Messpunkte
    const titleH = narrow ? 0 : 22;
    const avail = r.y1 - r.y0 - 2 * titleH - gap - strip - (narrow ? 6 : 22);
    const top = { y0: r.y0 + titleH + 6, h: avail * 0.42 };
    const bottom = { y0: top.y0 + top.h + gap + titleH, h: avail * 0.58 };
    const mid = top.y0 + top.h / 2;
    const base = bottom.y0 + bottom.h;
    const stripY = base + 8;
    const D = (d) => base - (d / 2.15) * bottom.h; // Dichte bis 2 (Maximum von 2 sin²)
    geo = { X, D, base, stripY, strip, x0, x1 };

    const us = Array.from({ length: SAMPLES + 1 }, (_, i) => i / SAMPLES);
    const xs = us.map(X);
    const n = state.n;
    const waveY = us.map((u) => mid - psi(n, u) * top.h * 0.46);
    const densY = us.map((u) => D(density(n, u)));
    // Knoten im Inneren
    const nodes = [];
    for (let k = 1; k < n; k++) nodes.push(X(k / n));

    const wall = (y0, y1) => `
      <line class="k5-axis" x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" style="stroke-width: 3; stroke: var(--text)" />
      <line class="k5-axis" x1="${x1}" y1="${y0}" x2="${x1}" y2="${y1}" style="stroke-width: 3; stroke: var(--text)" />`;

    svg.innerHTML = `
      ${narrow ? '' : text(x0, top.y0 - 10, 'Welle', 'k5-title')}
      ${narrow ? text(x0 + 8, top.y0 + 12, 'Welle', 'k5-title') : ''}
      ${corners(x0 - 12, top.y0 - 4, x1 + 12, top.y0 + top.h + 4)}
      <line class="k5-grid" x1="${x0}" y1="${mid}" x2="${x1}" y2="${mid}" />
      ${nodes.map((x) => `<line class="k5-dash" x1="${x}" y1="${top.y0}" x2="${x}" y2="${base}" />`).join('')}
      <clipPath id="k5-wf-up"><rect x="${x0 - 20}" y="${top.y0 - 20}" width="${x1 - x0 + 40}" height="${mid - top.y0 + 20}" /></clipPath>
      <clipPath id="k5-wf-down"><rect x="${x0 - 20}" y="${mid}" width="${x1 - x0 + 40}" height="${top.h}" /></clipPath>
      <g clip-path="url(#k5-wf-up)" style="--c: var(--pos)">
        <path class="k5-fill" d="${area(xs, waveY, mid)}" /><path class="k5-curve" d="${path(xs, waveY)}" />
      </g>
      <g clip-path="url(#k5-wf-down)" style="--c: var(--neg)">
        <path class="k5-fill" d="${area(xs, waveY, mid)}" /><path class="k5-curve" d="${path(xs, waveY)}" />
      </g>
      ${wall(top.y0, top.y0 + top.h)}

      ${narrow ? '' : text(x0, bottom.y0 - 10, 'Wahrscheinlichkeit, darunter die Messungen', 'k5-title')}
      ${narrow ? text(x0 + 8, bottom.y0 + 12, 'Wahrscheinlichkeit', 'k5-title') : ''}
      ${corners(x0 - 12, bottom.y0 - 4, x1 + 12, stripY + strip + 4)}
      <g class="k5-bars" style="--c: var(--text)"></g>
      <path class="k5-fill" style="--c: var(--pos)" d="${area(xs, densY, base)}" />
      <path class="k5-curve" style="--c: var(--pos)" d="${path(xs, densY)}" />
      <line class="k5-axis" x1="${x0}" y1="${base}" x2="${x1}" y2="${base}" />
      ${wall(bottom.y0, stripY + strip)}
      <g class="k5-dots" style="--c: var(--text)"></g>
      ${narrow ? '' : text(x0, stripY + strip + 18, 'Wand', '', 'middle')}
      ${narrow ? '' : text(x1, stripY + strip + 18, 'Wand', '', 'middle')}
      ${nodes.length && !narrow ? text(nodes[0], stripY + strip + 18, 'Knoten', '', 'middle') : ''}`;
    barsEl = svg.querySelector('.k5-bars');
    dotsEl = svg.querySelector('.k5-dots');
    drawBars();
    drawDots(true);
  });

  function drawBars() {
    if (!geo || !barsEl) return;
    const { X, D, base } = geo;
    let html = '';
    if (state.total) {
      state.counts.forEach((c, i) => {
        if (!c) return;
        // Säulenhöhe als Dichte: Anteil pro Breite, auf derselben Skala wie |ψ|².
        const d = (c / state.total) * BINS;
        const y = Math.max(D(d), D(2.15));
        html += `<rect class="k5-bar" x="${(X(i / BINS) + 1).toFixed(1)}" y="${y.toFixed(1)}" width="${(X(1 / BINS) - X(0) - 2).toFixed(1)}" height="${(base - y).toFixed(1)}" />`;
      });
    }
    barsEl.innerHTML = html;
  }

  // Messpunkte im Streifen unter der Achse; der neueste ist grösser und blasst ab.
  function drawDots(all) {
    if (!geo || !dotsEl) return;
    const { X, stripY, strip } = geo;
    if (all) {
      dotsEl.innerHTML = '';
      for (const d of state.dots) d.el = null;
    }
    for (const d of state.dots) {
      if (d.el) continue;
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('class', 'k5-dot');
      c.setAttribute('cx', X(d.u).toFixed(1));
      c.setAttribute('cy', (stripY + 3 + d.v * (strip - 6)).toFixed(1));
      c.setAttribute('r', '2');
      dotsEl.append(c);
      d.el = c;
    }
  }

  function add(count) {
    for (let k = 0; k < count; k++) {
      const u = measure(state.n);
      state.counts[Math.min(BINS - 1, Math.floor(u * BINS))]++;
      state.total++;
      state.dots.push({ u, v: Math.random(), age: 0, el: null });
    }
    while (state.dots.length > MAX_DOTS) state.dots.shift().el?.remove();
    drawDots(false);
    drawBars();
    refresh();
  }

  function reset() {
    state.counts.fill(0);
    state.total = 0;
    for (const d of state.dots) d.el?.remove();
    state.dots = [];
    drawBars();
    refresh();
  }

  // --- Bedienelemente und Anzeige ---
  const ui = h('<div class="scene-ui kit-ui"><div class="kit-row"></div></div>');
  ui.prepend(slider({
    label: 'Zustand n', min: 1, max: 6, step: 1, value: state.n,
    onInput: (n) => {
      state.n = n;
      reset();
      plot.redraw();
    },
  }));
  const run = button({ label: 'Dauermessung', toggle: true, onClick: (on) => { state.running = on; } });
  ui.querySelector('.kit-row').append(
    button({ label: 'Messen', onClick: () => add(1) }),
    run,
    button({ label: 'Zurücksetzen', onClick: () => { reset(); } }),
  );

  const display = hud([
    ['Zustand', ''],
    ['Knoten', ''],
    ['Energie', ''],
    ['Messungen', ''],
  ], 'Säulen: gezählte Orte. Kurve: vorhergesagte Verteilung. Farbe der Welle: Vorzeichen.');
  display.classList.add('k4-hud');
  function refresh() {
    const n = state.n;
    display.set('Zustand', `n = ${n}`);
    display.set('Knoten', n === 1 ? 'keine' : `${n - 1} im Innern`);
    display.set('Energie', n === 1 ? 'E₁, die kleinste' : `${n * n} × E₁`);
    display.set('Messungen', de(state.total, 0));
  }
  refresh();

  let pending = 0;
  return {
    flat: true,
    element,
    ui,
    hud: display,
    setLook() { plot.redraw(); },
    update(t, dt) {
      plot.update();
      dt = Math.min(dt, 0.1);
      if (state.running) {
        pending += dt * RATE;
        const k = Math.floor(pending);
        if (k) {
          pending -= k;
          add(k);
        }
      }
      // Ein neuer Punkt leuchtet kurz gross auf und schrumpft dann auf die normale Grösse.
      for (let i = state.dots.length - 1; i >= 0; i--) {
        const d = state.dots[i];
        if (d.age >= 1) break;
        d.age = Math.min(1, d.age + dt * 1.5);
        d.el?.setAttribute('r', (2 + 5 * (1 - d.age)).toFixed(2));
      }
    },
    dispose() {},
  };
}
