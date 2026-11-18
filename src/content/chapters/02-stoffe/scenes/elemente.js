import * as THREE from 'three';
import { defineScene, body, line, label, buttons, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { MOLECULES, VDW, placed } from './lib/molecules.js';
import { at, v3, boxEdges, withBloom } from '../../../../kit/parts.js';
import { fit } from '../../../../kit/fit.js';

// Ein Behälter mit Molekülen: Element (nur O₂), Verbindung (nur H₂O) oder Gemisch (Luft, vier N₂
// auf ein O₂). Gestalt der Moleküle aus FAKTEN.md, Abstände massstäblich zueinander. Die Kugeln
// sind auf die Hälfte der Van-der-Waals-Radien verkleinert, damit man die Moleküle auseinanderhält.

const SCALE = 1 / 900; // Szeneneinheiten pro pm
const SHRINK = 0.5;
const BOX = [0.95, 0.55, 0.42]; // halbe Seitenlängen des Behälters
const SPEED = 0.07; // Einheiten pro Sekunde: die Teilchen treiben langsam
const SPIN = 0.35; // Drehung in rad pro Sekunde
const CAMERA = [0, 0.55, 3.0];

const KINDS = {
  element: { mix: [['o2', 16]], atoms: 'O', molecules: 'O₂', ratio: 'nur O' },
  verbindung: { mix: [['h2o', 16]], atoms: 'H, O', molecules: 'H₂O', ratio: 'H : O = 2 : 1' },
  gemisch: { mix: [['n2', 16], ['o2', 4]], atoms: 'N, O', molecules: 'N₂, O₂', ratio: 'N₂ : O₂ = 4 : 1' },
};

const radius = (el) => VDW[el] * SCALE * SHRINK;
// Nebula: Der weiche Hof reicht bis zum Dreifachen des Radius; kleinere Kugeln, damit die Atome
// eines Moleküls getrennt erscheinen; ein schwacher Stab zeigt, welche zusammengehören.
const NEBULA_SHRINK = 0.65;
const reach = (type) => Math.max(...placed(MOLECULES[type], SCALE).map((a) => a.p.length() + radius(a.el)));

// Zufällige Lage, Richtung und Drehachse für jedes Molekül.
function fill(kind) {
  const items = [];
  for (const [type, count] of KINDS[kind].mix) {
    const r = reach(type);
    for (let i = 0; i < count; i++) {
      const dir = v3(0, 0, 0).randomDirection();
      items.push({
        type,
        pos: BOX.map((b) => (Math.random() * 2 - 1) * (b - r)),
        vel: [dir.x * SPEED, dir.y * SPEED, dir.z * SPEED],
        axis: v3(0, 0, 0).randomDirection().toArray(),
        angle: Math.random() * Math.PI * 2,
      });
    }
  }
  // Gemisch: Sorten mischen, damit die Etiketten nicht immer am selben Platz hängen.
  return items.sort(() => Math.random() - 0.5);
}

export default withBloom(defineScene({
  camera: { position: CAMERA, autoRotate: true },
  state: { kind: 'element', items: null },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    onFrame(() => fit(view, stage, [1.1, 0.75], distance));

    for (const { points, closed } of boxEdges(...BOX)) {
      view.add(line({ look, color: colors.neutral, points, closed, smooth: false, gain: { nebula: 0.14, stardust: 0.45, hologram: 0.45 }[look.id] }));
    }

    if (!state.items || state.itemsKind !== state.kind) {
      state.items = fill(state.kind);
      state.itemsKind = state.kind;
    }
    // Nebula leuchtet weich und überlagert sich stark; etwas dunkler, damit nichts ausbrennt.
    const gain = { nebula: 1, stardust: 1, hologram: 0.9 }[look.id];
    const tagged = new Set();
    const tags = [];
    const molecules = state.items.map((item) => {
      const m = new THREE.Group();
      const atoms = placed(MOLECULES[item.type], SCALE);
      for (const a of atoms) {
        m.add(at(body({ look, color: colors.elements[a.el], radius: radius(a.el) * (look.id === 'nebula' ? NEBULA_SHRINK : 1), gain }), a.p.x, a.p.y, a.p.z));
      }
      if (look.id === 'nebula') {
        for (const [i, j] of MOLECULES[item.type].bonds) {
          m.add(line({ look, color: colors.neutral, points: [atoms[i].p, atoms[j].p], smooth: false, width: 0.8, gain: 0.5 }));
        }
      }
      view.add(m);
      // Ein Etikett pro Molekülsorte, es folgt seinem Molekül.
      if (!tagged.has(item.type)) {
        tagged.add(item.type);
        const tag = label({ look, text: MOLECULES[item.type].formula });
        view.add(tag);
        tags.push({ tag, m, lift: reach(item.type) + 0.02 });
      }
      return { item, m, r: reach(item.type), axis: v3(...item.axis) };
    });

    const q = new THREE.Quaternion();
    onFrame((t, dt) => {
      dt = Math.min(dt, 0.1);
      for (const { item, m, r, axis } of molecules) {
        for (let k = 0; k < 3; k++) {
          item.pos[k] += item.vel[k] * dt;
          const lim = BOX[k] - r;
          if (item.pos[k] > lim) item.vel[k] = -Math.abs(item.vel[k]);
          if (item.pos[k] < -lim) item.vel[k] = Math.abs(item.vel[k]);
        }
        item.angle += SPIN * dt;
        m.position.fromArray(item.pos);
        m.quaternion.copy(q.setFromAxisAngle(axis, item.angle));
      }
      for (const { tag, m, lift } of tags) tag.position.set(m.position.x, m.position.y + lift, m.position.z);
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(buttons({
      label: 'Stoff',
      entries: [['element', 'Element'], ['verbindung', 'Verbindung'], ['gemisch', 'Gemisch']],
      value: state.kind,
      onPick: (kind) => {
        state.kind = kind;
        state.refresh();
        rebuild();
      },
    }));
    return ui;
  },

  hud({ state }) {
    const display = hud(
      [['Atomsorten', ''], ['Molekülsorten', ''], ['Verhältnis', ''], ['Moleküle im Bild', '']],
      'Teilchen stark vergrössert und viel zu wenige.',
    );
    state.refresh = () => {
      const k = KINDS[state.kind];
      const count = (list) => list.split(', ').length;
      display.set('Atomsorten', `${de(count(k.atoms), 0)} · ${k.atoms}`);
      display.set('Molekülsorten', `${de(count(k.molecules), 0)} · ${k.molecules}`);
      display.set('Verhältnis', k.ratio);
      display.set('Moleküle im Bild', de(k.mix.reduce((s, [, n]) => s + n, 0), 0));
    };
    state.refresh();
    return display;
  },
}), {
  // Nebula: engerer Bloom, sonst verschwimmen die kleinen Atome zu einem Nebel.
  nebula: { strength: 0.55, radius: 0.4, threshold: 0.12 },
});
