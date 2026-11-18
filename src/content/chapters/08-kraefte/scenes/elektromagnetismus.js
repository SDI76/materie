import * as THREE from 'three';
import { defineScene, point, line, buttons, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { v3 } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { tag } from '../../07-standardmodell/scenes/lib/tag.js';
import { fieldGroup } from './lib/field.js';
import { dragInPlane } from './lib/drag.js';

// Zwei Ladungen in der Bildebene, beide lassen sich ziehen, die rechte wechselt das Vorzeichen.
// Feldlinien zeigen Anziehung oder Abstossung. Das Austausch-Bild lässt ein Wellenpaket (Photon)
// zwischen den Ladungen hin- und herlaufen; es ist ein Rechenbild (Modell-Hinweis im Text).
// Die Kraft folgt dem Coulomb-Gesetz, angezeigt im Verhältnis zur Anfangsstellung.

const CAMERA = [0, 0, 3.4];
const BOX = [1.3, 0.78]; // Bereich der Feldlinien (halbe Breite, halbe Höhe)
const LIMIT = [1.05, 0.6]; // so weit lassen sich die Ladungen ziehen
const START = { a: [-0.5, 0], b: [0.5, 0] };
const D0 = 1; // Abstand am Anfang
const D_MIN = 0.25;
const PACKET = 0.3; // Länge des Wellenpakets
const X = new THREE.Vector3(1, 0, 0);

const dist = (s) => Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { a: [...START.a], b: [...START.b], same: false, exchange: false },

  build({ look, colors, group, state, stage, onFrame, onDispose }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];
    const charges = () => [
      { x: state.a[0], y: state.a[1], q: 1 },
      { x: state.b[0], y: state.b[1], q: state.same ? 1 : -1 },
    ];

    const lines = fieldGroup({
      look, color: colors.neutral, box: BOX, perCharge: g({ nebula: 14, stardust: 16, hologram: 18 }),
      gain: g({ nebula: 0.4, stardust: 0.75, hologram: 0.6 }) * (state.exchange ? 0.45 : 1),
    }).set(charges());
    view.add(lines);

    const size = g({ nebula: 0.2, stardust: 0.2, hologram: 0.12 });
    const gain = g({ nebula: 1.1, stardust: 1.4, hologram: 1.1 });
    // In Nebula leuchtet das Blau der negativen Ladung schwächer als das Rosa der positiven.
    const make = (c, text, boost = 1) => {
      const p = point({ look, color: c, size, gain: gain * boost });
      const t = tag({ text });
      view.add(p, t);
      return { p, t };
    };
    const A = make(colors.pos, '+');
    const B = make(state.same ? colors.pos : colors.neg, state.same ? '+' : '−', state.same ? 1 : g({ nebula: 1.4, stardust: 1, hologram: 1 }));

    // Wellenpaket für das Austausch-Bild, gebaut entlang x und in jedem Bild ausgerichtet.
    const packet = new THREE.Group();
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const x = (i / 60) * PACKET;
      pts.push(v3(x, 0.04 * Math.sin((x / PACKET) * Math.PI * 8) * Math.sin((x / PACKET) * Math.PI), 0));
    }
    packet.add(line({ look, color: colors.boson, points: pts, width: 1.1, gain: g({ nebula: 0.9, stardust: 1, hologram: 1 }) }));
    const packetTag = tag({ text: 'Photon (Rechenbild)', kind: 'name', gain: 0.85 });
    view.add(packet, packetTag);
    packet.visible = state.exchange;
    packetTag.visible = state.exchange;

    dragInPlane({
      stage, object: view, onDispose,
      down(q) {
        const da = Math.hypot(q.x - state.a[0], q.y - state.a[1]);
        const db = Math.hypot(q.x - state.b[0], q.y - state.b[1]);
        const which = da < db ? 'a' : 'b';
        if (Math.min(da, db) > 0.25) return false;
        state.dragging = which;
        return true;
      },
      move(q) {
        const key = state.dragging;
        const other = key === 'a' ? state.b : state.a;
        let x = THREE.MathUtils.clamp(q.x, -LIMIT[0], LIMIT[0]);
        let y = THREE.MathUtils.clamp(q.y, -LIMIT[1], LIMIT[1]);
        // nicht näher als D_MIN an die andere Ladung
        const dx = x - other[0];
        const dy = y - other[1];
        const d = Math.hypot(dx, dy);
        if (d < D_MIN) {
          const k = D_MIN / (d || 1);
          x = other[0] + (d ? dx * k : D_MIN);
          y = other[1] + dy * k;
        }
        state[key] = [x, y];
        lines.set(charges());
        state.refresh();
      },
      up() { state.dragging = null; },
    });

    const dir = new THREE.Vector3();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    onFrame((t, dt, s) => {
      place(view, s, [BOX[0], BOX[1]], distance, 0.12);
      lines.update();
      a.set(state.a[0], state.a[1], 0);
      b.set(state.b[0], state.b[1], 0);
      A.p.position.copy(a);
      B.p.position.copy(b);
      A.t.position.set(a.x, a.y + size * 0.55, 0);
      B.t.position.set(b.x, b.y + size * 0.55, 0);
      // Unter 900 px ist das Bild zu klein für das Etikett; der Modell-Hinweis sagt dasselbe.
      packetTag.visible = state.exchange && window.innerWidth > 900;
      if (!state.exchange) return;
      // Hin und her mit gleichmässiger Geschwindigkeit, an den Ladungen kehrt das Paket um.
      dir.subVectors(b, a);
      const d = dir.length();
      dir.divideScalar(d);
      const run = Math.max(0.01, d - 2 * size * 0.45 - PACKET);
      const period = 2 * (run + PACKET) / 0.7;
      const phase = (t % period) / period;
      const f = phase < 0.5 ? phase * 2 : 2 - phase * 2;
      packet.position.copy(a).addScaledVector(dir, size * 0.45 + f * run);
      packet.quaternion.setFromUnitVectors(X, dir);
      packetTag.position.copy(a).add(b).multiplyScalar(0.5).add(v3(0, -0.2, 0));
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(buttons({
      label: 'Ladungen',
      entries: [['opp', '+ und −'], ['same', '+ und +']],
      value: state.same ? 'same' : 'opp',
      onPick: (key) => {
        state.same = key === 'same';
        rebuild();
        state.refresh();
      },
    }));
    const row = h('<div class="kit-row"></div>');
    row.append(button({
      label: 'Austausch-Bild',
      toggle: true,
      onClick: (on) => {
        state.exchange = on;
        rebuild();
      },
    }));
    row.append(button({
      label: 'Zurücksetzen',
      onClick: () => {
        state.a = [...START.a];
        state.b = [...START.b];
        rebuild();
        state.refresh();
      },
    }));
    ui.append(row);
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Ladungen', ''],
      ['Abstand', ''],
      ['Kraft', ''],
      ['Kraftgesetz', 'F ∝ 1/r²', 'physik'],
    ], 'Abstand und Kraft im Verhältnis zur Anfangsstellung.');
    display.classList.add('k4-hud');
    state.refresh = () => {
      const d = dist(state) / D0;
      display.set('Ladungen', state.same ? 'gleich, stossen sich ab' : 'ungleich, ziehen sich an');
      display.set('Abstand', `${de(d, 2)} × Anfang`);
      display.set('Kraft', `${de(1 / (d * d), 2)} × Anfang`);
    };
    state.refresh();
    return display;
  },
});
