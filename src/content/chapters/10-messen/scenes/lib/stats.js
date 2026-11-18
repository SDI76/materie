// Statistik für die Szene «signifikanz», ohne three.js, damit sie sich ausserhalb des Browsers
// prüfen lässt. Nachgestellte Daten: Photonenpaare mit Massen von 100 bis 160 GeV.
//
// Untergrund: glatt fallend, Dichte ∝ e^(−(m − 100)/30 GeV) (Form vereinfacht, Modellwert).
// Signal: Glocke bei 125,2 GeV (FAKTEN.md) mit 1,7 GeV Breite (Paket 13).
// Jeder Klick verdoppelt die Datenmenge; der erste bringt im Mittel 100 Untergrund-Ereignisse.
// Signalanteil so gewählt, dass der erwartete Überschuss nach dem ersten Klick 0,25 und nach dem
// k-ten 0,25 · 2^((k−1)/2) Standardabweichungen beträgt.

export const M_LO = 100;
export const M_HI = 160;
export const BIN = 2; // GeV
export const NBINS = (M_HI - M_LO) / BIN;
export const MASS = 125.2;
export const WIDTH = 1.7;
export const WINDOW = [122, 128]; // Massenfenster für das Zählen, rund ±2 Breiten
const SIDE = [[100, 120], [130, 160]]; // Seitenbereiche für die Schätzung des Untergrunds
const TAU = 30;
const FIRST = 100;
const Z_FIRST = 0.25;

const inRange = (m, [a, b]) => m >= a - 1e-9 && m < b - 1e-9;
const lowEdge = (i) => M_LO + i * BIN;

// Integral von e^(−s(m − 100)) über einen Bin
function expBin(i, s) {
  const a = lowEdge(i) - M_LO;
  const b = a + BIN;
  return s < 1e-9 ? BIN : (Math.exp(-s * a) - Math.exp(-s * b)) / s;
}
function erf(x) {
  // Abramowitz und Stegun 7.1.26, Fehler unter 1,5 · 10⁻⁷
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x >= 0 ? y : -y;
}
const Phi = (x) => 0.5 * (1 + erf(x / Math.SQRT2));

// Erwartete Anteile pro Bin
const bgShape = Array.from({ length: NBINS }, (_, i) => expBin(i, 1 / TAU));
const bgTotal = bgShape.reduce((a, b) => a + b, 0);
const BG = bgShape.map((v) => v / bgTotal);
const SIG = Array.from({ length: NBINS }, (_, i) => Phi((lowEdge(i) + BIN - MASS) / WIDTH) - Phi((lowEdge(i) - MASS) / WIDTH));
const windowBins = [...Array(NBINS).keys()].filter((i) => inRange(lowEdge(i), WINDOW));
const sideBins = [...Array(NBINS).keys()].filter((i) => SIDE.some((r) => inRange(lowEdge(i), r)));
const bgWindow = windowBins.reduce((a, i) => a + BG[i], 0);
const sigWindow = windowBins.reduce((a, i) => a + SIG[i], 0);
// Signal pro Untergrund-Ereignis: Z₁ = s·N·sigWindow / √(N·bgWindow) mit N = FIRST
export const SIGNAL_SHARE = (Z_FIRST * Math.sqrt(FIRST * bgWindow)) / (FIRST * sigWindow);

// Zufallszahl aus der Poisson-Verteilung mit dem Mittelwert mu. Unter 30 nach Knuth, darüber
// mit dem Verfahren PTRS (Hörmann 1993), beide exakt.
export function poisson(mu) {
  if (mu <= 0) return 0;
  if (mu < 30) {
    const L = Math.exp(-mu);
    let k = 0;
    let p = 1;
    do {
      k++;
      p *= Math.random();
    } while (p > L);
    return k - 1;
  }
  const slam = Math.sqrt(mu);
  const loglam = Math.log(mu);
  const b = 0.931 + 2.53 * slam;
  const a = -0.059 + 0.02483 * b;
  const invalpha = 1.1239 + 1.1328 / (b - 3.4);
  const vr = 0.9277 - 3.6224 / (b - 2);
  for (;;) {
    const U = Math.random() - 0.5;
    const V = Math.random();
    const us = 0.5 - Math.abs(U);
    const k = Math.floor((2 * a / us + b) * U + mu + 0.43);
    if (us >= 0.07 && V <= vr) return k;
    if (k < 0 || (us < 0.013 && V > us)) continue;
    if (Math.log(V) + Math.log(invalpha) - Math.log(a / (us * us) + b) <= -mu + k * loglam - lgamma(k + 1)) return k;
  }
}
function lgamma(x) {
  // Stirling-Reihe, für x ≥ 1 genau genug
  if (x < 7) {
    let p = 1;
    while (x < 7) {
      p *= x;
      x++;
    }
    return lgamma(x) - Math.log(p);
  }
  return (x - 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * x) - 1 / (360 * x ** 3);
}

// Fügt dem Histogramm counts eine Lieferung hinzu. Der k-te Klick (1, 2, …) verdoppelt die
// Datenmenge: Der erste bringt im Mittel FIRST Untergrund-Ereignisse, jeder weitere so viele, wie
// schon da sind (FIRST · 2^(k−2)), dazu den passenden Anteil Signal.
export function addBatch(counts, k) {
  const nb = FIRST * 2 ** Math.max(0, k - 2);
  const ns = nb * SIGNAL_SHARE;
  let added = 0;
  for (let i = 0; i < NBINS; i++) {
    const n = poisson(nb * BG[i] + ns * SIG[i]);
    counts[i] += n;
    added += n;
  }
  return added;
}

// Schätzt den Untergrund aus den Seitenbereichen (Exponentialform, Maximum-Likelihood) und rechnet
// den Überschuss im Fenster in Standardabweichungen: Z = (N − B)/√B.
export function analyse(counts) {
  const nSide = sideBins.reduce((a, i) => a + counts[i], 0);
  const total = counts.reduce((a, b) => a + b, 0);
  if (nSide < 5) return { total, ok: false };
  const fit = (s) => {
    const f = sideBins.map((i) => expBin(i, s));
    const A = nSide / f.reduce((a, b) => a + b, 0);
    let ll = 0;
    sideBins.forEach((i, j) => {
      const mu = A * f[j];
      ll += counts[i] * Math.log(mu) - mu;
    });
    return { A, ll };
  };
  // Goldener Schnitt über die Steigung s zwischen 0 und 0,2 pro GeV
  let lo = 0;
  let hi = 0.2;
  const gr = (Math.sqrt(5) - 1) / 2;
  let c = hi - gr * (hi - lo);
  let d = lo + gr * (hi - lo);
  for (let it = 0; it < 60; it++) {
    if (fit(c).ll > fit(d).ll) hi = d;
    else lo = c;
    c = hi - gr * (hi - lo);
    d = lo + gr * (hi - lo);
  }
  const s = (lo + hi) / 2;
  const { A } = fit(s);
  const expected = Array.from({ length: NBINS }, (_, i) => A * expBin(i, s));
  const B = windowBins.reduce((a, i) => a + expected[i], 0);
  const N = windowBins.reduce((a, i) => a + counts[i], 0);
  return { total, ok: true, expected, B, N, Z: (N - B) / Math.sqrt(B) };
}

// Erwarteter Überschuss nach k Klicks (ohne Zufall), zum Vergleich.
export const expectedZ = (k) => Z_FIRST * 2 ** ((k - 1) / 2);
export { lowEdge };
