import { defineScene, body, label, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import * as THREE from 'three';
import { at, v3 } from '../../../../kit/parts.js';
import { place as placeInStage } from '../../../../kit/fit.js';

// Daltons Atome als Kugeln: zwei H₂ und ein O₂ werden zu zwei H₂O. Ein drittes H₂ bleibt übrig.
// Die Grössen sind frei gewählt; der Winkel im Wassermolekül (104,5°) stammt aus FAKTEN.md.

const R_H = 0.085;
const R_O = 0.125;
const BOND_HH = 0.13; // Abstand der Mittelpunkte im Bild, nicht massstäblich
const BOND_OO = 0.2;
const BOND_OH = 0.17;
const WATER_ANGLE = (104.5 * Math.PI) / 180;
const DURATION = 1.8; // Sekunden für die Umlagerung

// Wassermolekül um die Mitte c: O in der Mitte, die beiden H im Winkel von 104,5° nach unten.
function water(c, tilt) {
  const h1 = tilt - WATER_ANGLE / 2;
  const h2 = tilt + WATER_ANGLE / 2;
  return {
    o: c.clone(),
    h: [c.clone().add(v3(Math.sin(h1) * BOND_OH, -Math.cos(h1) * BOND_OH, 0)), c.clone().add(v3(Math.sin(h2) * BOND_OH, -Math.cos(h2) * BOND_OH, 0))],
  };
}

// Lage aller Atome vorher und nachher. Atome: H1 bis H4, O1, O2, dazu H5 und H6 (drittes H₂).
const pair = (c, half, axis) => [c.clone().addScaledVector(axis, -half), c.clone().addScaledVector(axis, half)];
const BEFORE = (() => {
  const [h1, h2] = pair(v3(-0.5, 0.32, 0.12), BOND_HH / 2, v3(1, 0.2, 0).normalize());
  const [h3, h4] = pair(v3(-0.42, -0.36, -0.14), BOND_HH / 2, v3(1, -0.3, 0.2).normalize());
  const [o1, o2] = pair(v3(0.12, 0.02, 0), BOND_OO / 2, v3(0.3, 1, 0.1).normalize());
  return { H: [h1, h2, h3, h4], O: [o1, o2] };
})();
const AFTER = (() => {
  const w1 = water(v3(0.05, 0.38, 0.05), -0.15);
  const w2 = water(v3(-0.25, -0.3, -0.05), 0.25);
  return { H: [...w1.h, ...w2.h], O: [w1.o, w2.o] };
})();
const EXTRA = pair(v3(0.6, -0.08, -0.1), BOND_HH / 2, v3(0.2, 1, 0).normalize());

const LABELS = {
  before: [['H₂', v3(-0.5, 0.32 + R_H + 0.05, 0.12)], ['H₂', v3(-0.42, -0.36 + R_H + 0.05, -0.14)], ['O₂', v3(0.15, 0.13 + R_O + 0.04, 0)]],
  after: [['H₂O', v3(0.05, 0.38 + R_O + 0.04, 0.05)], ['H₂O', v3(-0.25, -0.3 + R_O + 0.04, -0.05)]],
};

const ease = (u) => u * u * (3 - 2 * u);
const CAMERA = [0, 0.3, 2.5];

export default defineScene({
  camera: { position: CAMERA, autoRotate: true },
  state: { reacted: false, extra: false, progress: 0 },

  build({ look, colors, group: scene, state, stage, onFrame }) {
    // Unter 900 px in den Streifen zwischen Kopfzeile, Textpanel und Messwert-Anzeige (wie rutherford).
    const group = new THREE.Group();
    scene.add(group);
    const distance = Math.hypot(...CAMERA);
    // Sternenstaub: Die Punkte einer Kugel behalten ihre Pixelgrösse, wenn die Szene kleiner wird,
    // und liegen dichter. Damit das nicht ausbrennt, wird es mit dem Massstab dunkler.
    const spheres = [];
    let dim = 1;
    onFrame(() => {
      if (window.innerWidth > 900) {
        group.scale.setScalar(1);
        group.position.set(0, 0, 0);
      } else placeInStage(group, stage, [0.75, 0.75], distance);
      const next = look.id === 'stardust' ? Math.sqrt(group.scale.x) : 1;
      if (next !== dim) for (const a of spheres) a.setGain(next);
      dim = next;
    });
    // Farben der Atomsorten aus der Look-Tabelle.
    const hAtoms = BEFORE.H.map(() => body({ look, color: colors.elements.H, radius: R_H }));
    const oAtoms = BEFORE.O.map(() => body({ look, color: colors.elements.O, radius: R_O }));
    group.add(...hAtoms, ...oAtoms);
    spheres.push(...hAtoms, ...oAtoms);
    let extraTag = null;
    if (state.extra) {
      for (const p of EXTRA) {
        const atom = body({ look, color: colors.elements.H, radius: R_H });
        group.add(at(atom, p.x, p.y, p.z));
        spheres.push(atom);
      }
      const top = EXTRA[1];
      extraTag = at(label({ look, text: 'H₂' }), top.x, top.y + R_H + 0.04, top.z);
      group.add(extraTag);
    }

    const tags = {};
    for (const key of ['before', 'after']) {
      tags[key] = LABELS[key].map(([text, p]) => at(label({ look, text }), p.x, p.y, p.z));
      group.add(...tags[key]);
    }

    // Atome wandern auf einem leichten Bogen von vorher nach nachher.
    const place = (atoms, from, to, u, lift) => atoms.forEach((a, i) => {
      a.position.lerpVectors(from[i], to[i], u);
      a.position.z += Math.sin(u * Math.PI) * lift * (i % 2 ? 1 : -1);
    });

    onFrame((t, dt) => {
      const target = state.reacted ? 1 : 0;
      const step = Math.min(dt, 0.1) / DURATION;
      state.progress = target > state.progress ? Math.min(target, state.progress + step) : Math.max(target, state.progress - step);
      const u = ease(state.progress);
      place(hAtoms, BEFORE.H, AFTER.H, u, 0.12);
      place(oAtoms, BEFORE.O, AFTER.O, u, 0.08);
      // Namen nur, wenn die Moleküle ganz sind.
      for (const tag of tags.before) tag.visible = state.progress === 0;
      for (const tag of tags.after) tag.visible = state.progress === 1;
      extraTag?.setText(state.progress === 1 ? 'H₂ übrig' : 'H₂');
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"><div class="kit-row"></div></div>');
    const react = button({
      label: 'Reagieren',
      onClick: () => {
        state.reacted = !state.reacted;
        react.textContent = state.reacted ? 'Rückgängig' : 'Reagieren';
        state.refresh();
      },
    });
    const add = button({
      label: 'Drittes H₂ dazugeben',
      toggle: true,
      onClick: (on) => {
        state.extra = on;
        state.refresh();
        rebuild();
      },
    });
    ui.querySelector('.kit-row').append(react, add);
    return ui;
  },

  hud({ state }) {
    const display = hud(
      [['Wasserstoffatome', ''], ['Sauerstoffatome', de(2, 0)], ['Moleküle', ''], ['übrig', '']],
      'Kugeln und Grössen sind Daltons Bild, nicht die heutige Physik.',
    );
    display.classList.add('k4-hud');
    state.refresh = () => {
      const h2 = state.extra ? 3 : 2;
      const leftover = state.reacted ? (state.extra ? 2 : 0) : null;
      display.set('Wasserstoffatome', de(2 * h2, 0));
      display.set('Moleküle', state.reacted ? `2 H₂O${state.extra ? ' + H₂' : ''}` : `${h2} H₂ + O₂`);
      display.set('übrig', leftover === null ? '–' : leftover ? `${leftover} H-Atome` : 'keines');
    };
    state.refresh();
    return display;
  },
});
