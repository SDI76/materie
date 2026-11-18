import * as THREE from 'three';
import { defineScene, body, point, line, surface, label, slider, buttons, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { v3 } from '../../../../kit/parts.js';
import { place } from '../../../../kit/fit.js';

// Rastertunnelmikroskop. Links die Probe: eine Lage Atome im Sechseckgitter mit dem Atomabstand
// von Gold (0,29 nm = Durchmesser des Goldatoms, FAKTEN.md). Darüber die Spitze, die in fester
// Höhe Zeile für Zeile fährt. Rechts baut sich das Bild als Höhenkarte (surface) auf.
//
// Tunnelstrom I ∝ e^(−2κd) mit d = Abstand der Spitze von der Elektronendichte der Oberfläche.
// κ ist so gewählt, dass ein Zehntel Nanometer mehr Abstand den Strom auf ein Zehntel senkt
// (Paket 13): e^(−2κ · 0,1 nm) = 0,1, also κ = ln 10 / 0,2 nm = 11,5 pro nm. Eine Austrittsarbeit
// der Spitze steht nicht in FAKTEN.md und wird nicht gebraucht.
// Die Oberfläche der Elektronendichte: Glocken um jedes Atom (Modellwerte: Breite 0,08 nm, Mulden
// rund 0,05 nm tief), ein Fremdatom ragt rund 0,1 nm heraus. Die Höhenkarte zeigt log₁₀ des
// Stroms über drei Zehnerpotenzen; Höchstwert ist der Strom beim kleinsten erlaubten Abstand.

const KAPPA = Math.LN10 / 0.2; // pro nm
const A = 0.29; // Atomabstand, nm
const GAP_MIN = 0.18; // nm; darunter stösst die Spitze an (Modellwert)
const LOG_RANGE = 3; // Zehnerpotenzen in der Höhenkarte
const S = 0.5; // Szeneneinheiten pro nm
const ROWS = 10;
const COLS = 10;
const SCAN = 2.0; // Kantenlänge des abgetasteten Felds, nm
const RES = 48; // Bildpunkte pro Zeile
const SCAN_SECONDS = 12;
const SAMPLE_X = -0.78; // Lage der Probe und des Bilds im Bild
const IMAGE_X = 0.78;
const IMAGE_H = 0.42; // Höhe des Bilds bei vollem Strom
const CAMERA = [0, 1.75, 1.75];

const PROBES = {
  lattice: 'Gitter',
  vacancy: 'mit Fehlstelle',
  adatom: 'mit Fremdatom',
};

// Atome des Gitters (nm, Mitte im Ursprung), ohne Fehlstelle.
function latticeSites() {
  const sites = [];
  const dz = (A * Math.sqrt(3)) / 2;
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) sites.push([(i + (j % 2) * 0.5 - (COLS - 0.5) / 2) * A, (j - (ROWS - 1) / 2) * dz]);
  }
  return sites;
}

