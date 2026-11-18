import * as THREE from 'three';
import { defineScene, body, point, line, circle, surface, label, dispose, slider, buttons, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { at, v3 } from '../../../../kit/parts.js';
import { place } from '../../../../kit/fit.js';
import { hits } from './lib/hits.js';

// Experiment Doppelspalt: Quelle links, Wand mit zwei Spalten, Schirm rechts (1 m dahinter).
// Trefferverteilung für Elektronen: cos²(π d x/λL) mal Einzelspalt-Hülle sinc²(π a x/λL),
// gezogen mit der Verwerfungsmethode. Mit Detektor: Summe der Bilder der beiden Einzelspalte.
//
// Zeichnung: Spaltabstand und Wellenlänge sind im Bild proportional zu den eingestellten Werten
// (0,4 Einheiten pro µm, 0,03 Einheiten pro pm), der Schirm steht 1,4 Einheiten hinter der Wand.
// Dann liegen die Streifen der gezeichneten Welle dort, wo die Formel sie hinlegt, und der Schirm
// hat einen festen Massstab: 1 Einheit = L/1,4 · 0,4/0,03 · 10⁻⁶ = 9,52 µm.

const XS = -1.35; // Quelle
const XW = -0.25; // Wand mit den Spalten
const XC = 1.15; // Schirm
const LD = XC - XW; // Schirmabstand im Bild
const ZS = 1.1; // halbe Breite des Schirms
const YS = 0.28; // halbe Höhe von Wand und Schirm
const KD = 0.4; // Einheiten pro µm Spaltabstand
const KL = 0.03; // Einheiten pro pm Wellenlänge
const UM = (1e6 / LD) * (KD / KL) * 1e-6; // µm pro Einheit auf dem Schirm
const SLIT = 0.4; // Spaltbreite in µm (Modellannahme)
const MAX_HITS = 20000;
const RATE = { electrons: 150, balls: 25 }; // pro Sekunde im Dauerfeuer
const FLIGHT = 0.45; // Sekunden von der Quelle zum Schirm (Elektronen: nur Quelle und Treffer)
const BALL_SPEED = 1.8; // Einheiten pro Sekunde
const BINS = 64;
const CAMERA = [0, 2.35, 2.2];

const sinc2 = (b) => (Math.abs(b) < 1e-6 ? 1 : (Math.sin(b) / b) ** 2);

// Wahrscheinlichkeit (höchstens 1) für einen Treffer bei x in µm.
function probability(x, { d, lambda, detector }) {
  const env = (u) => sinc2((Math.PI * SLIT * u) / lambda);
  if (detector) return 0.5 * (env(x - d / 2) + env(x + d / 2));
  return Math.cos((Math.PI * d * x) / lambda) ** 2 * env(x);
}

// Ort auf dem Schirm (Szeneneinheiten) nach der Verteilung.
function sampleZ(p) {
  for (let k = 0; k < 100000; k++) {
    const z = (Math.random() * 2 - 1) * ZS;
    if (Math.random() < probability(z * UM, p)) return z;
  }
  return 0;
}

const fresh = () => ({ n: 0, bins: new Array(BINS).fill(0) });

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { mode: 'electrons', detector: false, d: 1, lambda: 5, firing: false, gen: 0, stats: fresh(), kept: [] },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    // Gerechnet wird längs x (Quelle → Schirm). Gedreht läuft der Aufbau vom Betrachter weg in die
    // Tiefe, und der Schirm zeigt zum Betrachter.
    const inner = new THREE.Group();
    inner.rotation.y = Math.PI / 2;
    inner.position.z = (XS + XC) / 2;
    view.add(inner);
    const distance = Math.hypot(...CAMERA);
    onFrame(() => place(view, stage, [1.45, window.innerWidth > 900 ? 1.0 : 1.2], distance, 0.12));
    const g = (v) => v[look.id];
    const mode = state.mode;
    const p = { d: state.d, lambda: state.lambda, detector: state.detector && mode === 'electrons' };
    const dHalf = (KD * state.d) / 2;
    const aHalf = (KD * SLIT) / 2;

    // --- Aufbau: Quelle, Wand mit zwei Spalten, Schirm ---
    const frame = (x, z0, z1, gain) => inner.add(line({
      look, color: colors.neutral, closed: true, smooth: false, gain,
      points: [v3(x, -YS, z0), v3(x, -YS, z1), v3(x, YS, z1), v3(x, YS, z0)],
    }));
    const wallGain = g({ nebula: 0.4, stardust: 0.75, hologram: 0.7 });
    frame(XW, -ZS, -dHalf - aHalf, wallGain);
    frame(XW, -dHalf + aHalf, dHalf - aHalf, wallGain);
    frame(XW, dHalf + aHalf, ZS, wallGain);
    frame(XC, -ZS, ZS, g({ nebula: 0.5, stardust: 0.8, hologram: 0.8 }));
    const source = point({ look, color: mode === 'balls' ? colors.neutral : colors.neg, size: g({ nebula: 0.09, stardust: 0.07, hologram: 0.06 }) });
    inner.add(at(source, XS, 0, 0));
    inner.add(at(label({ text: 'Quelle' }), XS, 0.1, 0));
    inner.add(at(label({ text: 'Doppelspalt' }), XW, YS + 0.04, -ZS - 0.2));
    inner.add(at(label({ text: 'Schirm' }), XC, YS + 0.04, -ZS - 0.2));

    // Massstab am Schirm in µm (für Kugeln gilt er nicht). Unter 900 px ist das Bild zu klein für
    // die Etiketten; dort steht der Massstab im Diagramm der Messwert-Anzeige.
    const narrow = window.innerWidth <= 900;
    onFrame(() => { if ((window.innerWidth <= 900) !== narrow) state.rebuild?.(); });
    if (mode !== 'balls' && !narrow) {
      for (const um of [-10, -5, 0, 5, 10]) {
        const z = um / UM;
        inner.add(line({ look, color: colors.neutral, smooth: false, points: [v3(XC, YS, z), v3(XC, YS + 0.04, z)], gain: 0.6 }));
        inner.add(at(label({ text: `${um > 0 ? '+' : ''}${de(um, 0)} µm`, kind: 'value' }), XC, YS + 0.05, z));
      }
    }

    // Detektoren an den Spalten
    const rings = [];
    if (p.detector) {
      for (const s of [-1, 1]) {
        const ring = line({ look, color: colors.accent, points: circle(aHalf + 0.05, 'xy'), closed: true, gain: 0.35 });
        ring.rotation.y = Math.PI / 2;
        inner.add(at(ring, XW, 0, s * dHalf));
        rings.push(ring);
      }
      inner.add(at(label({ text: 'Detektor' }), XW, 0.14, dHalf));
    }

    // --- Treffer ---
    const screenHits = hits({ look, color: mode === 'balls' ? colors.neutral : colors.neg, max: MAX_HITS, size: g({ nebula: 0.022, stardust: 0.022, hologram: 0.012 }) });
    inner.add(screenHits);
    // Je mehr Treffer, desto schwächer der einzelne, sonst brennen die hellen Streifen aus.
    // Die Summe wächst nur noch langsam (mit n hoch 0,3). Sternenstaub zeigt kleine Funken, die sich
    // kaum überlagern; dort darf der einzelne Treffer heller bleiben (Summe mit n hoch 0,5).
    const brightness = () => {
      const n = Math.max(1, screenHits.count);
      const k = g({ nebula: 14, stardust: 14, hologram: 18 });
      screenHits.setBrightness(Math.min(1, k / n ** g({ nebula: 0.7, stardust: 0.5, hologram: 0.7 })));
    };
    // Ein Treffer: zeigen, zählen und merken, damit ein Look-Wechsel ihn wieder zeigt.
    const hit = (z, t) => {
      screenHits.add(XC - 0.004, (Math.random() * 2 - 1) * (YS - 0.03), z, t);
      const st = state.stats;
      st.n++;
      st.bins[Math.min(BINS - 1, Math.max(0, Math.floor(((z + ZS) / (2 * ZS)) * BINS)))]++;
      state.kept.push(z);
      state.dirty = true;
      brightness();
    };
    for (const z of state.kept) screenHits.add(XC - 0.004, (Math.random() * 2 - 1) * (YS - 0.03), z, -100);
    brightness();

    // --- Wellen: Fläche und Intensität auf dem Schirm ---
    if (mode === 'waves') {
      const k = (2 * Math.PI) / (KL * state.lambda);
      const omega = k * 0.35;
      const size = 2.7;
      const cx = (XS + XC) / 2;
      const wave = surface({
        look, color: colors.accent, size, resolution: 180,
        height: (x, z, t) => {
          const xw = x + cx;
          if (xw < XS || xw > XC || Math.abs(z) > ZS) return 0;
          if (xw < XW) return 0.045 * Math.cos(k * (xw - XW) - omega * t) * Math.min(1, (xw - XS) / 0.2);
          let s = 0;
          for (const zs of [-dHalf, dHalf]) {
            const r = Math.hypot(xw - XW, z - zs);
            s += Math.cos(k * r - omega * t) / Math.sqrt(1 + r / 0.12);
          }
          return 0.04 * s;
        },
      });
      wave.position.x = cx;
      inner.add(wave);
      // Die Punkte von Sternenstaub behalten ihre Grösse, wenn das Bild schrumpft (schmale
      // Fenster); dann liegen sie dichter. Die Helligkeit folgt darum der Grösse im Bild.
      const waveGain = g({ nebula: 0.75, stardust: 0.5, hologram: 0.85 });
      onFrame((t) => {
        wave.setGain(look.id === 'stardust' ? waveGain * Math.min(1, view.scale.x) : waveGain);
        wave.update(t);
      });
      // Intensität als Kurve auf dem Schirm und als dichte Punkte (sofort da, ohne Aufblitzen)
      const pts = [];
      for (let i = 0; i <= 240; i++) {
        const z = -ZS + (2 * ZS * i) / 240;
        pts.push(v3(XC - 0.006, -YS + 0.03 + probability(z * UM, p) * (2 * YS - 0.08), z));
      }
      inner.add(line({ look, color: colors.accent, points: pts, gain: g({ nebula: 0.7, stardust: 1, hologram: 1 }) }));
      for (let i = 0; i < 5000; i++) screenHits.add(XC - 0.004, (Math.random() * 2 - 1) * (YS - 0.03), sampleZ(p), -100);
      // Wird das Bild verkleinert (schmale Fenster), liegen die Treffer dichter; dann jeden dunkler
      // zeichnen, sonst brennen die hellen Streifen aus.
      const waveBright = g({ nebula: 0.12, stardust: 0.35, hologram: 0.45 });
      onFrame(() => screenHits.setBrightness(waveBright * Math.min(1, view.scale.x)));
      state.launch = () => {};
      return;
    }

    // --- Elektronen und Kugeln ---
    const pending = []; // Elektronen unterwegs: Treffer { at, z, gen } oder Detektor { at, slit }
    const flights = []; // Kugeln unterwegs
    let clock = 0;

    // Die Quelle leuchtet beim Abschuss kurz heller; im Dauerfeuer bleibt sie gleichmässig hell.
    let pulse = 0;
    const sourceGain = g({ nebula: 0.55, stardust: 0.8, hologram: 0.8 });
    source.setGain(sourceGain);

    function launch() {
      if (state.stats.n + pending.length + flights.length >= MAX_HITS) return;
      if (mode === 'electrons') {
        pulse = 1;
        let z;
        if (p.detector) {
          // Der Detektor legt den Spalt fest; danach nur noch das Bild dieses einen Spalts.
          const s = Math.random() < 0.5 ? -1 : 1;
          const one = { d: 0, lambda: p.lambda, detector: false };
          const shift = (s * state.d) / 2;
          for (;;) {
            const zc = (Math.random() * 2 - 1) * ZS;
            if (Math.random() < probability(zc * UM - shift, one)) { z = zc; break; }
          }
          pending.push({ at: clock + FLIGHT * 0.45, slit: s });
        }
        pending.push({ at: clock + FLIGHT, z: z ?? sampleZ(p), gen: state.gen });
      } else {
        const z = (Math.random() * 2 - 1) * (dHalf + aHalf + 0.25);
        const ball = body({ look, color: colors.neutral, radius: g({ nebula: 0.03, stardust: 0.028, hologram: 0.024 }) });
        inner.add(at(ball, XS, 0, z));
        const pass = Math.abs(Math.abs(z) - dHalf) < aHalf;
        flights.push({ ball, z: pass ? z + (Math.random() - 0.5) * 0.04 : z, z0: z, pass, x: XS, gen: state.gen });
      }
    }
    state.launch = launch;

    let due = 0;
    onFrame((t, dt) => {
      dt = Math.min(dt, 0.1);
      clock += dt;
      if (state.firing) {
        due += dt * RATE[mode];
        while (due >= 1) {
          launch();
          due -= 1;
        }
      }
      for (let i = pending.length - 1; i >= 0; i--) {
        const e = pending[i];
        if (clock < e.at) continue;
        pending.splice(i, 1);
        if (e.slit) {
          const r = rings[e.slit > 0 ? 1 : 0];
          r.userData.glow = 1;
          continue;
        }
        if (e.gen === state.gen) hit(e.z, t);
      }
      for (const r of rings) {
        r.userData.glow = Math.max(0, (r.userData.glow ?? 0) - dt * 5);
        r.setGain(0.35 + 0.9 * r.userData.glow);
      }
      for (let i = flights.length - 1; i >= 0; i--) {
        const f = flights[i];
        f.x += BALL_SPEED * dt;
        if (!f.pass && f.x >= XW) {
          dispose(f.ball);
          flights.splice(i, 1);
          continue;
        }
        if (f.x >= XC) {
          dispose(f.ball);
          flights.splice(i, 1);
          if (f.gen === state.gen) hit(f.z, t);
          continue;
        }
        // Kugeln fliegen gerade; wer einen Spalt trifft, kommt dahinter an, mit kleiner Streuung.
        const z = f.x < XW ? f.z0 : f.z0 + ((f.z - f.z0) * (f.x - XW)) / LD;
        f.ball.position.set(f.x, 0, z);
      }
      pulse = Math.max(0, pulse - dt * 4);
      source.setGain(sourceGain * (1 + (state.firing ? 0.3 : 0.8) * pulse));
      screenHits.setFlash(state.firing ? 0.35 : 1);
      if (state.dirty) {
        state.dirty = false;
        state.refresh();
      }
    });
  },

  ui({ state, rebuild }) {
    state.rebuild = rebuild;
    const ui = h('<div class="scene-ui kit-ui"><div class="kit-row k5-fire"></div></div>');
    function restart() {
      state.gen++;
      state.stats = fresh();
      state.kept = [];
      state.refresh();
    }
    const what = buttons({
      label: 'Was fliegt?',
      entries: [['balls', 'Kugeln'], ['waves', 'Wellen'], ['electrons', 'Elektronen']],
      value: state.mode,
      onPick: (m) => {
        state.mode = m;
        show();
        restart();
        rebuild();
      },
    });
    const detector = button({
      label: 'Detektor am Spalt', toggle: true,
      onClick: (on) => {
        state.detector = on;
        restart();
        rebuild();
      },
    });
    const dist = slider({
      label: 'Spaltabstand', min: 0.5, max: 3, step: 0.1, value: state.d, unit: 'µm',
      onInput: (d) => {
        state.d = d;
        restart();
        rebuild();
      },
    });
    const wave = slider({
      label: 'Wellenlänge', min: 2, max: 10, step: 0.5, value: state.lambda, unit: 'pm',
      onInput: (l) => {
        state.lambda = l;
        restart();
        rebuild();
      },
    });
    const single = button({ label: 'Eines', onClick: () => state.launch() });
    const fire = button({ label: 'Dauerfeuer', toggle: true, onClick: (on) => { state.firing = on; } });
    const reset = button({
      label: 'Zurücksetzen',
      onClick: () => {
        state.firing = false;
        fire.set(false);
        restart();
        rebuild();
      },
    });
    const row = ui.querySelector('.k5-fire');
    row.append(single, fire, reset);
    const detectorRow = h('<div class="kit-row"></div>');
    detectorRow.append(detector);
    ui.prepend(what, detectorRow, dist, wave);
    function show() {
      // .kit-row ist ein Flex-Behälter; das Attribut hidden allein blendet ihn nicht aus.
      detectorRow.style.display = state.mode === 'electrons' ? '' : 'none';
      wave.hidden = state.mode === 'balls';
      row.style.display = state.mode === 'waves' ? 'none' : '';
      if (state.mode === 'waves') {
        state.firing = false;
        fire.set(false);
      }
    }
    show();
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    const chart = createChart();
    display.append(chart);
    state.refresh = () => {
      const m = state.mode;
      const det = state.detector && m === 'electrons';
      const spacing = state.lambda / state.d; // µm, λL/d mit L = 1 m
      display.fill([
        [m === 'balls' ? 'Kugeln' : 'Elektronen', m === 'waves' ? '–' : de(state.stats.n, 0)],
        ['Streifenabstand', m === 'balls' ? '–' : det ? 'kein Muster' : `${de(spacing, 2)} µm`],
        ['aus', m === 'balls' ? '–' : `${de(state.lambda, 1)} pm · 1 m / ${de(state.d, 1)} µm`, 'physik'],
      ], m === 'balls'
        ? 'Kugeln: zwei Streifen, einer hinter jedem Spalt. Massstab beliebig.'
        : 'Schirm 1 m hinter dem Spalt, Massstab in µm. Spalte und Abstände nicht massstäblich.');
      chart.draw(state);
    };
    state.refresh();
    return display;
  },
});

