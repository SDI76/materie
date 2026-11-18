import { slider, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { HBAR } from '../../../../physics/constants.js';
import { createPlot, path, area, corners, text } from '../../../../kit/plot.js';

// Flache Szene: ein Wellenpaket eines Elektrons mit glockenförmiger Hülle. Oben die Welle selbst
// (Realteil und Hülle), unten links die Verteilung des Orts |ψ(x)|², rechts die des Impulses
// |φ(p)|². Beide Breiten und ihr Produkt rechnet die Szene numerisch aus der Welle aus (Fourier-
// Summe), nicht aus der Formel. Mittlere Wellenlänge 0,123 nm: Elektron mit 100 eV (FAKTEN.md).

const LAMBDA0 = 0.123; // nm
const K0 = (2 * Math.PI) / LAMBDA0; // mittlere Wellenzahl in 1/nm, Impuls p = ħk
const N = 1024; // Gitter im Ort
const XMAX = 3.2; // nm, Rechenbereich ±XMAX
const XVIEW = 1.6; // nm, gezeigter Bereich
const KVIEW = [0, 2 * K0]; // gezeigter Bereich der Wellenzahl
const ME = 9.109e-31; // Elektronenmasse in kg (FAKTEN.md)

// Wellenpaket mit Ortsbreite s (Standardabweichung von |ψ|²) und Kennzahlen.
function packet(s) {
  const dx = (2 * XMAX) / (N - 1);
  const xs = new Float64Array(N);
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const x = -XMAX + i * dx;
    const env = Math.exp(-(x * x) / (4 * s * s));
    xs[i] = x;
    re[i] = env * Math.cos(K0 * x);
    im[i] = env * Math.sin(K0 * x);
  }
  // Ortsverteilung: Mittel und Breite
  let norm = 0;
  let m1 = 0;
  let m2 = 0;
  for (let i = 0; i < N; i++) {
    const p = re[i] ** 2 + im[i] ** 2;
    norm += p;
    m1 += p * xs[i];
    m2 += p * xs[i] ** 2;
  }
  const dX = Math.sqrt(m2 / norm - (m1 / norm) ** 2);
  // Impulsverteilung |φ(k)|² als Fourier-Summe auf einem Gitter um K0
  // Nur wo die Hülle nicht verschwindet (über 10⁻⁹), trägt die Summe bei.
  const cut = 2 * s * Math.sqrt(-Math.log(1e-9));
  const lo = Math.max(0, Math.floor((XMAX - cut) / dx));
  const hi = Math.min(N - 1, Math.ceil((XMAX + cut) / dx));
  const span = 9 / (2 * s);
  const M = 300;
  const ks = new Float64Array(M);
  const pk = new Float64Array(M);
  for (let j = 0; j < M; j++) {
    const k = K0 - span + (2 * span * j) / (M - 1);
    let a = 0;
    let b = 0;
    for (let i = lo; i <= hi; i++) {
      const c = Math.cos(k * xs[i]);
      const sn = Math.sin(k * xs[i]);
      // ψ · e^{−ikx}
      a += re[i] * c + im[i] * sn;
      b += im[i] * c - re[i] * sn;
    }
    ks[j] = k;
    pk[j] = a * a + b * b;
  }
  let nk = 0;
  let k1 = 0;
  let k2 = 0;
  for (let j = 0; j < M; j++) {
    nk += pk[j];
    k1 += pk[j] * ks[j];
    k2 += pk[j] * ks[j] ** 2;
  }
  const dK = Math.sqrt(k2 / nk - (k1 / nk) ** 2);
  return { s, dX, dK, product: dX * dK, ks, pk, xs, re, im };
}

