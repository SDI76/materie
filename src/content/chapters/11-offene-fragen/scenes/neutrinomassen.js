import * as THREE from 'three';
import { defineScene, point, cloud, hud } from '../../../../kit/index.js';
import { de } from '../../../../ui.js';
import { at } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { path, text } from '../../05-quantenmechanik/scenes/lib/plot.js';
import { chart } from '../../06-atomkern/scenes/lib/chart.js';
import { tag } from '../../07-standardmodell/scenes/lib/tag.js';

// Veranschaulichung: ein Neutrino fliegt von links nach rechts und startet als Elektron-Neutrino.
// Seine Farbe ist die Mischung der drei Sortenfarben nach ihren Wahrscheinlichkeiten. Die
// Wahrscheinlichkeiten kommen aus einem Rechenmodell mit drei Zuständen verschiedener Masse
// (Mischmatrix aus drei Drehwinkeln, drei Phasen, die mit der Flugstrecke verschieden schnell
// laufen). Alle Werte darin sind frei gewählt, nicht gemessen: Sie sollen nur zeigen, dass die
// Sorte im Flug stetig wechselt und dass die drei Wahrscheinlichkeiten zusammen immer 1 ergeben.
// Sortenfarben: look.colors.flavors (CSS-Variablen --flavor-e, --flavor-mu, --flavor-tau).

const CAMERA = [0, 0.1, 3.2];
const X0 = -1.45;
const X1 = 1.45;
const FLY = 11; // Sekunden pro Flug
const PAUSE = 1.5;
const CYCLES = [0, 1.7, 5.2]; // Umläufe der drei Phasen über die ganze Strecke (frei gewählt)
const ANGLES = [0.6, 0.8, 0.15]; // Drehwinkel der Mischmatrix in rad (frei gewählt)
const NAMES = ['Elektron-Neutrino', 'Myon-Neutrino', 'Tau-Neutrino'];
const KEYS = ['e', 'mu', 'tau'];

// Mischmatrix U = R23 · R13 · R12, reell
function mixing() {
  const [a12, a23, a13] = ANGLES;
  const mul = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, v, k) => s + v * B[k][j], 0)));
  const c = Math.cos;
  const s = Math.sin;
  const r12 = [[c(a12), s(a12), 0], [-s(a12), c(a12), 0], [0, 0, 1]];
  const r13 = [[c(a13), 0, s(a13)], [0, 1, 0], [-s(a13), 0, c(a13)]];
  const r23 = [[1, 0, 0], [0, c(a23), s(a23)], [0, -s(a23), c(a23)]];
  return mul(r23, mul(r13, r12));
}
const U = mixing();

