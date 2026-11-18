import * as THREE from 'three';
import { defineScene, point, line, circle, cloud } from '../kit/index.js';
import { particles } from '../content/index.js';
import { v3 } from '../content/chapters/02-stoffe/scenes/lib/parts.js';
import { fit } from '../content/chapters/02-stoffe/scenes/lib/fit.js';
import { fluxTube } from '../content/chapters/07-standardmodell/scenes/lib/flux.js';
import { tag } from '../content/chapters/07-standardmodell/scenes/lib/tag.js';
import { fieldLines } from '../content/chapters/08-kraefte/scenes/lib/field.js';

// Szene eines Teilchen-Steckbriefs (#/teilchen/<id>). particleScene(p) liefert eine Szenenfunktion
// für ein Teilchen aus particles.json:
// - Elementarteilchen: ein Lichtpunkt in der Farbe seiner Klasse. Der Hof ist für alle gleich gross,
//   weil keines eine messbare Ausdehnung hat. Quarks tragen dazu einen Ring, dessen Farbladung
//   langsam von rot über grün zu blau wechselt.
// - Zusammengesetzte Teilchen: Quarks als Lichtpunkte, Flussröhren und eine schwache Wolke.
// - Geladene Teilchen: einige Feldlinien, ihre Zahl folgt dem Betrag der Ladung.

const CAMERA = [0, 0.2, 3.0];
const DISTANCE = Math.hypot(...CAMERA);
const CHARGES = ['red', 'green', 'blue'];
const CHARGE_NAMES = { red: 'rot', green: 'grün', blue: 'blau' };
const HOLD = 2.6; // Sekunden pro Farbladung
const byId = Object.fromEntries(particles.map((p) => [p.id, p]));
const isAnti = (id) => id.startsWith('anti-');
const flavor = (id) => id.replace('anti-', '');
const symbolOf = (id) => byId[flavor(id)].symbol + (isAnti(id) ? '̄' : '');

function gauss() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}

// Weicher Verlauf 0 bis 1 bis 0 über ein Zeitfenster, sonst 0: die Farbladungen laufen nacheinander
// und mischen sich nie (rot und grün zusammen wären gelb).
function window01(phase, i) {
  const f = phase - i;
  return f >= 0 && f <= 1 ? Math.sin(Math.PI * f) ** 2 : 0;
}

// Feldlinien einer Punktladung im Ursprung, in drei um die senkrechte Achse gedrehten Ebenen.
function fieldOf(p, { look, colors, g }, dim = 1) {
  const q = Math.abs(p.charge.value);
  const perPlane = Math.max(3, Math.round(q * 10));
  const box = [1.15, 1.15];
  const group = new THREE.Group();
  const planes = 3;
  const plane = fieldLines([{ x: 0, y: 0, q: 1 }], box, perPlane);
  for (let k = 0; k < planes; k++) {
    const rot = new THREE.Group();
    rot.rotation.y = (k * Math.PI) / planes;
    plane.forEach((points, i) => {
      // W± trägt beide Vorzeichen: Die Linien wechseln die Farbe.
      const positive = p.charge.text.startsWith('±') ? i % 2 === 0 : p.charge.value > 0;
      rot.add(line({ look, color: positive ? colors.pos : colors.neg, points, width: 0.8, gain: g({ nebula: 0.3, stardust: 0.5, hologram: 0.45 }) * dim }));
    });
    group.add(rot);
  }
  return group;
}

