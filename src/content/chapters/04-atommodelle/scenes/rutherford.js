import * as THREE from 'three';
import { defineScene, body, point, cloud, line, label, dispose, slider, buttons, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { at, v3 } from '../../../../kit/parts.js';
import {
  trajectory, randomImpact, contactDistance, minAngle, rutherfordDensity, solidAngle, BEAM_RADIUS, VIEW_LEFT, VIEW_RADIUS,
} from './lib/scatter.js';

// Rutherford-Streuung: Alphateilchen fliegen von links auf einen Kern (oder durch ein Thomson-Atom).
// Jede Bahn wird mit dem Verlet-Verfahren gerechnet (lib/scatter.js). Längen in fm, 1 Einheit = 420 fm.

const S = 1 / 420;
const LIFT = 0.26; // Bild etwas nach oben, damit die Messwert-Anzeige unten rechts den Kern nicht verdeckt
const ELEMENTS = {
  13: { name: 'Aluminium', short: 'Al', radius: 3.6 },
  47: { name: 'Silber', short: 'Ag', radius: 5.7 },
  79: { name: 'Gold', short: 'Au', radius: 7.0 },
};
const RATE = 30; // Teilchen pro Sekunde im Dauerfeuer
const MAX_FLIGHTS = 180;
const FADE = 0.8; // Sekunden, bis eine Spur verblasst ist
// Helligkeit einer gewöhnlichen Spur: einzeln geschossen hell, im Dauerfeuer schwach, weil sich
// dort viele Spuren überlagern.
const TRACK_GAIN = { single: 0.6, burst: 0.2 };
// Stark abgelenkte Spuren (über 30°) sind selten; sie leuchten heller und bleiben länger stehen.
const STRONG = { angle: Math.PI / 6, gain: 0.9, fade: 5 };
const BINS = 18; // je 10 Grad

const freshStats = () => ({ n: 0, over: 0, rMin: Infinity, bins: new Array(BINS).fill(0) });

// Bahnpunkte für die Spur ausdünnen: auf geraden Stücken wenige, in Kurven viele.
function trackPoints(points) {
  const out = [v3(points[0] * S, points[1] * S, 0)];
  let lx = points[0];
  let ly = points[1];
  let dir = null;
  for (let i = 2; i < points.length; i += 2) {
    const x = points[i];
    const y = points[i + 1];
    const d = Math.atan2(y - points[i - 1], x - points[i - 2]);
    dir ??= d;
    const turn = Math.abs(Math.atan2(Math.sin(d - dir), Math.cos(d - dir)));
    if (Math.hypot(x - lx, y - ly) > 60 || turn > 0.05 || i >= points.length - 2) {
      out.push(v3(x * S, y * S, 0));
      lx = x;
      ly = y;
      dir = d;
    }
  }
  return out;
}

// --- Diagramm der Ablenkwinkel (flach, in der Messwert-Anzeige) ---

const W = 260;
const H = 128;
const PLOT = { x0: 26, x1: 254, y0: 6, y1: 98 };
const LOG_MIN = -5; // Häufigkeit pro Raumwinkel und Teilchen, logarithmisch von 10⁻⁵ bis 10²
const LOG_MAX = 2;
const px = (deg) => PLOT.x0 + (deg / 180) * (PLOT.x1 - PLOT.x0);
const py = (value) => {
  const l = Math.log10(Math.max(value, 10 ** (LOG_MIN - 1)));
  return PLOT.y1 - ((l - LOG_MIN) / (LOG_MAX - LOG_MIN)) * (PLOT.y1 - PLOT.y0);
};

function createChart() {
  const el = h(`
    <div class="wide k4-chart">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Verteilung der Ablenkwinkel">
        <g class="k4-grid"></g>
        <g class="k4-bars"></g>
        <path class="k4-curve block-physik" d="" />
        <g class="k4-axis">
          <line x1="${PLOT.x0}" y1="${PLOT.y1}" x2="${PLOT.x1}" y2="${PLOT.y1}" />
          <line x1="${PLOT.x0}" y1="${PLOT.y0}" x2="${PLOT.x0}" y2="${PLOT.y1}" />
          <line class="k4-mark" x1="${px(90)}" y1="${PLOT.y0}" x2="${px(90)}" y2="${PLOT.y1}" />
          <text x="${px(0)}" y="${H - 18}" text-anchor="middle">0°</text>
          <text x="${px(90)}" y="${H - 18}" text-anchor="middle">90°</text>
          <text x="${px(180)}" y="${H - 18}" text-anchor="end">180°</text>
          <text x="${(PLOT.x0 + PLOT.x1) / 2}" y="${H - 3}" text-anchor="middle">Ablenkwinkel</text>
          <text x="10" y="${(PLOT.y0 + PLOT.y1) / 2}" text-anchor="middle" transform="rotate(-90 10 ${(PLOT.y0 + PLOT.y1) / 2})">Häufigkeit (log.)</text>
        </g>
      </svg>
      <p class="k4-legend"><span class="k4-key-bar"></span>gezählt<span class="block-physik"><span class="k4-key-curve"></span>Rutherford: 1/sin⁴(θ/2)</span></p>
    </div>`);
  const grid = el.querySelector('.k4-grid');
  for (let l = LOG_MIN; l <= LOG_MAX; l++) {
    grid.insertAdjacentHTML('beforeend', `<line x1="${PLOT.x0}" y1="${py(10 ** l)}" x2="${PLOT.x1}" y2="${py(10 ** l)}" />`);
  }
  const bars = el.querySelector('.k4-bars');
  const curve = el.querySelector('.k4-curve');

  el.draw = (stats, Z, E) => {
    let html = '';
    const w = (PLOT.x1 - PLOT.x0) / BINS;
    stats.bins.forEach((count, i) => {
      if (!count) return;
      const t0 = (i * 10 * Math.PI) / 180;
      const t1 = ((i + 1) * 10 * Math.PI) / 180;
      const y = py(count / (stats.n * solidAngle(t0, t1)));
      html += `<rect x="${PLOT.x0 + i * w + 1}" y="${y}" width="${w - 2}" height="${PLOT.y1 - y}" />`;
    });
    bars.innerHTML = html;
    // Kurve ab dem kleinsten Winkel, den der Strahl im Bildausschnitt erreicht.
    const from = (minAngle(Z, E) * 180) / Math.PI;
    let d = '';
    for (let deg = Math.max(from, 0.5); deg <= 180; deg += 1) {
      const y = Math.max(PLOT.y0, py(rutherfordDensity((deg * Math.PI) / 180, Z, E)));
      d += `${d ? 'L' : 'M'}${px(deg).toFixed(1)} ${y.toFixed(1)}`;
    }
    curve.setAttribute('d', d);
  };
  return el;
}

export default defineScene({
  camera: { position: [0, 0, 3.2], autoRotate: false },
  state: { model: 'kern', Z: 79, E: 5, firing: false, gen: 0, stats: freshStats() },

  build({ look, colors, group: scene, state, onFrame }) {
    const group = new THREE.Group();
    scene.add(group);
    // Unter 900 px rückt das Textpanel nach unten, die Bühne verschiebt das Bild schon nach oben.
    // Auf Telefonen steht die Messwert-Anzeige rechts neben dem Kern (k4-hud): Kern nach links.
    onFrame(() => {
      group.position.y = window.innerWidth > 900 ? LIFT : 0;
      group.position.x = window.innerWidth <= 480 ? -0.3 : 0;
    });
    const element = ELEMENTS[state.Z];
    if (state.model === 'kern') {
      const r = element.radius * S;
      group.add(body({ look, color: colors.nucleus, radius: r }));
      group.add(at(label({ look, text: `${element.name}kern` }), 0, r + 0.03, 0));
    } else {
      // Ausschnitt aus der gleichmässig geladenen Kugel: Sie füllt das ganze Bild.
      const n = 4000;
      const positions = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const x = VIEW_LEFT + Math.random() * (VIEW_RADIUS - VIEW_LEFT);
        positions.set([x * S, (Math.random() * 2 - 1) * (BEAM_RADIUS + 40) * S, (Math.random() * 2 - 1) * 0.2], i * 3);
      }
      // Nebula 0,33: Bis Paket 18 dämpfte die Notlösung den violetten Schimmer der Nebula-Wolke
      // nicht mit; gain dämpft jetzt alles, der etwas höhere Wert hält die Helligkeit wie vorher.
      const c = cloud({ look, color: colors.pos, positions, reveal: false, layers: false, gain: { nebula: 0.33, stardust: 0.6, hologram: 7 }[look.id] });
      group.add(c);
      onFrame((t, dt) => c.update(t, dt));
      group.add(at(label({ look, text: 'positive Ladung, über das ganze Atom verteilt' }), 0, 0.02, 0));
    }

    // Massstab: 100 fm.
    const x0 = -0.7;
    const y0 = -(BEAM_RADIUS * S) - 0.1;
    group.add(line({ look, color: colors.neutral, points: [v3(x0, y0, 0), v3(x0 + 100 * S, y0, 0)] }));
    group.add(at(label({ look, text: '100 fm', kind: 'value' }), x0 + 50 * S, y0 + 0.01, 0));

    const flights = [];
    const speed = 420 * Math.sqrt(state.E / 5); // fm pro Sekunde im Bild, wächst mit der Wurzel der Energie
    let pending = 0;
    let chartDue = 0;

    function launch() {
      if (flights.length >= MAX_FLIGHTS) return;
      const result = trajectory({ Z: state.Z, E: state.E, model: state.model, b: randomImpact() });
      const p = result.points;
      if (p.length < 4) return;
      // Weg entlang der aufgezeichneten Punkte, für den Fortschritt der Spur.
      const s = new Float32Array(p.length / 2);
      for (let i = 1; i < s.length; i++) s[i] = s[i - 1] + Math.hypot(p[2 * i] - p[2 * i - 2], p[2 * i + 1] - p[2 * i - 1]);
      const strong = result.angle > STRONG.angle;
      // Nebula (breite Leuchtschläuche) und Sternenstaub (Perlen) überlagern sich stärker.
      const burst = TRACK_GAIN.burst * { nebula: 0.3, stardust: 0.6, hologram: 1 }[look.id];
      const gain = strong ? STRONG.gain : state.firing ? burst : TRACK_GAIN.single;
      const track = line({ look, color: colors.pos, points: trackPoints(p), gain });
      track.setProgress(0);
      const alpha = point({ look, color: colors.pos, size: look.id === 'hologram' ? 0.018 : 0.028 });
      at(alpha, p[0] * S, p[1] * S, 0);
      group.add(track, alpha);
      flights.push({ gen: state.gen, result, s, track, alpha, t: 0, fade: -1, gain, fadeTime: strong ? STRONG.fade : FADE });
    }
    state.launch = launch;

    onFrame((t, dt) => {
      dt = Math.min(dt, 0.1);
      if (state.firing) {
        pending += dt * RATE;
        while (pending >= 1) {
          launch();
          pending -= 1;
        }
      }
      let changed = false;
      for (let i = flights.length - 1; i >= 0; i--) {
        const f = flights[i];
        if (f.fade >= 0) {
          f.fade += dt;
          f.track.setGain(f.gain * Math.max(0, 1 - f.fade / f.fadeTime));
          if (f.fade >= f.fadeTime) {
            dispose(f.track);
            flights.splice(i, 1);
          }
          continue;
        }
        f.t += dt;
        const p = f.result.points;
        const last = p.length / 2 - 1;
        const k = (f.t * speed) / f.result.dt;
        if (k < last) {
          const i0 = Math.floor(k);
          const u = k - i0;
          f.alpha.position.set(
            (p[2 * i0] + (p[2 * i0 + 2] - p[2 * i0]) * u) * S,
            (p[2 * i0 + 1] + (p[2 * i0 + 3] - p[2 * i0 + 1]) * u) * S,
            0,
          );
          f.track.setProgress((f.s[i0] + (f.s[i0 + 1] - f.s[i0]) * u) / f.s[last]);
        } else {
          f.track.setProgress(1);
          dispose(f.alpha);
          f.fade = 0;
          if (f.gen === state.gen) {
            const deg = (f.result.angle * 180) / Math.PI;
            const st = state.stats;
            st.n++;
            if (deg > 90) st.over++;
            st.rMin = Math.min(st.rMin, f.result.rMin);
            st.bins[Math.min(BINS - 1, Math.floor(deg / 10))]++;
            changed = true;
          }
        }
      }
      chartDue -= dt;
      if (changed && chartDue <= 0) {
        state.refresh();
        chartDue = 0.2;
      }
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"><div class="kit-row k4-fire"></div></div>');

    function restart() {
      state.gen++;
      state.stats = freshStats();
      state.refresh();
    }

    const model = buttons({
      label: 'Modell',
      entries: [['kern', 'Kern'], ['thomson', 'Thomson']],
      value: state.model,
      onPick: (m) => {
        state.model = m;
        restart();
        rebuild();
      },
    });
    const element = buttons({
      label: 'Element der Folie',
      entries: Object.entries(ELEMENTS).map(([z, e]) => [Number(z), e.name]),
      value: state.Z,
      onPick: (z) => {
        state.Z = z;
        restart();
        rebuild();
      },
    });
    const energy = h('<div></div>');
    energy.append(slider({
      label: 'Energie der Alphateilchen',
      min: 2, max: 10, step: 0.5, value: state.E, unit: 'MeV',
      onInput: (e) => {
        state.E = e;
        restart();
        rebuild();
      },
    }));
    ui.prepend(model, element, energy);

    const single = button({ label: 'Einzeln', onClick: () => state.launch() });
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
    ui.querySelector('.k4-fire').append(single, fire, reset);
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    const chart = createChart();
    display.append(chart);
    state.refresh = () => {
      const st = state.stats;
      const nuc = state.model === 'kern';
      display.fill([
        ['Teilchen', de(st.n, 0)],
        ['über 90°', st.n ? `${de(st.over, 0)} (${de((100 * st.over) / st.n, 2)} %)` : '–'],
        ['kleinster Abstand', st.n && nuc ? `${de(st.rMin, 0)} fm` : '–'],
        ['zentraler Stoss', nuc ? `${de(contactDistance(state.Z, state.E), 0)} fm` : '–', 'physik'],
      ], nuc
        ? 'Nahaufnahme. In der echten Folie kommt nur etwa eines von 8000 Teilchen einem Kern so nah.'
        : 'Thomson-Modell: Die Ladung verteilt sich über ein Atom von 144 pm Radius, 480-mal breiter als der Strahl.');
      chart.draw(st, state.Z, state.E);
    };
    state.refresh();
    return display;
  },
});
