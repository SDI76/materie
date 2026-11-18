import * as THREE from 'three';
import { defineScene, cloud, point, buttons, hud } from '../../../../kit/index.js';
import { h } from '../../../../ui.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { path, text } from '../../05-quantenmechanik/scenes/lib/plot.js';
import { chart } from '../../06-atomkern/scenes/lib/chart.js';

// Veranschaulichung, keine Messdaten: eine Spiralscheibe aus Punkten, in 24 Ringen, die sich mit
// je eigener Winkelgeschwindigkeit drehen. Die Geschwindigkeit v im Abstand r kommt aus einer von
// zwei Modellkurven (ohne Zahlenwerte, auf 1 normiert):
// - «nur sichtbare Materie»: steigt, erreicht ein Maximum und fällt dann nach aussen ab wie
//   v ∝ 1/√r (Planeten um die Sonne),
// - «wie beobachtet»: steigt und bleibt nach aussen etwa gleich.
// Winkelgeschwindigkeit ω = v / r. Drei Leuchtpunkte (Sterne) laufen mit ihren Ringen mit.
// Das Diagramm in der Messwert-Anzeige zeigt beide Kurven, die gewählte hell.

const CAMERA = [0, 1.55, 2.7];
const R_MIN = 0.1;
const R_MAX = 1;
const R0 = 0.25; // Abstand, bei dem die Kurven umknicken
const RINGS = 24;
const SPIN = 1.2; // rad/s im Zentrum
const BULGE = 0.35; // Helligkeit der Mitte in Nebula

const vVisible = (x) => (x / Math.sqrt(1 + x ** 3)) / 0.727; // Maximum 1 bei x ≈ 1,26
const vObserved = (x) => x / Math.sqrt(1 + x * x);
const CURVES = { visible: vVisible, observed: vObserved };
const omega = (mode, r) => (SPIN * CURVES[mode](r / R0)) / (r / R0);

