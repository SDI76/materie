import * as THREE from 'three';
import { defineScene, body, line, circle, label, buttons, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { MOLECULES, COVALENT, VDW, placed, extent } from './lib/molecules.js';
import { at, v3, withBloom } from '../../../../kit/parts.js';
import { fit } from '../../../../kit/fit.js';

// Molekül-Betrachter. Lage der Atome aus FAKTEN.md, massstäblich. Zwei Darstellungen:
// «Kugel und Stab» mit den kovalenten Radien aus Paket 06, auf die Hälfte verkleinert, damit die
// Stäbe zwischen den Kugeln sichtbar bleiben; «raumfüllend» mit den Van-der-Waals-Radien.

const SCALE = 1 / 300; // Szeneneinheiten pro pm
const STICK = 0.5; // Kugeln bei «Kugel und Stab»: halber kovalenter Radius
const GAP = 0.022; // Abstand paralleler Stäbe bei Doppel- und Dreifachbindungen
const CAMERA = [0, 0.3, 2.8];

const radiusOf = (style, el) => (style === 'stab' ? COVALENT[el] * STICK : VDW[el]) * SCALE;

// Nebula: Rot, Grau und Blau leuchten bei gleicher Helligkeit schwächer als das fast weisse H.
// Damit Sauerstoff, Kohlenstoff und Stickstoff neben Wasserstoff nicht matt wirken, heller.
const NEBULA_BOOST = { O: 1.7, N: 1.3, C: 1.25 };

// Stäbe einer Bindung: einer, zwei oder drei, parallel in der Ebene senkrecht zur Blickrichtung
// der Ausgangsansicht (für gestreckte Moleküle) oder zur Molekülebene.
function sticks(a, b, order) {
  const dir = b.clone().sub(a).normalize();
  let side = v3(0, 1, 0).cross(dir);
  if (side.lengthSq() < 1e-6) side = v3(0, 0, 1).cross(dir);
  side.normalize().multiplyScalar(GAP);
  const offsets = order === 1 ? [0] : order === 2 ? [-0.5, 0.5] : [-1, 0, 1];
  return offsets.map((k) => [a.clone().addScaledVector(side, k), b.clone().addScaledVector(side, k)]);
}

// Bogen für den Bindungswinkel zwischen den Richtungen u und v, Radius r.
function arc(u, v, r) {
  const a = u.clone().normalize();
  const b = v.clone().normalize();
  const angle = a.angleTo(b);
  const axis = a.clone().cross(b).normalize();
  const points = [];
  for (let i = 0; i <= 24; i++) points.push(a.clone().applyAxisAngle(axis, (angle * i) / 24).multiplyScalar(r));
  return points;
}

export default withBloom(defineScene({
  camera: { position: CAMERA, autoRotate: true },
  state: { id: 'h2o', style: 'stab' },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const molecule = MOLECULES[state.id];
    const radii = state.style === 'stab' ? Object.fromEntries(Object.entries(COVALENT).map(([k, r]) => [k, r * STICK])) : VDW;
    const size = extent(molecule, SCALE, radii) + 0.08;
    const distance = Math.hypot(...CAMERA);
    onFrame(() => fit(view, stage, [size, size], distance));

    const atoms = placed(molecule, SCALE);
    // Raumfüllend überlagern sich grosse Kugeln; in Nebula und Hologramm etwas dunkler.
    // Nebula raumfüllend: Die weichen Kugeln addieren sich sonst zu einem weissen Fleck. Darum
    // dort schwache Kugeln und ein Umriss in der Elementfarbe, der immer zur Kamera zeigt.
    const outline = state.style !== 'stab' && look.id === 'nebula';
    const gain = state.style === 'stab' ? 1 : { nebula: 0.3, stardust: 0.8, hologram: 0.6 }[look.id];
    const rings = [];
    for (const a of atoms) {
      const r = radiusOf(state.style, a.el);
      const boost = look.id === 'nebula' ? NEBULA_BOOST[a.el] ?? 1 : 1;
      view.add(at(body({ look, color: colors.elements[a.el], radius: r, gain: gain * boost }), a.p.x, a.p.y, a.p.z));
      if (outline) {
        const ring = at(line({ look, color: colors.elements[a.el], points: circle(r * 0.97, 'xy', 96), closed: true, width: 0.5, gain: 0.35 * boost }), a.p.x, a.p.y, a.p.z);
        rings.push(ring);
        view.add(ring);
      }
      // Raumfüllend sitzt das Etikett in der Mitte des Atoms, sonst schwebt es weit darüber.
      const lift = state.style === 'stab' ? r + 0.015 : 0.02;
      view.add(at(label({ look, text: a.el }), a.p.x, a.p.y + lift, a.p.z));
    }
    if (rings.length) onFrame((t, dt, s) => { for (const ring of rings) ring.quaternion.copy(s.camera.quaternion); });
    if (state.style !== 'stab') return;

    for (const [i, j, order] of molecule.bonds) {
      for (const [p, q] of sticks(atoms[i].p, atoms[j].p, order)) {
        view.add(line({ look, color: colors.neutral, points: [p, q], smooth: false, gain: look.id === 'nebula' ? 0.55 : 1 }));
      }
    }
    // Bindungswinkel zwischen den ersten beiden Bindungen des mittleren Atoms.
    if (molecule.angle && molecule.angle < 180) {
      const c = atoms[0].p;
      const u = atoms[1].p.clone().sub(c);
      const v = atoms[2].p.clone().sub(c);
      const r = u.length() * 0.45;
      const points = arc(u, v, r).map((p) => p.add(c));
      view.add(line({ look, color: colors.neutral, points, gain: 0.7 }));
      const mid = points[12].clone().sub(c).multiplyScalar(1.5).add(c);
      view.add(at(label({ look, text: `${de(molecule.angle, molecule.angle % 1 ? 1 : 0)}°`, kind: 'value' }), mid.x, mid.y, mid.z));
    }
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(
      buttons({
        label: 'Molekül',
        entries: Object.entries(MOLECULES).map(([id, m]) => [id, m.formula]),
        value: state.id,
        onPick: (id) => {
          state.id = id;
          state.refresh();
          rebuild();
        },
      }),
      buttons({
        label: 'Darstellung',
        entries: [['stab', 'Kugel und Stab'], ['raum', 'raumfüllend']],
        value: state.style,
        onPick: (style) => {
          state.style = style;
          state.refresh();
          rebuild();
        },
      }),
    );
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Molekül', ''], ['Gestalt', ''], ['Bindungslänge', ''], ['Bindungswinkel', ''],
      ['freie Elektronenpaare', '', 'physik'],
    ]);
    state.refresh = () => {
      const m = MOLECULES[state.id];
      display.set('Molekül', `${m.formula} · ${m.name}`);
      display.set('Gestalt', m.shape);
      display.set('Bindungslänge', `${m.bond} ${de(m.length, 0)} pm`);
      display.set('Bindungswinkel', m.angle ? `${de(m.angle, m.angle % 1 ? 1 : 0)}°` : '–');
      display.set('freie Elektronenpaare', m.lone === null ? '–' : `${de(m.lone, 0)} am ${m.atoms[0][0]}`);
    };
    state.refresh();
    return display;
  },
}), {
  nebula: { strength: 0.45, radius: 0.35, threshold: 0.15 },
});