// Höhe der Elektronendichte über der Ebene der Atomspitzen (nm), für eine Probe.
function heightField(probe) {
  let sites = latticeSites();
  const nearest = (x, z) => sites.reduce((b, s) => (Math.hypot(s[0] - x, s[1] - z) < Math.hypot(b[0] - x, b[1] - z) ? s : b));
  const vac = nearest(0.1, 0.05);
  if (probe === 'vacancy') sites = sites.filter((s) => s !== vac);
  // Fremdatom in einer Mulde zwischen drei Atomen
  const [ax, az] = [vac[0] + A / 2, vac[1] + A / (2 * Math.sqrt(3))];
  const s2 = 2 * 0.08 * 0.08;
  const fn = (x, z) => {
    let sum = 0;
    for (const [sx, sz] of sites) {
      const dx = x - sx;
      const dz = z - sz;
      const r2 = dx * dx + dz * dz;
      if (r2 < 0.16) sum += Math.exp(-r2 / s2);
    }
    let y = 0.08 * Math.min(1, sum) - 0.08;
    if (probe === 'adatom') y += 0.15 * Math.exp(-((x - ax) ** 2 + (z - az) ** 2) / (2 * 0.09 * 0.09));
    return y;
  };
  return { fn, sites, vac, adatom: probe === 'adatom' ? [ax, az] : null };
}

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { probe: 'lattice', d: 0.3, scanning: false, k: 0, crashed: false, image: null, current: 0, pos: [-SCAN / 2, -SCAN / 2] },

  build({ look, colors, group, state, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];
    const field = heightField(state.probe);
    state.image ??= new Float32Array(RES * RES).fill(NaN);

    // --- Probe ---
    const sample = new THREE.Group();
    sample.position.x = SAMPLE_X;
    view.add(sample);
    const rAtom = A * g({ nebula: 0.33, stardust: 0.42, hologram: 0.42 }) * S;
    for (const [x, z] of field.sites) {
      const b = body({ look, color: colors.elements.other, radius: rAtom, gain: g({ nebula: 0.45, stardust: 0.7, hologram: 0.6 }) });
      b.position.set(x * S, -rAtom, z * S);
      sample.add(b);
    }
    if (field.adatom) {
      // In Nebula liegt Natrium (orange) nah an den übrigen Atomen (gelb): dort heller.
      const b = body({ look, color: colors.elements.Na, radius: rAtom * 0.85, gain: g({ nebula: 1.4, stardust: 1, hologram: 0.9 }) });
      b.position.set(field.adatom[0] * S, 0.1 * S - rAtom * 0.85, field.adatom[1] * S);
      sample.add(b);
      const t = label({ look, text: 'Fremdatom' });
      t.position.set(field.adatom[0] * S, 0.1 * S + rAtom, field.adatom[1] * S); // über dem Atom, nicht davor
      sample.add(t);
    }
    // Rahmen des abgetasteten Felds
    const half = (SCAN / 2) * S;
    const frame = (x0, y) => line({ look, color: colors.neutral, points: [v3(x0 - half, y, -half), v3(x0 + half, y, -half), v3(x0 + half, y, half), v3(x0 - half, y, half)], closed: true, smooth: false, gain: g({ nebula: 0.2, stardust: 0.45, hologram: 0.4 }) });
    sample.add(frame(0, 0.002));

    // --- Spitze ---
    const tip = new THREE.Group();
    sample.add(tip);
    const tipH = 0.55;
    const corners = [[1, 0], [-0.5, 0.87], [-0.5, -0.87]].map(([a, b]) => v3(a * 0.09, tipH, b * 0.09));
    const tipGain = g({ nebula: 0.4, stardust: 0.8, hologram: 0.8 });
    for (const c of corners) tip.add(line({ look, color: colors.neutral, points: [v3(0, 0, 0), c], smooth: false, gain: tipGain }));
    tip.add(line({ look, color: colors.neutral, points: corners, closed: true, smooth: false, gain: tipGain * 0.8 }));
    const spark = point({ look, color: colors.neg, size: g({ nebula: 0.09, stardust: 0.07, hologram: 0.05 }), gain: 0 });
    sample.add(spark);
    const warn = label({ look, text: 'Spitze stösst an', gain: 0 });
    sample.add(warn);

    // --- Bild ---
    const imageAt = (x, z) => {
      // x, z in Szeneneinheiten um die Mitte des Bilds; Bildpunkt aus dem Speicher
      const i = Math.round(((x / (2 * half)) + 0.5) * (RES - 1));
      const j = Math.round(((z / (2 * half)) + 0.5) * (RES - 1));
      if (i < 0 || j < 0 || i >= RES || j >= RES) return 0;
      const v = state.image[j * RES + i];
      return Number.isNaN(v) ? 0 : v * IMAGE_H;
    };
    const img = surface({ look, color: colors.neg, size: 2 * half, resolution: RES, height: imageAt, gain: g({ nebula: 0.6, stardust: 1, hologram: 0.9 }) });
    img.position.x = IMAGE_X;
    view.add(img, frame(IMAGE_X, 0));
    const tags = [
      [label({ look, text: 'Probe' }), SAMPLE_X, -0.05, half + 0.18],
      [label({ look, text: 'Bild: Tunnelstrom' }), IMAGE_X, -0.05, half + 0.18],
    ];
    for (const [t, x, y, z] of tags) {
      t.position.set(x, y, z);
      view.add(t);
    }

    // Strom an einer Stelle (nm) bei der Höhe d der Spitze über den Atomspitzen, relativ zum
    // Höchstwert (Abstand GAP_MIN).
    const gapAt = (x, z) => state.d - field.fn(x, z);
    const currentAt = (x, z) => Math.exp(-2 * KAPPA * (gapAt(x, z) - GAP_MIN));
    state.currentAt = currentAt;

    function crash() {
      state.crashed = true;
      state.scanning = false;
      state.refresh?.();
    }

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [1.55, 0.7], distance, 0.12);
      if (state.scanning) {
        // Bildpunkte pro Bild, damit ein ganzes Bild rund SCAN_SECONDS dauert
        let n = Math.max(1, Math.round((RES * RES * dt) / SCAN_SECONDS));
        while (n-- > 0 && state.k < RES * RES) {
          const i = state.k % RES;
          const j = Math.floor(state.k / RES);
          const x = (i / (RES - 1) - 0.5) * SCAN;
          const z = (j / (RES - 1) - 0.5) * SCAN;
          state.pos = [x, z];
          if (gapAt(x, z) < GAP_MIN) {
            crash();
            break;
          }
          const I = currentAt(x, z) * (1 + 0.03 * (Math.random() * 2 - 1));
          state.current = I;
          state.image[state.k] = Math.max(0, Math.min(1, (Math.log10(I) + LOG_RANGE) / LOG_RANGE));
          state.k++;
        }
        if (state.k >= RES * RES) {
          state.scanning = false;
          state.refresh?.();
        }
        img.update(t);
      } else {
        const [x, z] = state.pos;
        if (!state.crashed && gapAt(x, z) < GAP_MIN) crash();
        state.current = state.crashed ? 0 : currentAt(x, z);
      }
      const [x, z] = state.pos;
      const y = (state.d + (state.crashed ? -0.12 : 0)) * S;
      tip.position.set(x * S, y, z * S);
      spark.position.set(x * S, y * 0.5, z * S);
      // Helligkeit des Funkens auf derselben logarithmischen Skala wie die Höhenkarte
      const level = state.crashed ? 0 : Math.max(0, Math.min(1, (Math.log10(state.current) + LOG_RANGE) / LOG_RANGE));
      spark.setGain(g({ nebula: 1, stardust: 1.3, hologram: 1.1 }) * level);
      warn.position.set(x * S, y + tipH + 0.08, z * S);
      warn.setGain(state.crashed ? 1 : 0);
      state.show?.();
    });
    img.update(0);
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    const start = button({
      label: 'Abtasten',
      onClick: () => {
        state.image = new Float32Array(RES * RES).fill(NaN);
        state.k = 0;
        state.crashed = false;
        state.scanning = true;
        state.refresh();
      },
    });
    ui.append(
      buttons({
        label: 'Probe',
        entries: Object.entries(PROBES),
        value: state.probe,
        onPick: (p) => {
          state.probe = p;
          state.image = new Float32Array(RES * RES).fill(NaN);
          state.k = 0;
          state.scanning = false;
          state.crashed = false;
          state.pos = [-SCAN / 2, -SCAN / 2];
          rebuild();
          state.refresh();
        },
      }),
      slider({
        label: 'Abstand der Spitze',
        min: 0.15, max: 1, step: 0.05, value: state.d, unit: 'nm',
        onInput: (v) => {
          state.d = v;
          if (state.crashed && !state.scanning) state.crashed = false;
          state.refresh();
        },
      }),
      start,
    );
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Tunnelstrom', ''],
      ['Position', ''],
      ['Abstand', ''],
      ['Zustand', ''],
      ['κ', `${de(KAPPA, 1)} pro nm`, 'physik'],
    ], 'Strom bezogen auf den Höchstwert kurz vor dem Anstossen.');
    display.classList.add('k4-hud');
    let last = 0;
    state.show = () => {
      const now = performance.now();
      if (now - last < 100) return;
      last = now;
      const I = state.current;
      display.set('Tunnelstrom', state.crashed ? '–' : I >= 0.01 ? `${de(I * 100, 1)} %` : I >= 1e-5 ? `${de(I * 100, 4)} %` : 'unter 0,001 %');
      display.set('Position', `x ${de(state.pos[0] + SCAN / 2, 2)} nm · y ${de(state.pos[1] + SCAN / 2, 2)} nm`);
    };
    state.refresh = () => {
      display.set('Abstand', `${de(state.d, 2)} nm über den Atomen`);
      display.set('Zustand', state.crashed ? 'Spitze stösst an: Abbruch' : state.scanning ? 'tastet ab' : state.k >= RES * RES ? 'Bild fertig' : 'bereit');
      state.show();
    };
    state.refresh();
    return display;
  },
});