// --- Verteilung auf dem Schirm (flach, in der Messwert-Anzeige) ---

const W = 260;
const H = 96;
const PLOT = { x0: 4, x1: 256, y0: 6, y1: 74 };

function createChart() {
  const el = h(`
    <div class="wide k4-chart">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Verteilung der Treffer auf dem Schirm">
        <g class="k4-bars"></g>
        <path class="k4-curve block-physik" d="" />
        <g class="k4-axis">
          <line x1="${PLOT.x0}" y1="${PLOT.y1}" x2="${PLOT.x1}" y2="${PLOT.y1}" />
        </g>
        <g class="k5-ticks"></g>
      </svg>
      <p class="k4-legend"><span class="k4-key-bar"></span>Treffer<span class="block-physik"><span class="k4-key-curve"></span>Vorhersage</span></p>
    </div>`);
  const bars = el.querySelector('.k4-bars');
  const curve = el.querySelector('.k4-curve');
  const ticks = el.querySelector('.k5-ticks');
  const px = (z) => PLOT.x0 + ((z + ZS) / (2 * ZS)) * (PLOT.x1 - PLOT.x0);
  el.draw = (state) => {
    const st = state.stats;
    const peak = Math.max(1, ...st.bins);
    const w = (PLOT.x1 - PLOT.x0) / BINS;
    let html = '';
    st.bins.forEach((c, i) => {
      if (!c) return;
      const y = PLOT.y1 - (c / peak) * (PLOT.y1 - PLOT.y0);
      html += `<rect x="${(PLOT.x0 + i * w + 0.5).toFixed(1)}" y="${y.toFixed(1)}" width="${(w - 1).toFixed(1)}" height="${(PLOT.y1 - y).toFixed(1)}" />`;
    });
    bars.innerHTML = html;
    const m = state.mode;
    let d = '';
    if (m !== 'balls') {
      const p = { d: state.d, lambda: state.lambda, detector: state.detector && m === 'electrons' };
      // Vorhersage auf dieselbe Fläche wie die Säulen gebracht: Mittel über die Säulenbreite.
      const vals = [];
      for (let i = 0; i <= 400; i++) vals.push(probability((-ZS + (2 * ZS * i) / 400) * UM, p));
      const vmax = Math.max(...vals);
      vals.forEach((v, i) => {
        const x = PLOT.x0 + (i / 400) * (PLOT.x1 - PLOT.x0);
        d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${(PLOT.y1 - (v / vmax) * (PLOT.y1 - PLOT.y0)).toFixed(1)}`;
      });
    }
    curve.setAttribute('d', st.n || m === 'waves' ? d : '');
    ticks.innerHTML = m === 'balls' ? '' : [-10, 0, 10].map((um) => `<text x="${px(um / UM).toFixed(1)}" y="${H - 8}" text-anchor="middle">${um > 0 ? '+' : ''}${de(um, 0)} µm</text>`).join('');
  };
  return el;
}
