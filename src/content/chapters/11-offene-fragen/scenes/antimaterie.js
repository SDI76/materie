import * as THREE from 'three';
import { defineScene, point, hud } from '../../../../kit/index.js';
import { de, reducedMotion } from '../../../../ui.js';
import { at } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { tag } from '../../07-standardmodell/scenes/lib/tag.js';

// Veranschaulichung: 40 Paare aus Materie (neg) und Antimaterie (pos) und ein einzelnes
// Materieteilchen, das keinen Partner hat, in einem Raster aus 41 Plätzen. Die Paare lösen sich
// nacheinander in einem Lichtblitz (boson) auf. Am Ende bleibt der eine Punkt, ein Zähler zeigt es.
// In Wirklichkeit kommt ein überzähliges Teilchen auf rund eine Milliarde Paare (Modell-Hinweis).

const CAMERA = [0, 0.15, 3.3];
const COLS = 9;
const ROWS = 5;
const DX = 0.34;
const DY = 0.3;
const SPLIT = 0.075; // halber Abstand zwischen Materie und Antimaterie eines Paares
const PAIRS = 40;
const START = 1.4; // erste Zerstrahlung
const STEP = 0.16; // Abstand zwischen zwei Zerstrahlungen
const MEET = 0.35; // so lange nähert sich ein Paar vor dem Blitz an
const FLASH = 0.55;
const HOLD = 4; // so lange steht der Rest am Ende
const END = START + PAIRS * STEP + MEET + FLASH;
const CYCLE = END + HOLD;

const ease = (u) => u * u * (3 - 2 * u);

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },

  build({ look, colors, group, state, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];
    const size = g({ nebula: 0.12, stardust: 0.16, hologram: 0.09 });
    const gain = g({ nebula: 1, stardust: 1.3, hologram: 1 });

    // 41 Plätze: Raster ohne die vier Ecken, in der Mitte der Überschuss.
    const slots = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if ((c === 0 || c === COLS - 1) && (r === 0 || r === ROWS - 1)) continue;
        slots.push({ c, r });
      }
    }
    const mid = slots.findIndex((s) => s.c === 4 && s.r === 2);
    const [extraSlot] = slots.splice(mid, 1);
    const place3 = (s) => [(s.c - (COLS - 1) / 2) * DX, ((ROWS - 1) / 2 - s.r) * DY + 0.05, (Math.random() - 0.5) * 0.5];

    // Reihenfolge der Zerstrahlung zufällig
    const order = slots.map((_, i) => i).sort(() => Math.random() - 0.5);
    const pairs = slots.map((s, i) => {
      const [x, y, z] = place3(s);
      const matter = at(point({ look, color: colors.neg, size, gain }), x - SPLIT, y, z);
      const anti = at(point({ look, color: colors.pos, size, gain }), x + SPLIT, y, z);
      const flash = at(point({ look, color: colors.boson, size: size * g({ nebula: 3, stardust: 3, hologram: 1.8 }), gain: 0 }), x, y, z);
      view.add(matter, anti, flash);
      return { x, y, z, matter, anti, flash, time: START + order.indexOf(i) * STEP };
    });
    const [ex, ey, ez] = place3(extraSlot);
    const extra = at(point({ look, color: colors.neg, size: size * 1.15, gain }), ex - SPLIT, ey, ez);
    view.add(extra);
    const extraTag = tag({ text: 'bleibt übrig' });
    view.add(at(extraTag, ex - SPLIT, ey - 0.12, ez));
    extraTag.setGain(0);

    // Legende oben
    const top = ((ROWS - 1) / 2) * DY + 0.05 + 0.34;
    for (const [name, key, x] of [['Materie', 'neg', -0.6], ['Antimaterie', 'pos', 0.35]]) {
      view.add(at(point({ look, color: colors[key], size: size * 0.9, gain }), x, top, 0));
      const l = tag({ text: name });
      l.center.set(0, 0.5);
      view.add(at(l, x + 0.1, top, 0));
    }

    let clock = 0;
    onFrame((t, dt, s) => {
      place(view, s, [1.8, 1.0], distance, 0.12);
      view.rotation.y = reducedMotion.matches ? 0 : 0.22 * Math.sin(t * 0.3);
      clock = (clock + Math.min(dt, 0.1)) % CYCLE;
      let gone = 0;
      for (const p of pairs) {
        const u = (clock - p.time + MEET) / MEET; // 0 bis 1 während der Annäherung
        const f = (clock - p.time) / FLASH; // 0 bis 1 während des Blitzes
        if (clock >= p.time) gone++;
        const approach = Math.min(1, Math.max(0, u));
        const dx = SPLIT * (1 - ease(approach));
        p.matter.position.x = p.x - dx;
        p.anti.position.x = p.x + dx;
        const alive = clock < p.time;
        p.matter.visible = alive;
        p.anti.visible = alive;
        const k = f > 0 && f < 1 ? (1 - f) ** 2 : 0;
        p.flash.visible = k > 0;
        p.flash.setGain(k * g({ nebula: 1.3, stardust: 1.2, hologram: 1.3 }));
        p.flash.scale.setScalar(1 + f * 1.5);
      }
      const done = clock >= START + (PAIRS - 1) * STEP + MEET;
      extraTag.setGain(done ? Math.min(1, (clock - (START + (PAIRS - 1) * STEP + MEET)) / 0.8) : 0);
      state.gone = gone;
      state.refresh?.();
    });
  },

  hud({ state }) {
    const display = hud([
      ['Darstellung', 'Veranschaulichung'],
      ['Materie', ''],
      ['Antimaterie', ''],
      ['Paare vernichtet', ''],
      ['Übrig', ''],
      ['Wirklich', '1 Teilchen auf rund 1 Milliarde Paare', 'physik'],
    ], 'Im Bild 40 Paare, in Wirklichkeit rund eine Milliarde.');
    display.classList.add('k4-hud');
    let last = -1;
    state.refresh = () => {
      if (state.gone === last) return;
      last = state.gone;
      const matter = PAIRS + 1 - state.gone;
      const anti = PAIRS - state.gone;
      display.set('Materie', de(matter, 0));
      display.set('Antimaterie', de(anti, 0));
      display.set('Paare vernichtet', `${de(state.gone, 0)} von ${PAIRS}`);
      display.set('Übrig', state.gone === PAIRS ? '1 Materieteilchen' : `${de(matter - anti, 0)} Überschuss`);
    };
    state.gone = 0;
    state.refresh();
    return display;
  },
});
