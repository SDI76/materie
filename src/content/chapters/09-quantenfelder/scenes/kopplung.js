import * as THREE from 'three';
import { defineScene, dispose, line, circle, slider, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { v3 } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { tag } from '../../07-standardmodell/scenes/lib/tag.js';
import { field } from './lib/field.js';
import { packet, encounter } from './lib/physics.js';

// Oben das Elektron-Feld, unten das Photon-Feld. Zwei Anregungen im oberen Feld laufen aufeinander
// zu, seitlich etwas versetzt. Jede trägt im unteren Feld eine Mulde mit sich, deren Tiefe mit der
// Kopplung wächst. Die Bahnen sind vorab gerechnet (encounter in lib/physics.js): abstossende
// Lageenergie g² K / √(r² + a²); bei g = 0 laufen beide geradeaus. Leuchtende Spuren zeichnen die
// Bahnen nach, schwache gerade Linien zeigen den Weg ohne Kopplung.

const CAMERA = [0, 1.75, 3.3];
const SIZE = 2.7;
const UP = 0.62; // Höhe des Elektron-Felds
const DOWN = -0.62; // Höhe des Photon-Felds
const WAVE = { amp: 0.12, sigma: 0.15, k: 30 };
const MEET = { b: 0.36, x0: 1.15, v: 0.32, K: 0.1, a: 0.25 };
const STEP = 1 / 240; // Zeitschritt der vorab gerechneten Bahnen
const WELL = 0.24; // Tiefe der Mulde bei voller Kopplung
const WIDTH = 0.2; // Breite der Mulde im Bild
const PAUSE = 1.2; // Sekunden zwischen zwei Durchgängen

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { g: 0.6 },

  build({ look, colors, group, state, onFrame, onDispose }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const gg = (v) => v[look.id];

    const A = { x: 0, z: 0, ux: 1, uz: 0 };
    const B = { x: 0, z: 0, ux: -1, uz: 0 };
    const upper = field({
      look, color: colors.lepton, size: SIZE, resolution: 96, range: WAVE.amp * 1.1,
      height: (x, z) => packet(A, x, z, WAVE) + packet(B, x, z, WAVE),
      gain: gg({ nebula: 0.75, stardust: 1.2, hologram: 0.9 }),
    });
    upper.position.y = UP;
    const well = (x, z, p) => 1 / Math.sqrt(((x - p.x) ** 2 + (z - p.z) ** 2) / (WIDTH * WIDTH) + 1);
    const lower = field({
      look, color: colors.boson, size: SIZE, resolution: 96, range: WELL,
      height: (x, z) => -state.g * WELL * (well(x, z, A) + well(x, z, B) - 0.25),
      gain: gg({ nebula: 1.0, stardust: 1.15, hologram: 0.85 }),
    });
    lower.position.y = DOWN;
    view.add(upper, lower);

    const tags = [
      [tag({ text: 'Elektron-Feld', kind: 'name', gain: 0.85 }), UP],
      [tag({ text: 'Photon-Feld', kind: 'name', gain: 0.85 }), DOWN],
    ];
    for (const [t, y] of tags) {
      t.position.set(-SIZE * 0.42, y + 0.02, SIZE * 0.12);
      view.add(t);
    }

    // Senkrechte Verbindung von jeder Anregung zu ihrer Mulde
    const links = [A, B].map(() => {
      const l = line({ look, color: colors.neutral, points: [v3(0, UP, 0), v3(0, DOWN, 0)], smooth: false, gain: gg({ nebula: 0.25, stardust: 0.45, hologram: 0.35 }) });
      view.add(l);
      return l;
    });

    // Ringe um jede Mulde, damit man sie auch in Nebula sieht (dort leuchten nur Berge hell).
    // Ihre Helligkeit folgt der Kopplung; bei null sind sie weg.
    const ringGain = gg({ nebula: 0.55, stardust: 0.8, hologram: 0.7 });
    const rings = [A, B].map(() => {
      const r = new THREE.Group();
      r.add(line({ look, color: colors.boson, points: circle(WIDTH * 0.9, 'xz', 64), closed: true }));
      r.add(line({ look, color: colors.boson, points: circle(WIDTH * 1.9, 'xz', 96), closed: true }));
      view.add(r);
      return r;
    });
    const showRings = () => {
      const k = ringGain * Math.min(1, state.g * 1.6);
      for (const r of rings) {
        r.visible = state.g > 0;
        r.children[0].setGain(k);
        r.children[1].setGain(k * 0.4);
      }
    };

    // Gerade Wege ohne Kopplung, fest
    const guideGain = gg({ nebula: 0.07, stardust: 0.3, hologram: 0.22 });
    for (const s of [1, -1]) {
      view.add(line({ look, color: colors.neutral, points: [v3(-MEET.x0, UP + 0.004, (s * MEET.b) / 2), v3(MEET.x0, UP + 0.004, (s * MEET.b) / 2)], smooth: false, gain: guideGain }));
    }

    // Ein Durchgang: Bahnen rechnen, Spuren bauen
    let run = null;
    let trails = [];
    const trailGain = gg({ nebula: 0.4, stardust: 0.9, hologram: 0.8 });
    function start() {
      for (const t of trails) dispose(t);
      const r = encounter({ ...MEET, g: state.g, dt: STEP });
      const toPoints = (path) => {
        const pts = [];
        const every = Math.max(1, Math.floor(path.length / 120));
        for (let i = 0; i < path.length; i += every) pts.push(v3(path[i][0], UP + 0.006, path[i][1]));
        pts.push(v3(path.at(-1)[0], UP + 0.006, path.at(-1)[1]));
        return pts;
      };
      trails = [r.pathA, r.pathB].map((p) => {
        const l = line({ look, color: colors.lepton, points: toPoints(p), width: 0.9, gain: trailGain });
        l.setProgress(0);
        view.add(l);
        return l;
      });
      run = { ...r, time: 0 };
      showRings();
      state.show?.(r.angle);
    }
    state.restart = start;
    start();
    onDispose(() => { state.restart = null; });

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [1.4, 1.2], distance, 0.1);
      run.time += dt;
      const n = run.pathA.length;
      const i = Math.min(n - 1, Math.floor(run.time / STEP));
      const u = i / (n - 1);
      const set = (p, path) => {
        const [x, z] = path[i];
        const [x1, z1] = path[Math.min(n - 1, i + 1)];
        const [x0, z0] = path[Math.max(0, i - 1)];
        const len = Math.hypot(x1 - x0, z1 - z0) || 1;
        Object.assign(p, { x, z, ux: (x1 - x0) / len, uz: (z1 - z0) / len });
      };
      set(A, run.pathA);
      set(B, run.pathB);
      for (const tr of trails) tr.setProgress(u);
      links[0].position.set(A.x, 0, A.z);
      links[1].position.set(B.x, 0, B.z);
      // Ringe auf der Höhe des Muldenrands
      const depth = -state.g * WELL * (1 / Math.sqrt(0.81 + 1) - 0.25);
      rings[0].position.set(A.x, DOWN + depth, A.z);
      rings[1].position.set(B.x, DOWN + depth, B.z);
      upper.update(t);
      lower.update(t);
      if (run.time > (n - 1) * STEP + PAUSE) start();
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(slider({
      label: 'Kopplung', min: 0, max: 1, step: 0.05, value: state.g,
      format: (v) => (v === 0 ? '0 (keine)' : de(v, 2)),
      onInput: (v) => {
        state.g = v;
        state.restart?.();
      },
    }));
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Kopplung', ''],
      ['Ablenkung', ''],
      ['Wechselwirkung', ''],
      ['Elektromagnetisch', 'α = 1/137', 'physik'],
    ], 'Kopplung im Bild relativ, nicht massstäblich.');
    display.classList.add('k4-hud');
    state.show = (angle) => {
      display.set('Kopplung', state.g === 0 ? '0 (keine)' : de(state.g, 2));
      display.set('Ablenkung', `${de(angle, 1)}°`);
      display.set('Wechselwirkung', state.g === 0 ? 'keine' : 'Abstossung');
    };
    return display;
  },
});