// Wahrscheinlichkeiten (Elektron, Myon, Tau) bei Strecke u von 0 bis 1, Start als Elektron-Neutrino.
function probabilities(u) {
  const out = [];
  for (let b = 0; b < 3; b++) {
    let re = 0;
    let im = 0;
    for (let k = 0; k < 3; k++) {
      const w = U[b][k] * U[0][k];
      const phase = -2 * Math.PI * CYCLES[k] * u;
      re += w * Math.cos(phase);
      im += w * Math.sin(phase);
    }
    out.push(re * re + im * im);
  }
  return out;
}

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },

  build({ look, colors, group, state, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];
    const flavor = KEYS.map((k) => new THREE.Color(colors.flavors[k]));
    const mix = (p) => {
      const c = new THREE.Color(0, 0, 0);
      p.forEach((w, i) => c.add(flavor[i].clone().multiplyScalar(w)));
      return c;
    };

    // Die ganze Strecke, in der Farbe der Mischung an jeder Stelle, gedämpft.
    const N = g({ nebula: 380, stardust: 1500, hologram: 900 });
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      pos.set([X0 + (X1 - X0) * u, (Math.random() - 0.5) * 0.06, (Math.random() - 0.5) * 0.06], i * 3);
      const c = mix(probabilities(u));
      col.set([c.r, c.g, c.b], i * 3);
    }
    const trail = cloud({ look, color: '#ffffff', positions: pos, colors: col, reveal: false, gain: g({ nebula: 0.7, stardust: 1.2, hologram: 1.8 }) });
    view.add(trail);

    // Das Neutrino
    const nu = point({ look, color: colors.flavors.e, size: g({ nebula: 0.34, stardust: 0.3, hologram: 0.16 }), gain: g({ nebula: 1, stardust: 1.5, hologram: 1.1 }) });
    view.add(nu);

    // Legende: die drei Sorten
    NAMES.forEach((name, i) => {
      const p = point({ look, color: colors.flavors[KEYS[i]], size: g({ nebula: 0.14, stardust: 0.14, hologram: 0.08 }), gain: g({ nebula: 1, stardust: 1.4, hologram: 1 }) });
      const x = (i - 1) * 1.15;
      view.add(at(p, x - 0.46, -0.52, 0));
      const l = tag({ text: name });
      l.center.set(0, 0.5);
      view.add(at(l, x - 0.36, -0.52, 0));
    });

    let clock = 0;
    let shown = -1;
    onFrame((t, dt, s) => {
      place(view, s, [1.7, 0.7], distance, 0.12);
      clock = (clock + Math.min(dt, 0.1)) % (FLY + PAUSE);
      const u = Math.min(1, clock / FLY);
      const p = probabilities(u);
      const c = mix(p);
      nu.material.uniforms.uColor.value.copy(c);
      nu.position.set(X0 + (X1 - X0) * u, 0, 0);
      state.u = u;
      state.p = p;
      trail.update(t, dt);
      state.refresh?.();
    });
  },

  hud({ state }) {
    const display = hud([
      ['Darstellung', 'Veranschaulichung'],
      ...NAMES.map((n) => [n, '']),
    ], 'Rechenmodell mit frei gewählten Werten.');
    display.classList.add('k4-hud');
    const plot = chart(300, 130, 'Wahrscheinlichkeit der drei Sorten über der Flugstrecke');
    display.append(plot);
    const P = { x0: 12, x1: 292, y0: 22, y1: 96 };
    const X = (u) => P.x0 + u * (P.x1 - P.x0);
    const Y = (v) => P.y1 - v * (P.y1 - P.y0);
    const curves = KEYS.map((k, i) => {
      const xs = [];
      const ys = [];
      for (let j = 0; j <= 160; j++) {
        const u = j / 160;
        xs.push(X(u));
        ys.push(Y(probabilities(u)[i]));
      }
      return `<path class="k6-curve" style="--c: var(--flavor-${k}); stroke-width: 1.8" d="${path(xs, ys)}" />`;
    }).join('');
    plot.svg.innerHTML = `
      <line class="k6-axis" x1="${P.x0}" y1="${P.y1}" x2="${P.x1}" y2="${P.y1}" />
      <line class="k6-axis" x1="${P.x0}" y1="${P.y0 - 4}" x2="${P.x0}" y2="${P.y1}" />
      ${text(P.x0 + 6, P.y0 - 8, 'Wahrscheinlichkeit', '', 'start')}
      ${text(P.x1, P.y1 + 18, 'Flugstrecke', '', 'end')}
      ${curves}
      <line class="k6-dash" style="--c: var(--text)" id="k11-marker" x1="${P.x0}" y1="${P.y0}" x2="${P.x0}" y2="${P.y1}" />`;
    const marker = plot.svg.querySelector('#k11-marker');
    let last = '';
    state.refresh = () => {
      const x = X(state.u).toFixed(1);
      marker.setAttribute('x1', x);
      marker.setAttribute('x2', x);
      const key = state.p.map((v) => Math.round(v * 100)).join();
      if (key === last) return;
      last = key;
      NAMES.forEach((n, i) => display.set(n, `${de(state.p[i] * 100, 0)} %`));
    };
    state.u = 0;
    state.p = probabilities(0);
    state.refresh();
    return display;
  },
});
