import * as THREE from 'three';
import { defineScene, point, line, label, dispose, buttons, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { at, v3 } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from './lib/place.js';
import { hits } from './lib/hits.js';

// Stern-Gerlach-Versuch: Silberatome fliegen aus einem Ofen zwischen den Polen eines Magneten
// hindurch auf einen Schirm. «Erwartung»: kleine Magnete mit beliebiger Ausrichtung, jede
// Ablenkung zwischen ganz oben und ganz unten ist gleich häufig, ein verschmierter Streifen.
// «Messung»: nur zwei Ablenkungen, zwei getrennte Flecken. Die Ablenkung ist stark übertrieben.
//
// Der Strahl läuft längs x von links nach rechts; die Kamera schaut schräg von vorn links auf den
// Schirm.

const XO = -1.3; // Ofen
const XM = [-0.55, 0.25]; // Magnet
const XC = 1.05; // Schirm
const Y0 = 0.22; // Ablenkung auf dem Schirm
const BEAM = 0.1; // halbe Breite des Strahls (quer)
const SPEED = 1.15; // Einheiten pro Sekunde
const RATE = 40; // Atome pro Sekunde
const MAX = 6000;
const CAMERA = [-1.25, 0.5, 2.7];
// Ablenkung längs des Wegs: Parabel im Magneten, danach gerade, auf dem Schirm genau Y0.
const LM = XM[1] - XM[0];
const A = Y0 / (LM * LM + 2 * LM * (XC - XM[1]));
function deflection(x) {
  if (x <= XM[0]) return 0;
  if (x <= XM[1]) return A * (x - XM[0]) ** 2;
  return A * (LM * LM + 2 * LM * (x - XM[1]));
}
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

// Querschnitte der Pole (z, y): oben eine Schneide, unten eine Rinne. So wird das Feld
// ungleichmässig, und nur ein ungleichmässiges Feld lenkt einen kleinen Magneten ab.
const NORTH = [[-0.32, 0.46], [0.32, 0.46], [0.32, 0.22], [0.07, 0.22], [0, 0.11], [-0.07, 0.22], [-0.32, 0.22]];
const SOUTH = [[-0.32, -0.46], [0.32, -0.46], [0.32, -0.14], [0.08, -0.14], [0.08, -0.2], [-0.08, -0.2], [-0.08, -0.14], [-0.32, -0.14]];

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { mode: 'measure', gen: 0, kept: [], n: 0, up: 0, down: 0 },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const inner = new THREE.Group();
    inner.position.x = -(XO + XC) / 2;
    view.add(inner);
    const distance = Math.hypot(...CAMERA);
    onFrame(() => place(view, stage, [1.3, 0.75], distance, 0.12));
    const g = (v) => v[look.id];
    const atomColor = colors.elements.other;

    // Magnet: Querschnitt an beiden Enden und die Kanten dazwischen.
    const magnetGain = g({ nebula: 0.45, stardust: 0.75, hologram: 0.7 });
    for (const shape of [NORTH, SOUTH]) {
      for (const x of XM) {
        inner.add(line({ look, color: colors.neutral, smooth: false, closed: true, gain: magnetGain, points: shape.map(([z, y]) => v3(x, y, z)) }));
      }
      for (const [z, y] of [shape[0], shape[1], shape[2], shape.at(-1)]) {
        inner.add(line({ look, color: colors.neutral, smooth: false, gain: magnetGain * 0.7, points: [v3(XM[0], y, z), v3(XM[1], y, z)] }));
      }
    }
    // Spitze der Schneide längs des Magneten: dort ist das Feld am stärksten.
    inner.add(line({ look, color: colors.pos, smooth: false, gain: magnetGain, points: [v3(XM[0], 0.11, 0), v3(XM[1], 0.11, 0)] }));
    inner.add(at(label({ text: 'N' }), XM[0], 0.5, -0.32));
    inner.add(at(label({ text: 'S' }), XM[0], -0.4, -0.32));
    inner.add(at(label({ text: 'Magnet' }), (XM[0] + XM[1]) / 2, 0.52, 0.32));

    // Ofen und Schirm
    inner.add(at(point({ look, color: atomColor, size: g({ nebula: 0.1, stardust: 0.08, hologram: 0.065 }), gain: 0.7 }), XO, 0, 0));
    inner.add(at(label({ text: 'Ofen mit Silber' }), XO, 0.09, 0));
    const SY = 0.42;
    const SZ = 0.36;
    inner.add(line({
      look, color: colors.neutral, smooth: false, closed: true, gain: g({ nebula: 0.5, stardust: 0.8, hologram: 0.8 }),
      points: [v3(XC, -SY, -SZ), v3(XC, -SY, SZ), v3(XC, SY, SZ), v3(XC, SY, -SZ)],
    }));
    inner.add(at(label({ text: 'Schirm' }), XC, SY + 0.03, -SZ));

    const screen = hits({ look, color: atomColor, max: MAX, size: g({ nebula: 0.02, stardust: 0.02, hologram: 0.011 }) });
    inner.add(screen);
    const brightness = () => {
      const n = Math.max(1, screen.count);
      screen.setBrightness(Math.min(1, g({ nebula: 3, stardust: 10, hologram: 8 }) / n ** 0.6));
    };
    for (const [y, z] of state.kept) screen.add(XC - 0.004, y, z, -100);
    brightness();

    const flights = [];
    let due = 0;
    function launch() {
      if (state.n + flights.length >= MAX) return;
      const z = (Math.random() * 2 - 1) * BEAM;
      const s = state.mode === 'measure' ? (Math.random() < 0.5 ? 1 : -1) : Math.random() * 2 - 1;
      const atom = point({ look, color: atomColor, size: g({ nebula: 0.045, stardust: 0.035, hologram: 0.02 }), gain: g({ nebula: 0.5, stardust: 0.7, hologram: 0.6 }) });
      inner.add(at(atom, XO, 0, z));
      flights.push({ atom, x: XO, z, s, jitter: gauss() * 0.018, gen: state.gen });
    }

    onFrame((t, dt) => {
      dt = Math.min(dt, 0.1);
      due += dt * RATE;
      while (due >= 1) {
        launch();
        due -= 1;
      }
      for (let i = flights.length - 1; i >= 0; i--) {
        const f = flights[i];
        f.x += SPEED * dt;
        if (f.x >= XC) {
          dispose(f.atom);
          flights.splice(i, 1);
          if (f.gen !== state.gen) continue;
          const y = f.s * Y0 + f.jitter;
          screen.add(XC - 0.004, y, f.z, t);
          state.kept.push([y, f.z]);
          state.n++;
          if (y > 0) state.up++;
          else state.down++;
          brightness();
          state.dirty = true;
          continue;
        }
        f.atom.position.set(f.x, f.s * deflection(f.x) + (f.x > XM[0] ? f.jitter * (f.x - XM[0]) / (XC - XM[0]) : 0), f.z);
      }
      if (state.dirty) {
        state.dirty = false;
        state.refresh();
      }
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"><div class="kit-row"></div></div>');
    const restart = () => {
      state.gen++;
      state.kept = [];
      state.n = 0;
      state.up = 0;
      state.down = 0;
      state.refresh();
      rebuild();
    };
    ui.prepend(buttons({
      label: 'Was erscheint auf dem Schirm?',
      entries: [['expect', 'Erwartung'], ['measure', 'Messung']],
      value: state.mode,
      onPick: (m) => {
        state.mode = m;
        restart();
      },
    }));
    ui.querySelector('.kit-row').append(button({ label: 'Zurücksetzen', onClick: restart }));
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    state.refresh = () => {
      const measure = state.mode === 'measure';
      const share = (k) => (state.n ? `${de(k, 0)} (${de((100 * k) / state.n, 0)} %)` : '–');
      display.fill(measure
        ? [['Atome', de(state.n, 0)], ['oben', share(state.up)], ['unten', share(state.down)]]
        : [['Atome', de(state.n, 0)], ['Ablenkung', 'beliebig, oben bis unten']], measure ? 'Gemessen: nur zwei Ablenkungen. Ablenkung stark übertrieben gezeichnet.' : 'Erwartung ohne Quantenphysik. Ablenkung stark übertrieben gezeichnet.');
    };
    state.refresh();
    return display;
  },
});
