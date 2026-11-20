import * as THREE from 'three';
import { defineScene, line, slider, button, hud, label } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { v3 } from '../../../../kit/parts.js';
import { place } from '../../../../kit/fit.js';
import { field } from './lib/field.js';

// Das Photon-Feld ohne ein einziges Teilchen. Es zittert: Überlagerung vieler Schwingungen mit
// zufälliger Phase, eine pro Wellenlänge und Richtung, jede mit der kleinsten möglichen Auslenkung
// (proportional zu 1/√k, wie bei der Nullpunktsenergie hf/2 einer Schwingung). Ohne Vergrösserung
// ist davon nichts zu sehen.
// Platten: Zwischen den Wänden bei x = ±D haben nur Schwingungen Platz, die an beiden Wänden null
// sind; die langen Wellen quer zu den Platten fehlen. Aussen bleiben alle, nur an der Wand selbst
// ist das Feld null. Die Anzeige misst die Unruhe innen und aussen am Feld selbst.

const CAMERA = [0, 1.45, 2.9];
const SIZE = 3;
const RES = 110;
const D = 0.3; // halber Abstand der Platten
const C = 0.12; // Laufgeschwindigkeit der Wellen im Bild (stark verlangsamt)
const RMS = 5e-5; // mittlere Auslenkung ohne Vergrösserung
const RANGE = 0.07; // Auslenkung, die in der Farbe als «voll» gilt
const LAMBDA = [0.18, 2.4]; // kürzeste und längste Welle im Bild
const PLATE = { z: 0.85, y0: -0.18, y1: 0.42 };

const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const wavelength = () => LAMBDA[0] * (LAMBDA[1] / LAMBDA[0]) ** Math.random();

// Freie Schwingungen in alle Richtungen.
function freeModes(n) {
  return Array.from({ length: n }, () => {
    const k = (2 * Math.PI) / wavelength();
    const a = Math.random() * Math.PI * 2;
    return { kx: k * Math.cos(a), kz: k * Math.sin(a), w: C * k, phase: Math.random() * Math.PI * 2, amp: gauss() / Math.sqrt(k) };
  });
}

// Stehende Schwingungen zwischen den Platten: sin(nπ(x + D)/(2D)), an beiden Wänden null.
function boxModes(n) {
  return Array.from({ length: n }, (_, i) => {
    const kx = ((1 + (i % 4)) * Math.PI) / (2 * D);
    const kz = ((2 * Math.PI) / wavelength()) * (Math.random() < 0.5 ? -1 : 1);
    const k = Math.hypot(kx, kz);
    return { kx, kz, w: C * k, phase: Math.random() * Math.PI * 2, amp: gauss() / Math.sqrt(k) };
  });
}

const free = (modes, x, z, t) => {
  let y = 0;
  for (const m of modes) y += m.amp * Math.cos(m.kx * x + m.kz * z - m.w * t + m.phase);
  return y;
};
const boxed = (modes, x, z, t) => {
  let y = 0;
  for (const m of modes) y += m.amp * Math.sin(m.kx * (x + D)) * Math.cos(m.kz * z - m.w * t + m.phase);
  return y;
};

