import * as THREE from 'three';
import { defineScene, body, line, label, buttons, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { at, v3, boxEdges, withBloom } from '../../../../kit/parts.js';
import { fit } from '../../../../kit/fit.js';

// Gitter-Betrachter: Kochsalz, Diamant, Graphit. Abstände aus FAKTEN.md und Paket 06 (pm):
// NaCl-Würfel 564, Diamant C–C 154, Graphit C–C 142 in der Schicht und 335 von Schicht zu Schicht.
// Jedes Gitter hat seinen eigenen Massstab (scale, Einheiten pro pm), damit alle drei etwa gleich
// gross erscheinen. Die Grösse der Kugeln ist frei gewählt (radius, in Szeneneinheiten).

const CAMERA = [0, 1.2, 2.8]; // etwas von oben, damit die Schichten des Graphits als Sechsecke erscheinen
const EXTENT = 0.85; // Kantenlänge des Ausschnitts in Szeneneinheiten
const NACL = 564;
const CC_DIAMOND = 154;
const DIAMOND = (4 * CC_DIAMOND) / Math.sqrt(3); // Kantenlänge der Würfelzelle, rund 356 pm
const CC_GRAPHITE = 142;
const LAYERS = 335;

// Kochsalz: Ionen auf einem Würfelgitter mit halber Kantenlänge Abstand, Na und Cl im Wechsel.
// Gezeigt: 2 × 2 × 2 Elementarzellen.
function salt() {
  const step = NACL / 2;
  const atoms = [];
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) for (let k = 0; k <= 4; k++) {
    atoms.push({ el: (i + j + k) % 2 ? 'Cl' : 'Na', p: v3(i - 2, j - 2, k - 2).multiplyScalar(step) });
  }
  return { atoms, bonds: [], size: 2 * NACL };
}

// Diamant: kubisch flächenzentriertes Gitter plus dieselben Punkte um ein Viertel der Raumdiagonale
// verschoben. Rechnung in Vierteln der Kantenlänge (q); Nachbarn haben den Abstand √3 q = 154 pm.
// Gezeigt: 2 × 2 × 2 Würfelzellen, Atome ohne Bindung im Ausschnitt fallen weg.
function diamond() {
  const pts = [];
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) for (let k = 0; k <= 4; k++) {
    if ((i + j + k) % 2) continue;
    pts.push([2 * i, 2 * j, 2 * k]);
    if (i < 4 && j < 4 && k < 4) pts.push([2 * i + 1, 2 * j + 1, 2 * k + 1]);
  }
  const q = DIAMOND / 4;
  return connect(pts.map(([x, y, z]) => v3(x - 4, y - 4, z - 4).multiplyScalar(q)), CC_DIAMOND, 1, 2 * DIAMOND);
}

// Graphit: drei Schichten aus Sechsecken, waagrecht übereinander, jede zweite um eine
// Bindungslänge verschoben (Stapelfolge ABA). Ausschnitt: Kreis mit 520 pm Radius.
function graphite() {
  const a = CC_GRAPHITE * Math.sqrt(3);
  const a1 = v3(a, 0, 0);
  const a2 = v3(a / 2, 0, (a * Math.sqrt(3)) / 2);
  const third = a1.clone().add(a2).divideScalar(3);
  const pts = [];
  [-1, 0, 1].forEach((layer) => {
    // Schicht A mit einer Sechseckmitte im Ursprung, Schicht B um ein Drittel verschoben.
    const shift = third.clone().multiplyScalar(layer === 0 ? -1 : -2);
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
      const base = a1.clone().multiplyScalar(i).addScaledVector(a2, j).add(shift);
      for (const p of [base, base.clone().add(third)]) {
        if (Math.hypot(p.x, p.z) < 520) pts.push(v3(p.x, layer * LAYERS, p.z));
      }
    }
  });
  return connect(pts, CC_GRAPHITE, 2, 1040);
}

// Bindungen zwischen Atomen im Abstand d; Atome mit weniger als min Bindungen fallen weg.
function connect(points, d, min, size) {
  const pairs = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      if (Math.abs(points[i].distanceTo(points[j]) - d) < 1) pairs.push([i, j]);
    }
  }
  const count = new Array(points.length).fill(0);
  for (const [i, j] of pairs) {
    count[i]++;
    count[j]++;
  }
  const keep = points.map((_, i) => count[i] >= min);
  const index = [];
  const atoms = [];
  points.forEach((p, i) => {
    if (!keep[i]) return;
    index[i] = atoms.length;
    atoms.push({ el: 'C', p });
  });
  const bonds = pairs.filter(([i, j]) => keep[i] && keep[j]).map(([i, j]) => [index[i], index[j]]);
  return { atoms, bonds, size };
}

const LATTICES = {
  nacl: {
    name: 'Kochsalz', build: salt, radius: { Na: 0.034, Cl: 0.048 },
    rows: [['Stoff', 'Kochsalz · NaCl'], ['Elementarzelle', `Würfel · ${de(NACL, 0)} pm`], ['Na–Cl', `${de(NACL / 2, 0)} pm`], ['Nachbarn', '6 der anderen Sorte'], ['Ebenenabstand d', `${de(NACL / 2, 0)} pm`, 'physik']],
  },
  diamond: {
    name: 'Diamant', build: diamond, radius: { C: 0.026 },
    rows: [['Stoff', 'Diamant · C'], ['C–C', `${de(CC_DIAMOND, 0)} pm`], ['Nachbarn', '4, in alle Richtungen'], ['Würfelzelle', `${de(DIAMOND, 0)} pm`, 'physik']],
  },
  graphite: {
    name: 'Graphit', build: graphite, radius: { C: 0.03 },
    rows: [['Stoff', 'Graphit · C'], ['C–C in der Schicht', `${de(CC_GRAPHITE, 0)} pm`], ['Schichtabstand', `${de(LAYERS, 0)} pm`], ['Nachbarn', '3 in der Schicht']],
  },
};