export function particleScene(p) {
  return defineScene({
    camera: { position: CAMERA, autoRotate: true },

    build({ look, colors, group, onFrame }) {
      const view = new THREE.Group();
      group.add(view);
      const g = (v) => v[look.id];
      const composite = p.class === 'hadron';
      const live = [];

      if (!composite) {
        // Ein Lichtpunkt, Hof für alle gleich gross.
        const size = g({ nebula: 0.4, stardust: 0.4, hologram: 0.3 });
        const dot = point({ look, color: colors[p.class], size, gain: g({ nebula: 1.2, stardust: 1.4, hologram: 1.1 }) });
        view.add(dot);
        const symbol = tag({ text: p.symbol });
        symbol.position.set(0, size * 0.9, 0);
        view.add(symbol);

        if (p.class === 'quark') {
          // Farbladung: drei Ringe, von denen immer nur einer leuchtet.
          const rings = CHARGES.map((c) => {
            const ring = line({ look, color: colors[c], points: circle(size * 0.95, 'xy', 64), closed: true, gain: 0 });
            view.add(ring);
            return ring;
          });
          const charge = tag({ text: '' });
          charge.position.set(0, -size * 0.45, 0);
          charge.center.set(0.5, 0);
          view.add(charge);
          let shown = -1;
          live.push((t, s) => {
            const phase = (t / HOLD) % 3;
            rings.forEach((ring, i) => {
              ring.quaternion.copy(s.camera.quaternion);
              ring.setGain(window01(phase, i) * g({ nebula: 0.9, stardust: 1, hologram: 0.9 }));
            });
            const i = Math.floor(phase);
            if (i !== shown) {
              shown = i;
              charge.setText(`Farbladung: ${CHARGE_NAMES[CHARGES[i]]}`);
            }
          });
        }
        // Im Hadron liegen die Feldlinien hinter den Quarks, damit der Aufbau lesbar bleibt.
        if (p.charge.value !== 0) view.add(fieldOf(p, { look, colors, g }, 0.45));
      } else {
        const list = p.quarks;
        const size = g({ nebula: 0.26, stardust: 0.26, hologram: 0.14 });
        const gain = g({ nebula: 1.25, stardust: 1.5, hologram: 1.1 });
        const spots = list.length === 3
          ? [0, 1, 2].map((i) => v3(Math.cos(Math.PI / 2 + (i * 2 * Math.PI) / 3) * 0.45, Math.sin(Math.PI / 2 + (i * 2 * Math.PI) / 3) * 0.45, 0))
          : [v3(-0.42, 0, 0), v3(0.42, 0, 0)];
        const pieces = list.map((id, i) => {
          // Baryon: rot, grün, blau. Meson: Farbe und passende Antifarbe.
          const c = list.length === 3 ? CHARGES[i] : CHARGES[0];
          const dot = point({ look, color: colors[c], size, gain: isAnti(id) ? gain * 0.85 : gain });
          view.add(dot);
          let ring = null;
          if (isAnti(id)) {
            ring = line({ look, color: colors[c], points: circle(size * 0.75, 'xy', 64), closed: true, gain: 0.8 });
            view.add(ring);
          }
          const label = tag({ text: symbolOf(id) });
          view.add(label);
          return { dot, ring, label, base: spots[i], phase: Math.random() * Math.PI * 2 };
        });

        const tubes = [];
        const junction = v3(0, 0, 0);
        const n = list.length === 3 ? 3 : 1;
        for (let i = 0; i < n; i++) {
          const tube = fluxTube({
            look, color: colors.boson, width: g({ nebula: 1.6, stardust: 1.4, hologram: 1 }), gain: g({ nebula: 0.25, stardust: 0.45, hologram: 0.7 }),
            field: g({ nebula: 400, stardust: 500, hologram: 600 }), fieldGain: g({ nebula: 0.9, stardust: 0.7, hologram: 0.9 }),
          });
          view.add(tube);
          tubes.push(tube);
        }

        // Schwache Wolke: Seequarks und Gluonen, die kommen und gehen.
        const count = g({ nebula: 300, stardust: 1400, hologram: 700 });
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) positions.set([gauss() * 0.55, gauss() * 0.5, gauss() * 0.5], i * 3);
        const shell = cloud({ look, color: colors.nucleus, positions, reveal: false, gain: g({ nebula: 0.12, stardust: 0.3, hologram: 0.3 }) });
        view.add(shell);

        live.push((t, s, dt) => {
          for (const q of pieces) {
            q.dot.position.copy(q.base).add(v3(Math.sin(t * 1.3 + q.phase) * 0.03, Math.cos(t * 1.1 + q.phase * 2) * 0.03, Math.sin(t * 0.9 + q.phase) * 0.03));
            q.label.position.copy(q.dot.position).add(v3(0, 0.12, 0));
            if (q.ring) {
              q.ring.position.copy(q.dot.position);
              q.ring.quaternion.copy(s.camera.quaternion);
            }
          }
          if (list.length === 2) tubes[0].set(pieces[0].dot.position, pieces[1].dot.position).update(t, dt);
          else {
            junction.set(0, 0, 0);
            for (const q of pieces) junction.addScaledVector(q.dot.position, 1 / 3);
            pieces.forEach((q, i) => tubes[i].set(q.dot.position, junction).update(t, dt));
          }
          shell.update(t, dt);
        });
        // Im Hadron liegen die Feldlinien hinter den Quarks, damit der Aufbau lesbar bleibt.
        if (p.charge.value !== 0) view.add(fieldOf(p, { look, colors, g }, 0.45));
      }

      onFrame((t, dt, s) => {
        fit(view, s, [1.15, 1.15], DISTANCE);
        for (const fn of live) fn(t, s, dt);
      });
    },
  });
}
