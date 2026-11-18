import { button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { createPlot, path, corners, text } from '../../05-quantenmechanik/scenes/lib/plot.js';
import { M_LO, M_HI, BIN, NBINS, WINDOW, addBatch, analyse, lowEdge } from './lib/stats.js';

// Flache Szene: Histogramm der Masse von Photonenpaaren, nachgestellt (lib/stats.js). «Daten
// sammeln» verdoppelt die Datenmenge, gezogen mit echtem Zufall (Poisson pro Bin). Der Untergrund
// wird aus den Seitenbereichen geschätzt (gestrichelte Kurve), der Überschuss im Fenster um
// 125 GeV in Standardabweichungen gerechnet. Darunter: Daten minus geschätzter Untergrund, mit der
// typischen Schwankung ±√B als Band. In der Messwert-Anzeige ein Balken mit der Marke bei fünf.

const MAX_CLICKS = 14;
const Z_MAX = 8; // Ende der Skala in der Anzeige

const CSS = `
.k10-sig .k10-bar { fill: var(--pos); fill-opacity: 0.22; stroke: var(--pos); stroke-width: 1.2; }
.k10-sig .k10-win { fill: var(--accent); fill-opacity: 0.07; }
.k10-sig .k10-fit { fill: none; stroke: var(--text); stroke-width: 1.6; stroke-dasharray: 6 5; }
.k10-sig .k10-band { fill: var(--neutral); fill-opacity: 0.18; }
.k10-sig .k10-res { fill: var(--pos); }
[data-look='nebula'] .k10-sig .k10-bar { filter: drop-shadow(0 0 4px var(--pos)); fill-opacity: 0.3; }
[data-look='stardust'] .k10-sig .k10-bar { stroke-dasharray: 1 3; fill-opacity: 0.1; }
[data-look='stardust'] .k10-sig .k10-fit { stroke-dasharray: 0 5; stroke-linecap: round; stroke-width: 2.4; }
[data-look='hologram'] .k10-sig .k10-bar { fill-opacity: 0.12; stroke-width: 1; }
.k10-gauge { margin-top: 8px !important; }
.k10-gauge svg { display: block; width: 260px; height: 46px; margin-left: auto; overflow: visible; }
.k10-gauge .k10-track { fill: none; stroke: var(--line); }
.k10-gauge .k10-fill { fill: var(--accent); }
.k10-gauge .k10-five { stroke: var(--text); stroke-width: 2; }
.k10-gauge text { fill: var(--muted); font-family: var(--mono); font-size: 10.5px; }
.k10-gauge .k10-five-text { fill: var(--text); }
`;

export default function createScene() {
  const state = { counts: new Array(NBINS).fill(0), clicks: 0, result: null };
  const plot = createPlot('Masse von Photonenpaaren, nachgestellte Daten');
  const { element, svg } = plot;
  element.classList.add('k10-sig');
  element.insertAdjacentHTML('afterbegin', `<style>${CSS}</style>`);

  plot.onDraw((r) => {
    const narrow = r.narrow;
    const x0 = r.x0 + (narrow ? 50 : 76);
    const x1 = r.x1 - (narrow ? 8 : 24);
    const top = r.y0 + (narrow ? 10 : 40);
    const total = r.y1 - 30 - top;
    const mainH = total * 0.66;
    const resTop = top + mainH + (narrow ? 22 : 30);
    const resH = r.y1 - 30 - resTop;
    const X = (m) => x0 + ((m - M_LO) / (M_HI - M_LO)) * (x1 - x0);
    const c = state.counts;
    const res = state.result;
    const maxCount = Math.max(5, ...c, ...(res?.ok ? res.expected : [0]));
    // Schritt der Achse: 1, 2 oder 5 mal eine Zehnerpotenz, höchstens ein Strich pro 30 px
    const most = Math.max(2, Math.floor(mainH / 30));
    const raw = (maxCount * 1.15) / most;
    const pow = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 5, 10].map((f) => f * pow).find((v) => v >= raw);
    const yMax = Math.ceil((maxCount * 1.15) / step) * step;
    const Y = (v) => top + mainH - (v / yMax) * mainH;
    let s = '';
    if (!narrow) s += text(x0, r.y0 + 16, 'Masse von Photonenpaaren (nachgestellt)', 'k5-title');
    s += corners(x0 - 6, top - 6, x1 + 6, top + mainH + 6);
    // Fenster
    s += `<rect class="k10-win" x="${X(WINDOW[0])}" y="${top}" width="${X(WINDOW[1]) - X(WINDOW[0])}" height="${mainH}" />`;
    // Gitter und Achse
    const ticks = [];
    for (let v = 0; v <= yMax + 1e-9; v += step) ticks.push(v);
    for (const v of ticks) {
      s += `<line class="k5-grid" x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" />`;
      s += text(x0 - 8, Y(v) + 4, de(v, 0), '', 'end');
    }
    s += `<line class="k5-axis" x1="${x0}" y1="${top + mainH}" x2="${x1}" y2="${top + mainH}" />`;
    // Balken
    for (let i = 0; i < NBINS; i++) {
      if (!c[i]) continue;
      const a = X(lowEdge(i));
      const b = X(lowEdge(i) + BIN);
      s += `<rect class="k10-bar" x="${(a + 0.5).toFixed(1)}" y="${Y(c[i]).toFixed(1)}" width="${(b - a - 1).toFixed(1)}" height="${(top + mainH - Y(c[i])).toFixed(1)}" />`;
    }
    // Geschätzter Untergrund
    if (res?.ok) {
      const xs = [];
      const ys = [];
      for (let i = 0; i < NBINS; i++) {
        xs.push(X(lowEdge(i) + BIN / 2));
        ys.push(Y(res.expected[i]));
      }
      s += `<path class="k10-fit" d="${path(xs, ys)}" />`;
    }
    if (!state.clicks) s += text((x0 + x1) / 2, top + mainH / 2, 'Noch keine Daten: Drücke «Daten sammeln».', 'k5-strong', 'middle');
    // Untere Tafel: Daten minus Untergrund
    if (resH > 30) {
      const resMax = res?.ok ? Math.max(3, ...c.map((v, i) => Math.abs(v - res.expected[i]) + Math.sqrt(res.expected[i]))) * 1.1 : 10;
      const YR = (v) => resTop + resH / 2 - (v / resMax) * (resH / 2);
      s += `<line class="k5-axis" x1="${x0}" y1="${YR(0)}" x2="${x1}" y2="${YR(0)}" />`;
      s += text(x0 - 8, YR(0) + 4, '0', '', 'end');
      if (!narrow) s += text(x0, resTop - 8, 'Daten minus Untergrund, Band: typische Schwankung', '', 'start');
      if (res?.ok) {
        const band = [];
        for (let i = 0; i < NBINS; i++) {
          const a = X(lowEdge(i));
          const b = X(lowEdge(i) + BIN);
          const e = Math.sqrt(res.expected[i]);
          band.push(`<rect class="k10-band" x="${a.toFixed(1)}" y="${YR(e).toFixed(1)}" width="${(b - a).toFixed(1)}" height="${(YR(-e) - YR(e)).toFixed(1)}" />`);
          const d = c[i] - res.expected[i];
          const y0 = Math.min(YR(0), YR(d));
          band.push(`<rect class="k10-res" x="${(a + (b - a) * 0.3).toFixed(1)}" y="${y0.toFixed(1)}" width="${((b - a) * 0.4).toFixed(1)}" height="${Math.max(1, Math.abs(YR(d) - YR(0))).toFixed(1)}" />`);
        }
        s += band.join('');
      }
    }
    for (let m = M_LO; m <= M_HI; m += 10) s += text(X(m), r.y1 - 10, m === M_HI ? `${m} GeV` : String(m), '', 'middle');
    svg.innerHTML = s;
  });

  // --- Bedienelemente und Anzeige ---
  const ui = h('<div class="scene-ui kit-ui"><div class="kit-row"></div></div>');
  const collect = button({
    label: 'Daten sammeln',
    onClick: () => {
      if (state.clicks >= MAX_CLICKS) return;
      state.clicks++;
      addBatch(state.counts, state.clicks);
      refresh();
    },
  });
  const reset = button({
    label: 'Neu beginnen',
    onClick: () => {
      state.counts = new Array(NBINS).fill(0);
      state.clicks = 0;
      refresh();
    },
  });
  ui.querySelector('.kit-row').append(collect, reset);

  const display = hud([
    ['Ereignisse', '0'],
    ['im Fenster', '–'],
    ['erwarteter Untergrund', '–'],
    ['Überschuss', '–'],
  ], 'Nachgestellte Daten. Fenster 122 bis 128 GeV, Untergrund aus den Seitenbereichen geschätzt.');
  display.classList.add('k4-hud');
  const gauge = h(`
    <div class="wide k10-gauge">
      <svg viewBox="0 0 260 46" role="img" aria-label="Überschuss in Standardabweichungen, Marke bei fünf">
        <rect class="k10-track" x="0.5" y="6.5" width="259" height="12" />
        <rect class="k10-fill" x="1" y="7" width="0" height="11" />
        <line class="k10-five" x1="${(5 / Z_MAX) * 260}" y1="1" x2="${(5 / Z_MAX) * 260}" y2="24" />
        <text x="0" y="38">0</text>
        <text x="${(2 / Z_MAX) * 260}" y="38" text-anchor="middle">2</text>
        <text class="k10-five-text" x="${(5 / Z_MAX) * 260}" y="38" text-anchor="middle">5: Entdeckung</text>
        <text x="260" y="38" text-anchor="end">${Z_MAX}</text>
      </svg>
    </div>`);
  display.append(gauge);
  const fill = gauge.querySelector('.k10-fill');

  function refresh() {
    const res = state.clicks ? analyse(state.counts) : null;
    state.result = res;
    const total = state.counts.reduce((a, b) => a + b, 0);
    display.set('Ereignisse', de(total, 0));
    display.set('im Fenster', res?.ok ? de(res.N, 0) : '–');
    display.set('erwarteter Untergrund', res?.ok ? `${de(res.B, 0)} ± ${de(Math.sqrt(res.B), 0)}` : '–');
    display.set('Überschuss', res?.ok ? `${de(res.Z, 1)} Standardabweichungen` : '–');
    const z = res?.ok ? Math.max(0, Math.min(Z_MAX, res.Z)) : 0;
    fill.setAttribute('width', ((z / Z_MAX) * 258).toFixed(1));
    collect.hidden = state.clicks >= MAX_CLICKS;
    plot.redraw();
  }
  refresh();

  return {
    flat: true,
    element,
    ui,
    hud: display,
    setLook() { plot.redraw(); },
    update() { plot.update(); },
    dispose() {},
  };
}