const ENTRIES = Object.entries(LATTICES).map(([id, l]) => [id, l.name]);
const cache = {};
const lattice = (id) => (cache[id] ??= LATTICES[id].build());

export default withBloom(defineScene({
  camera: { position: CAMERA, autoRotate: true },
  state: { id: 'nacl' },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    onFrame(() => fit(view, stage, [EXTENT * 0.75, EXTENT * 0.75], distance));

    const def = LATTICES[state.id];
    const { atoms, bonds, size } = lattice(state.id);
    const scale = EXTENT / size;
    const gain = { nebula: 0.75, stardust: 1, hologram: 0.85 }[look.id];
    const pos = atoms.map((a) => a.p.clone().multiplyScalar(scale));
    atoms.forEach((a, i) => {
      view.add(at(body({ look, color: colors.elements[a.el], radius: def.radius[a.el], gain }), pos[i].x, pos[i].y, pos[i].z));
    });
    for (const [i, j] of bonds) {
      view.add(line({ look, color: colors.neutral, points: [pos[i], pos[j]], smooth: false, gain: look.id === 'nebula' ? 0.5 : 0.8 }));
    }

    const tag = (text, p, kind = 'name') => view.add(at(label({ look, text, kind }), p.x, p.y, p.z));
    const help = (points) => view.add(line({ look, color: colors.neutral, points, smooth: false, gain: look.id === 'nebula' ? 0.35 : 0.6 }));
    if (state.id === 'nacl') {
      // Gitterlinien durch die Reihen der Ionen; sie machen das Würfelgitter lesbar. Bindungen
      // im Sinn geteilter Elektronen gibt es im Kochsalz nicht.
      const e = EXTENT / 2;
      for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) {
        const u = -e + (a * EXTENT) / 4;
        const w = -e + (b * EXTENT) / 4;
        for (const [p, q] of [[v3(-e, u, w), v3(e, u, w)], [v3(u, -e, w), v3(u, e, w)], [v3(u, w, -e), v3(u, w, e)]]) {
          view.add(line({ look, color: colors.neutral, points: [p, q], smooth: false, gain: { nebula: 0.12, stardust: 0.25, hologram: 0.22 }[look.id] }));
        }
      }
      // Eine Elementarzelle als Würfel hervorheben, oben vorne rechts.
      const c = NACL * scale;
      for (const { points, closed } of boxEdges(c / 2, c / 2, c / 2)) {
        view.add(line({ look, color: colors.neutral, points: points.map((p) => p.add(v3(c / 2, c / 2, c / 2))), closed, smooth: false, gain: look.id === 'nebula' ? 0.4 : 0.7 }));
      }
      tag(`${de(NACL, 0)} pm`, v3(c / 2, c + 0.05, c), 'value');
      const top = pos.reduce((a, p) => (p.y > a.y || (p.y === a.y && p.z > a.z) ? p : a));
      const na = pos.find((p, i) => atoms[i].el === 'Na' && p.y === top.y && p.z === top.z && p.x < 0);
      const cl = pos.find((p, i) => atoms[i].el === 'Cl' && p.y === top.y && p.z === top.z && p.x < 0);
      tag('Na', v3(na.x, na.y + 0.055, na.z));
      tag('Cl', v3(cl.x, cl.y + 0.075, cl.z));
    } else if (state.id === 'diamond') {
      const [i, j] = bonds.reduce((a, b) => (pos[b[0]].y + pos[b[1]].y > pos[a[0]].y + pos[a[1]].y ? b : a));
      const mid = pos[i].clone().add(pos[j]).multiplyScalar(0.5);
      tag(`${de(CC_DIAMOND, 0)} pm`, v3(mid.x, mid.y + 0.05, mid.z), 'value');
    } else {
      // Schichtabstand: senkrechte Hilfslinie am Rand zwischen oberer und mittlerer Schicht.
      const x = EXTENT * 0.56;
      const y0 = 0;
      const y1 = LAYERS * scale;
      help([v3(x, y0, 0), v3(x, y1, 0)]);
      tag(`${de(LAYERS, 0)} pm`, v3(x, (y0 + y1) / 2 + 0.02, 0), 'value');
    }
    if (state.id !== 'nacl') {
      const top = pos.reduce((a, p) => (p.y > a.y + 1e-6 || (Math.abs(p.y - a.y) < 1e-6 && p.z > a.z) ? p : a));
      tag('C', v3(top.x, top.y + 0.05, top.z));
    }
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(buttons({
      label: 'Gitter',
      entries: ENTRIES,
      value: state.id,
      onPick: (id) => {
        state.id = id;
        state.refresh();
        rebuild();
      },
    }));
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    state.refresh = () => display.fill(LATTICES[state.id].rows, 'Ausschnitt. Kugelgrössen frei gewählt.');
    state.refresh();
    return display;
  },
}), {
  nebula: { strength: 0.6, radius: 0.45, threshold: 0.12 },
});