export default function createScene() {
  const state = { s: 0.15 };
  let data = packet(state.s);
  const plot = createPlot('Wellenpaket mit den Verteilungen von Ort und Impuls');
  const { element, svg } = plot;

  plot.onDraw((r) => {
    const narrow = r.narrow;
    const titleH = narrow ? 0 : 22;
    const gap = narrow ? 14 : 30;
    const axisH = 22;
    const avail = r.y1 - r.y0 - 2 * titleH - gap - 2 * axisH;
    const top = { x0: r.x0 + 10, x1: r.x1 - 10, y0: r.y0 + titleH + 4, h: avail * 0.4 };
    const lowY0 = top.y0 + top.h + axisH + gap + titleH;
    const low = { y0: lowY0, h: avail * 0.6 };
    const mid = (top.x0 + top.x1) / 2;
    const colGap = narrow ? 24 : 44;
    const left = { x0: top.x0, x1: mid - colGap / 2 };
    const right = { x0: mid + colGap / 2, x1: top.x1 };

    // Welle oben: Realteil und Hülle über ±XVIEW
    const X = (x) => top.x0 + ((x + XVIEW) / (2 * XVIEW)) * (top.x1 - top.x0);
    const yMid = top.y0 + top.h / 2;
    const amp = top.h * 0.46;
    const step = Math.max(1, Math.floor((N * XVIEW) / XMAX / ((top.x1 - top.x0) * 1.5)));
    const wx = [];
    const wy = [];
    const ex = [];
    const ey = [];
    const ey2 = [];
    for (let i = 0; i < N; i += step) {
      const x = data.xs[i];
      if (x < -XVIEW || x > XVIEW) continue;
      wx.push(X(x));
      wy.push(yMid - data.re[i] * amp);
      const env = Math.hypot(data.re[i], data.im[i]);
      ex.push(X(x));
      ey.push(yMid - env * amp);
      ey2.push(yMid + env * amp);
    }

    // Ort unten links: |ψ|², höchster Wert 1
    const LX = (x) => left.x0 + ((x + XVIEW) / (2 * XVIEW)) * (left.x1 - left.x0);
    const base = low.y0 + low.h;
    const PY = (p) => base - p * low.h * 0.9;
    const ox = [];
    const oy = [];
    for (let i = 0; i < N; i++) {
      const x = data.xs[i];
      if (x < -XVIEW || x > XVIEW) continue;
      ox.push(LX(x));
      oy.push(PY(data.re[i] ** 2 + data.im[i] ** 2));
    }
    // Impuls unten rechts: |φ|², auf die Fläche normiert wie der Ort (gleiche Fläche, gleiche Skala
    // relativ zur Breite), höchster Wert für die schmalste Ortsbreite passt ins Bild.
    const RX = (k) => right.x0 + ((k - KVIEW[0]) / (KVIEW[1] - KVIEW[0])) * (right.x1 - right.x0);
    // Beide Kurven mit dem höchsten Wert 1: verglichen wird die Breite, nicht die Höhe.
    const kPeak = Math.max(...data.pk);
    const px = [];
    const py = [];
    for (let j = 0; j < data.ks.length; j++) {
      const k = data.ks[j];
      if (k < KVIEW[0] || k > KVIEW[1]) continue;
      px.push(RX(k));
      py.push(PY(data.pk[j] / kPeak));
    }
    const bracket = (x0, x1, y, label) => `
      <path class="k5-axis" style="stroke: var(--text)" d="M${x0} ${y - 5}V${y + 5}M${x0} ${y}H${x1}M${x1} ${y - 5}V${y + 5}" />
      ${text((x0 + x1) / 2, y - 8, label, 'k5-strong', 'middle')}`;
    const yHalfX = PY(Math.exp(-0.5));
    const yHalfK = yHalfX;

    svg.innerHTML = `
      ${narrow ? '' : text(top.x0, top.y0 - 8, 'Wellenpaket', 'k5-title')}
      ${corners(top.x0 - 8, top.y0 - 2, top.x1 + 8, top.y0 + top.h + 2)}
      <line class="k5-grid" x1="${top.x0}" y1="${yMid}" x2="${top.x1}" y2="${yMid}" />
      <path class="k5-thin" style="--c: var(--neutral)" d="${path(ex, ey)}" />
      <path class="k5-thin" style="--c: var(--neutral)" d="${path(ex, ey2)}" />
      <path class="k5-curve" style="--c: var(--pos)" d="${path(wx, wy)}" />
      ${[-1, 0, 1].map((x) => text(X(x), top.y0 + top.h + 16, `${de(x, 0)} nm`, '', 'middle')).join('')}

      ${narrow ? text(left.x0 + 4, low.y0 + 4, 'Ort', 'k5-title') : text(left.x0, low.y0 - 8, 'Wo? Verteilung des Orts', 'k5-title')}
      ${corners(left.x0 - 8, low.y0 - 2, left.x1 + 8, base + 2)}
      <path class="k5-fill" style="--c: var(--accent)" d="${area(ox, oy, base)}" />
      <path class="k5-curve" style="--c: var(--accent)" d="${path(ox, oy)}" />
      <line class="k5-axis" x1="${left.x0}" y1="${base}" x2="${left.x1}" y2="${base}" />
      ${bracket(LX(-data.dX), LX(data.dX), yHalfX, 'Δx')}
      ${[-1, 0, 1].map((x) => text(LX(x), base + 16, `${de(x, 0)} nm`, '', 'middle')).join('')}

      ${narrow ? text(right.x0 + 4, low.y0 + 4, 'Impuls', 'k5-title') : text(right.x0, low.y0 - 8, 'Wie schnell? Verteilung des Impulses', 'k5-title')}
      ${corners(right.x0 - 8, low.y0 - 2, right.x1 + 8, base + 2)}
      <path class="k5-fill" style="--c: var(--accent)" d="${area(px, py, base)}" />
      <path class="k5-curve" style="--c: var(--accent)" d="${path(px, py)}" />
      <line class="k5-axis" x1="${right.x0}" y1="${base}" x2="${right.x1}" y2="${base}" />
      ${bracket(Math.max(right.x0, RX(K0 - data.dK)), Math.min(right.x1, RX(K0 + data.dK)), yHalfK, 'Δp')}
      ${[0, 50, 100].map((k) => text(RX(k), base + 16, `${de(k, 0)}${k === 100 ? ' ħ/nm' : ''}`, '', 'middle')).join('')}`;
  });

  // --- Bedienelement und Anzeige ---
  const ui = h('<div class="scene-ui kit-ui"></div>');
  ui.append(slider({
    label: 'Breite im Ort', min: 0.03, max: 0.5, step: 0.01, value: state.s, unit: 'nm',
    onInput: (s) => {
      state.s = s;
      data = packet(s);
      refresh();
      plot.redraw();
    },
  }));

  const display = hud([
    ['Breite im Ort', ''],
    ['Breite im Impuls', ''],
    ['Produkt', ''],
    ['Breite der Geschw.', '', 'physik'],
  ], 'Elektron, mittlere Wellenlänge 0,123 nm (100 eV). Δ: Standardabweichung.');
  display.classList.add('k4-hud');
  function refresh() {
    display.set('Breite im Ort', `Δx = ${de(data.dX, data.dX < 0.1 ? 3 : 2)} nm`);
    display.set('Breite im Impuls', `Δp = ${de(data.dK, 1)} ħ/nm`);
    display.set('Produkt', `Δx · Δp = ${de(data.product, 3)} ħ`);
    // Δv = Δp/m mit Δp = ħ Δk, Δk in 1/nm
    const dv = (HBAR * data.dK * 1e9) / ME;
    display.set('Breite der Geschw.', `Δv = ${de(dv / 1000, 0)} km/s`);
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
    // Nur zum Prüfen: Produkt der Breiten für eine Ortsbreite s.
    _product: (s) => packet(s).product,
  };
}