const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.6;

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { mode: 'observed' },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];

    // Ringe: Punktzahl nach Flächendichte exp(−r/0,35), Spiralarme plus gleichmässiger Anteil.
    const dr = (R_MAX - R_MIN) / RINGS;
    const ringGain = g({ nebula: 0.07, stardust: 0.6, hologram: 0.5 });
    const radii = Array.from({ length: RINGS }, (_, i) => R_MIN + (i + 0.5) * dr);
    const POINTS = g({ nebula: 2500, stardust: 9000, hologram: 9000 });
    const weights = radii.map((r) => Math.exp(-r / 0.35) * r);
    const sum = weights.reduce((a, b) => a + b, 0);
    // Nebula: Die weichen Punkte sind gross. Damit die Arme nicht zu einem hellen Fleck
    // verschmelzen, liegen sie dort enger, und die Scheibe zwischen den Armen leuchtet in der
    // gedämpften Farbe neutral statt nucleus. Dazu eine helle Mitte (Bulge).
    const spread = g({ nebula: 0.2, stardust: 0.3, hologram: 0.3 });
    const nucleus = new THREE.Color(colors.nucleus);
    const between = new THREE.Color(colors.neutral).multiplyScalar(0.8);
    const rings = radii.map((r, i) => {
      const n = Math.max(60, Math.round((POINTS * weights[i]) / sum));
      const pos = new Float32Array(n * 3);
      const tint = look.id === 'nebula' ? new Float32Array(n * 3) : undefined;
      for (let k = 0; k < n; k++) {
        const rr = r + (Math.random() - 0.5) * dr;
        const arm = Math.random() < 0.7;
        const phi = arm
          ? (Math.random() < 0.5 ? 0 : Math.PI) + 2.6 * Math.log(rr / 0.1) + gauss() * spread
          : Math.random() * Math.PI * 2;
        const thick = 0.015 + 0.08 * Math.exp(-rr / 0.12);
        pos.set([rr * Math.cos(phi), gauss() * thick, -rr * Math.sin(phi)], k * 3);
        tint?.set((arm || rr < 0.2 ? nucleus : between).toArray(), k * 3);
      }
      const c = cloud({ look, color: colors.nucleus, colors: tint, positions: pos, reveal: false, gain: ringGain });
      view.add(c);
      return { c, angle: 0, r };
    });

    let bulge = null;
    if (look.id === 'nebula') {
      const n = 700;
      const pos = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) pos.set([gauss() * 0.09, gauss() * 0.045, gauss() * 0.09], k * 3);
      bulge = cloud({ look, color: colors.nucleus, positions: pos, reveal: false, gain: BULGE });
      view.add(bulge);
    }

    // Drei Sterne bei r = 0,3, 0,6, 0,9
    const stars = [0.3, 0.6, 0.9].map((r) => {
      const p = point({ look, color: colors.accent, size: g({ nebula: 0.14, stardust: 0.16, hologram: 0.09 }), gain: g({ nebula: 1.2, stardust: 1.5, hologram: 1.2 }) });
      view.add(p);
      return { p, r, angle: 0 };
    });

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [1.1, 0.8], distance, 0.12);
      // Die Punkte behalten ihre Grösse, wenn place() die Scheibe verkleinert; dann liegen mehr
      // übereinander. Helligkeit mit dem Massstab senken (Nebula mit dem Quadrat), sonst brennt Nebula aus.
      const dim = Math.min(1, view.scale.x ** g({ nebula: 2, stardust: 1, hologram: 1 }));
      for (const ring of rings) {
        ring.angle += omega(state.mode, ring.r) * dt;
        ring.c.rotation.y = ring.angle;
        ring.c.setGain(ringGain * dim);
        ring.c.update(t, dt);
      }
      bulge?.setGain(BULGE * dim);
      for (const star of stars) {
        star.angle += omega(state.mode, star.r) * dt;
        star.p.position.set(star.r * Math.cos(star.angle), 0, -star.r * Math.sin(star.angle));
      }
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(buttons({
      label: 'Drehgeschwindigkeit',
      entries: [['visible', 'nur sichtbare Materie'], ['observed', 'wie beobachtet']],
      value: state.mode,
      onPick: (mode) => {
        state.mode = mode;
        state.refresh();
      },
    }));
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Darstellung', 'Veranschaulichung'],
      ['Zeigt', ''],
      ['Aussen', ''],
      ['Anteile', '5 % + 27 % (Stand 2026)', 'physik'],
    ], 'Modellkurven ohne Zahlenwerte, keine Messdaten.');
    display.classList.add('k4-hud');
    const plot = chart(300, 150, 'Umlaufgeschwindigkeit über dem Abstand vom Zentrum, zwei Modellkurven');
    display.append(plot);
    const P = { x0: 12, x1: 292, y0: 22, y1: 108 };
    const XMAX = R_MAX / R0;
    const X = (x) => P.x0 + (x / XMAX) * (P.x1 - P.x0);
    const Y = (v) => P.y1 - (v / 1.1) * (P.y1 - P.y0);
    const sample = (f) => {
      const xs = [];
      const ys = [];
      for (let i = 0; i <= 80; i++) {
        const x = (XMAX * i) / 80;
        xs.push(X(x));
        ys.push(Y(f(x)));
      }
      return path(xs, ys);
    };
    const dVisible = sample(vVisible);
    const dObserved = sample(vObserved);

    state.refresh = () => {
      const obs = state.mode === 'observed';
      plot.svg.innerHTML = `
        <line class="k6-axis" x1="${P.x0}" y1="${P.y1}" x2="${P.x1}" y2="${P.y1}" />
        <line class="k6-axis" x1="${P.x0}" y1="${P.y0 - 6}" x2="${P.x0}" y2="${P.y1}" />
        ${text(P.x0 + 6, P.y0 - 8, 'Geschwindigkeit', '', 'start')}
        ${text(P.x1, P.y1 + 18, 'Abstand vom Zentrum', '', 'end')}
        <path class="k6-curve" style="--c: var(--nucleus); ${obs ? 'stroke-dasharray: 4 3; opacity: 0.45; filter: none' : ''}" d="${dVisible}" />
        <path class="k6-curve" style="--c: var(--accent); ${obs ? '' : 'stroke-dasharray: 4 3; opacity: 0.45; filter: none'}" d="${dObserved}" />
        ${text(P.x1, Y(vObserved(XMAX)) - 7, 'wie beobachtet', 'k6-strong', 'end', `style="fill: ${obs ? 'var(--accent)' : 'var(--muted)'}"`)}
        ${text(P.x1, Y(vVisible(XMAX)) + 18, 'nur sichtbare Materie', 'k6-strong', 'end', `style="fill: ${obs ? 'var(--muted)' : 'var(--nucleus)'}"`)}`;
      display.set('Zeigt', obs ? 'wie beobachtet' : 'nur sichtbare Materie');
      display.set('Aussen', obs ? 'etwa gleich schnell' : 'langsamer');
    };
    state.refresh();
    return display;
  },
});