// Dasselbe für die Gitterpunkte der Fläche, schnell: cos(a + b) = cos a cos b − sin a sin b trennt
// x und z. Pro Bild werden die Faktoren für jede Spalte und Zeile einmal gerechnet (prepare), die
// Höhe eines Gitterpunkts ist dann eine Summe von Produkten.
function grid(modes, boxedModes) {
  const n = RES;
  const step = SIZE / (n - 1);
  const at = (v) => Math.round((v + SIZE / 2) / step);
  const M = modes.length;
  const B = boxedModes.length;
  const cx = new Float32Array(M * n), sx = new Float32Array(M * n), cz = new Float32Array(M * n), sz = new Float32Array(M * n);
  const bx = new Float32Array(B * n), bz = new Float32Array(B * n);
  for (let m = 0; m < B; m++) for (let i = 0; i < n; i++) bx[m * n + i] = boxedModes[m].amp * Math.sin(boxedModes[m].kx * (i * step - SIZE / 2 + D));
  return {
    prepare(t) {
      for (let m = 0; m < M; m++) {
        const q = modes[m];
        const c = q.phase - q.w * t;
        for (let i = 0; i < n; i++) {
          const v = i * step - SIZE / 2;
          cx[m * n + i] = q.amp * Math.cos(q.kx * v + c);
          sx[m * n + i] = q.amp * Math.sin(q.kx * v + c);
          cz[m * n + i] = Math.cos(q.kz * v);
          sz[m * n + i] = Math.sin(q.kz * v);
        }
      }
      for (let m = 0; m < B; m++) {
        const q = boxedModes[m];
        const c = q.phase - q.w * t;
        for (let j = 0; j < n; j++) bz[m * n + j] = Math.cos(q.kz * (j * step - SIZE / 2) + c);
      }
    },
    free(x, z) {
      const i = at(x);
      const j = at(z);
      let y = 0;
      for (let m = 0; m < M; m++) y += cx[m * n + i] * cz[m * n + j] - sx[m * n + i] * sz[m * n + j];
      return y;
    },
    boxed(x, z) {
      const i = at(x);
      const j = at(z);
      let y = 0;
      for (let m = 0; m < B; m++) y += bx[m * n + i] * bz[m * n + j];
      return y;
    },
  };
}

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { zoom: 2.5, plates: false },

  build({ look, colors, group, state, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];

    const outside = freeModes(40);
    const inside = boxModes(16);
    // Ohne Platten: nur die freien Schwingungen. Mit Platten: aussen die freien, an der Wand auf
    // null gezogen, innen die stehenden.
    const shape = (f, b) => (x, z, t) => {
      if (!state.plates) return f(x, z, t);
      const d = Math.abs(x) - D;
      if (d < 0) return b(x, z, t);
      return f(x, z, t) * (1 - Math.exp(-((d / 0.1) ** 2)));
    };
    const raw = shape((x, z, t) => free(outside, x, z, t), (x, z, t) => boxed(inside, x, z, t));
    const fast = grid(outside, inside);
    const onGrid = shape(fast.free, fast.boxed);
    // Auf die gewünschte mittlere Auslenkung bringen (gemessen ohne Platten).
    let sum = 0;
    let count = 0;
    for (let i = 0; i < 400; i++) {
      const y = free(outside, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, Math.random() * 40);
      sum += y * y;
      count++;
    }
    const norm = RMS / Math.sqrt(sum / count);
    let scale = 0;
    const surf = field({
      look, color: colors.boson, size: SIZE, resolution: RES, range: RANGE,
      height: (x, z) => onGrid(x, z) * scale,
      // Nebula: Dunkles Gold wirkt braun; heller liest sich das Feld als goldenes Leuchten.
      gain: g({ nebula: 1.4, stardust: 1.2, hologram: 0.95 }),
    });
    view.add(surf);

    const name = label({ text: 'Photon-Feld, ohne Teilchen', kind: 'name', gain: 0.85 });
    name.position.set(0, 0.02, SIZE * 0.37);
    view.add(name);

    // Platten und Pfeile für den Druck von aussen
    const plates = new THREE.Group();
    const lineGain = g({ nebula: 0.55, stardust: 0.8, hologram: 0.75 });
    for (const s of [-1, 1]) {
      const x = s * D;
      const { z, y0, y1 } = PLATE;
      plates.add(line({ look, color: colors.neutral, points: [v3(x, y0, -z), v3(x, y1, -z), v3(x, y1, z), v3(x, y0, z)], closed: true, smooth: false, gain: lineGain }));
      for (const y of [y0 + 0.15, y0 + 0.3, y0 + 0.45]) {
        plates.add(line({ look, color: colors.neutral, points: [v3(x, y, -z), v3(x, y, z)], smooth: false, gain: lineGain * 0.45 }));
      }
      // Pfeil von aussen zur Platte
      const y = 0.5;
      const tip = x + s * 0.05;
      const tail = x + s * 0.62;
      const arrowGain = g({ nebula: 1, stardust: 1.2, hologram: 1.1 });
      plates.add(line({ look, color: colors.neutral, points: [v3(tail, y, 0), v3(tip, y, 0)], smooth: false, width: 1.6, gain: arrowGain }));
      plates.add(line({ look, color: colors.neutral, points: [v3(tip + s * 0.09, y + 0.06, 0), v3(tip, y, 0), v3(tip + s * 0.09, y - 0.06, 0)], smooth: false, width: 1.6, gain: arrowGain }));
    }
    const press = label({ text: 'Druck von aussen', kind: 'name', gain: 0.85 });
    press.position.set(D + 0.4, 0.58, 0);
    plates.add(press);
    plates.visible = state.plates;
    view.add(plates);

    // Unruhe innen und aussen, gemittelt über einige Sekunden (am Feld ohne Vergrösserung).
    const probesIn = [];
    const probesOut = [];
    for (let i = 0; i < 60; i++) {
      const z = (Math.random() - 0.5) * 1.6;
      probesIn.push([(Math.random() - 0.5) * 2 * D * 0.8, z]);
      const s = Math.random() < 0.5 ? -1 : 1;
      probesOut.push([s * (D + 0.25 + Math.random() * 0.75), z]);
    }
    const mean = { in: 0, out: 0 };
    let clock = 0;

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [1.45, 0.85], distance, 0.12);
      // Unter 900 px ist das Bild klein; die Etiketten würden Platten und Fläche verdecken.
      name.visible = press.visible = window.innerWidth > 900;
      fast.prepare(t);
      scale = norm * 10 ** state.zoom;
      surf.update(t);
      clock += dt;
      if (state.plates && clock > 0.1) {
        clock = 0;
        const ms = (list) => list.reduce((a, [x, z]) => a + raw(x, z, t) ** 2, 0) / list.length;
        mean.in = mean.in * 0.97 + ms(probesIn) * 0.03;
        mean.out = mean.out * 0.97 + ms(probesOut) * 0.03;
        state.show?.(Math.sqrt(mean.in / mean.out));
      }
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(slider({
      label: 'Vergrösserung', min: 0, max: 3, step: 0.1, value: state.zoom, unit: '×',
      format: (v) => de(10 ** v, 0),
      onInput: (v) => {
        state.zoom = v;
        state.refresh();
      },
    }));
    const plates = button({
      label: 'Platten',
      toggle: true,
      onClick: (on) => {
        state.plates = on;
        state.refresh();
        rebuild();
      },
    });
    plates.set(state.plates);
    ui.append(plates);
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    let ratio = null;
    state.refresh = () => {
      ratio = null;
      display.fill([
        ['Teilchen', '0'],
        ['Vergrösserung', `${de(10 ** state.zoom, 0)} ×`],
        ['Platten', state.plates ? 'ein' : 'aus'],
        ...(state.plates ? [['Unruhe innen', 'wird gemessen …'], ['Druck', 'von aussen grösser']] : []),
        ['Vorhersage', 'Casimir 1948', 'physik'],
        ['Messung', 'Lamoreaux 1997', 'physik'],
      ], 'Zittern stark verlangsamt.');
    };
    state.show = (r) => {
      if (!state.plates) return;
      if (ratio !== null && Math.abs(r - ratio) < 0.005) return;
      ratio = r;
      display.set('Unruhe innen', `${de(r * 100, 0)} % von aussen`);
    };
    state.refresh();
    return display;
  },
});
