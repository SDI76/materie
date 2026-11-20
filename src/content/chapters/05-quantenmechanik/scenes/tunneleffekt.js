import { slider, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { HBAR, EV } from '../../../../physics/constants.js';
import { createPlot, path, area, corners, text } from '../../../../kit/plot.js';

// Flache Szene: Ein Wellenpaket eines Elektrons läuft auf eine rechteckige Barriere zu.
// Zeitabhängige Schrödinger-Gleichung in einer Dimension, 1024 Gitterpunkte, Verfahren nach
// Visscher: Real- und Imaginärteil werden abwechselnd fortgeschrieben, um einen halben Zeitschritt
// versetzt. Längen in nm, Energien in eV, Zeit in ħ/eV. Konstanten aus FAKTEN.md.

const ME = 9.109e-31; // Elektronenmasse, kg
const C = (HBAR * HBAR) / (2 * ME) / EV * 1e18; // ħ²/2m in eV nm², rund 0,0381
const N = 1024;
const XMIN = -12;
const XMAX = 12;
const DX = (XMAX - XMIN) / (N - 1);
const DT = 0.004; // ħ/eV; stabil, solange DT · (4C/DX² + V) < 2
const X0 = -5; // Startort des Pakets
const SIGMA = 1.2; // Breite des Pakets im Ort, nm
const XVIEW = [-10, 10];
const RUN_SECONDS = 6; // so lange dauert ein Durchlauf im Bild
const HOLD = 4; // so lange bleibt das Ende stehen, dann beginnt es von vorn

const kOf = (E) => Math.sqrt(E / C); // Wellenzahl in 1/nm
const kappa = (V, E) => Math.sqrt((V - E) / C);
const formula = (V, d, E) => (E < V ? Math.exp(-2 * kappa(V, E) * d) : null);

function createSim(p) {
  const xs = new Float64Array(N);
  const V = new Float64Array(N);
  const R = new Float64Array(N);
  const I = new Float64Array(N);
  const Ip = new Float64Array(N); // Imaginärteil einen Schritt früher, für die erhaltene Norm
  const k0 = kOf(p.E);
  for (let i = 0; i < N; i++) {
    const x = XMIN + i * DX;
    xs[i] = x;
    V[i] = x >= 0 && x <= p.d ? p.V : 0;
    const env = Math.exp(-((x - X0) ** 2) / (4 * SIGMA * SIGMA));
    // Imaginärteil einen halben Schritt später: freie Entwicklung mit der mittleren Energie
    R[i] = env * Math.cos(k0 * x);
    I[i] = env * Math.sin(k0 * x - (p.E * DT) / 2);
  }
  let norm0 = 0;
  for (let i = 0; i < N; i++) norm0 += R[i] ** 2 + I[i] ** 2;
  const s = 1 / Math.sqrt(norm0 * DX);
  for (let i = 0; i < N; i++) {
    R[i] *= s;
    I[i] *= s;
  }
  // Ende: wenn der durchgelassene Teil rund 12 nm gelaufen ist (Gruppengeschwindigkeit 2Ck).
  const v = 2 * C * Math.max(k0, 0.5);
  const tEnd = Math.min(13 / v, 200);
  Ip.set(I);
  const sim = { xs, V, R, I, t: 0, tEnd, steps: Math.ceil(tEnd / DT) };
  const a = C / (DX * DX);

  // Ein Schritt: R(t+dt) = R(t) + dt·H I(t+dt/2), dann I(t+3dt/2) = I(t+dt/2) − dt·H R(t+dt).
  sim.step = () => {
    for (let i = 1; i < N - 1; i++) R[i] += DT * (-a * (I[i + 1] - 2 * I[i] + I[i - 1]) + V[i] * I[i]);
    Ip.set(I);
    for (let i = 1; i < N - 1; i++) I[i] -= DT * (-a * (R[i + 1] - 2 * R[i] + R[i - 1]) + V[i] * R[i]);
    sim.t += DT;
  };
  // Anteile links der Barriere, in ihr und dahinter, und die Norm.
  sim.shares = () => {
    let left = 0;
    let inside = 0;
    let right = 0;
    for (let i = 0; i < N; i++) {
      // Bei Visscher bleibt R(t)² + I(t+dt/2)·I(t−dt/2) erhalten, nicht R² + I².
      const q = (R[i] ** 2 + I[i] * Ip[i]) * DX;
      if (xs[i] < 0) left += q;
      else if (xs[i] <= p.d) inside += q;
      else right += q;
    }
    return { left, inside, right, norm: left + inside + right };
  };
  return sim;
}

export default function createScene() {
  const state = { V: 3, d: 0.3, E: 2, hold: 0 };
  let sim = createSim(state);
  let shares = sim.shares();
  const plot = createPlot('Wellenpaket an einer Barriere');
  const { element, svg } = plot;
  let geo = null;
  let fillEl = null;
  let curveEl = null;
  let zoomEl = null;
  let zoomLabel = null;

  plot.onDraw((r) => {
    const narrow = r.narrow;
    const x0 = r.x0 + (narrow ? 44 : 64);
    const x1 = r.x1 - 12;
    const yTop = r.y0 + (narrow ? 8 : 30);
    const yBot = r.y1 - 26;
    const eMax = Math.max(state.V, state.E) * 1.55;
    const X = (x) => x0 + ((x - XVIEW[0]) / (XVIEW[1] - XVIEW[0])) * (x1 - x0);
    const Y = (e) => yBot - (e / eMax) * (yBot - yTop);
    // |ψ|² hat am Anfang höchstens 1/(σ√(2π)) ≈ 0,33 pro nm. Bei der Reflexion überlagern sich
    // ein- und rücklaufende Welle und werden bis fast viermal so hoch (gerechnet: höchstens 3,9).
    // Der Massstab lässt darum über der Energielinie Platz für das Vierfache und bleibt während
    // eines Durchlaufs gleich; die Kurve bleibt so im Rahmen.
    const peak = 1 / (SIGMA * Math.sqrt(2 * Math.PI));
    const room = Math.max(0, Y(state.E) - yTop - 4);
    const A = (q) => (q / (4 * peak)) * room;
    geo = { X, Y, A, x0, x1, yTop, yBot };
    const bx0 = X(0);
    const bx1 = Math.max(X(state.d), bx0 + 2);
    const ticks = [];
    const tickStep = eMax > 8 ? 2 : 1;
    for (let e = 0; e <= eMax; e += tickStep) {
      ticks.push(`<line class="k5-grid" x1="${x0}" y1="${Y(e)}" x2="${x1}" y2="${Y(e)}" />`);
      ticks.push(text(x0 - 8, Y(e) + 4, `${de(e, 0)} eV`, '', 'end'));
    }
    svg.innerHTML = `
      ${narrow ? '' : text(x0, r.y0 + 14, 'Energie und Wahrscheinlichkeit', 'k5-title')}
      ${corners(x0 - 6, yTop - 6, x1 + 6, yBot + 6)}
      ${ticks.join('')}
      <rect x="${bx0}" y="${Y(state.V)}" width="${bx1 - bx0}" height="${yBot - Y(state.V)}" style="fill: var(--neutral); opacity: 0.22" />
      <path class="k5-curve" style="--c: var(--neutral)" d="M${x0} ${yBot}H${bx0}V${Y(state.V)}H${bx1}V${yBot}H${x1}" />
      ${text((bx0 + bx1) / 2, Y(state.V) - 8, `Barriere ${de(state.V, 1)} eV`, 'k5-strong', 'middle')}
      <line class="k5-dash" x1="${x0}" y1="${Y(state.E)}" x2="${x1}" y2="${Y(state.E)}" style="stroke: var(--pos)" />
      ${text(x1 - 4, Y(state.E) + 16, `Energie des Elektrons ${de(state.E, 1)} eV`, '', 'end')}
      <path class="k5-fill k5-psi-fill" style="--c: var(--pos)" />
      <path class="k5-curve k5-psi" style="--c: var(--pos)" />
      <path class="k5-thin k5-zoom" style="--c: var(--pos)" />
      <text class="k5-zoom-label" text-anchor="middle"></text>
      ${[-10, -5, 0, 5, 10].map((x) => text(X(x), yBot + 18, `${de(x, 0)} nm`, '', 'middle')).join('')}`;
    fillEl = svg.querySelector('.k5-psi-fill');
    curveEl = svg.querySelector('.k5-psi');
    zoomEl = svg.querySelector('.k5-zoom');
    zoomLabel = svg.querySelector('.k5-zoom-label');
    drawPsi();
  });

  function drawPsi() {
    if (!geo) return;
    const { X, Y, A } = geo;
    const base = Y(state.E);
    const xs = [];
    const ys = [];
    const zx = [];
    const zy = [];
    // Vergrösserung des Teils hinter der Barriere, wenn er klein ist: auf Zehnerpotenzen.
    const ratio = shares.right / Math.max(shares.norm, 1e-12);
    const zoom = ratio > 1e-4 && ratio < 0.04 ? 10 ** Math.floor(Math.log10(0.4 / ratio)) : 1;
    let zPeak = -1;
    let zPeakX = 0;
    for (let i = 0; i < N; i += 2) {
      const x = sim.xs[i];
      if (x < XVIEW[0] || x > XVIEW[1]) continue;
      const q = sim.R[i] ** 2 + sim.I[i] ** 2;
      xs.push(X(x));
      ys.push(base - A(q));
      if (zoom > 1 && x > state.d + 0.05) {
        zx.push(X(x));
        zy.push(base - A(q * zoom));
        if (q > zPeak) {
          zPeak = q;
          zPeakX = x;
        }
      }
    }
    curveEl.setAttribute('d', path(xs, ys));
    fillEl.setAttribute('d', area(xs, ys, base));
    const showZoom = zoom > 1 && zx.length > 1 && zPeak * zoom > 0.02;
    zoomEl.setAttribute('d', showZoom ? path(zx, zy) : '');
    zoomLabel.textContent = showZoom ? `× ${de(zoom, 0)}` : '';
    if (showZoom) {
      zoomLabel.setAttribute('x', X(zPeakX).toFixed(1));
      zoomLabel.setAttribute('y', (base - A(zPeak * zoom) - 8).toFixed(1));
    }
  }

  function restart() {
    sim = createSim(state);
    shares = sim.shares();
    state.hold = 0;
    refresh();
    plot.redraw();
  }

  // --- Bedienelemente und Anzeige ---
  const ui = h('<div class="scene-ui kit-ui"></div>');
  const set = (key) => (v) => {
    state[key] = v;
    restart();
  };
  ui.append(
    slider({ label: 'Höhe der Barriere', min: 1, max: 8, step: 0.1, value: state.V, unit: 'eV', onInput: set('V') }),
    slider({ label: 'Breite der Barriere', min: 0.1, max: 1, step: 0.05, value: state.d, unit: 'nm', format: (v) => de(v, 2), onInput: set('d') }),
    slider({ label: 'Energie des Elektrons', min: 0.5, max: 6, step: 0.1, value: state.E, unit: 'eV', onInput: set('E') }),
    button({ label: 'Neu starten', onClick: restart }),
  );

  const display = hud([
    ['dahinter (Simulation)', ''],
    ['Formel', ''],
    ['zurückgeworfen', ''],
    ['Abklingkonstante', '', 'physik'],
    ['Norm', '', 'physik'],
  ], 'Elektron. Gezählt ist die Wahrscheinlichkeit hinter der Barriere. Die Formel trifft nur die Grössenordnung.');
  display.classList.add('k4-hud');
  const pct = (x) => (x >= 0.1 ? `${de(100 * x, 1)} %` : x >= 0.001 ? `${de(100 * x, 2)} %` : `${de(100 * x, 4)} %`);
  function refresh() {
    const f = formula(state.V, state.d, state.E);
    display.set('dahinter (Simulation)', pct(shares.right / shares.norm));
    display.set('Formel', f === null ? 'gilt nur unter der Barriere' : `e^(−2κd) = ${pct(f)}`);
    display.set('zurückgeworfen', pct(shares.left / shares.norm));
    display.set('Abklingkonstante', state.E < state.V ? `κ = ${de(kappa(state.V, state.E), 2)} pro nm` : '–');
    display.set('Norm', de(shares.norm, 4));
  }
  refresh();

  let since = 0;
  return {
    flat: true,
    element,
    ui,
    hud: display,
    setLook() { plot.redraw(); },
    update(t, dt) {
      plot.update();
      dt = Math.min(dt, 0.1);
      if (sim.t < sim.tEnd) {
        const n = Math.min(sim.steps - Math.round(sim.t / DT), Math.ceil((sim.steps * dt) / RUN_SECONDS));
        for (let k = 0; k < n; k++) sim.step();
        shares = sim.shares();
        drawPsi();
        since += dt;
        if (since > 0.1 || sim.t >= sim.tEnd) {
          since = 0;
          refresh();
        }
      } else {
        state.hold += dt;
        if (state.hold > HOLD) restart();
      }
    },
    dispose() {},
    // Nur zum Prüfen: rechnet einen ganzen Durchlauf und gibt die Anteile zurück.
    _run(p) {
      const s = createSim(p);
      let maxNorm = 0;
      let minNorm = 9;
      while (s.t < s.tEnd) {
        s.step();
        if (Math.round(s.t / DT) % 200 === 0) {
          const n = s.shares().norm;
          maxNorm = Math.max(maxNorm, n);
          minNorm = Math.min(minNorm, n);
        }
      }
      const sh = s.shares();
      return { right: sh.right / sh.norm, formula: formula(p.V, p.d, p.E), minNorm, maxNorm, steps: s.steps };
    },
  };
}
