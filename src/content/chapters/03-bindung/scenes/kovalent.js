import * as THREE from 'three';
import { defineScene, body, cloud, sampleDensity, line, circle, label, slider, buttons, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { at, withBloom } from '../../02-stoffe/scenes/lib/parts.js';
import { fit } from '../../02-stoffe/scenes/lib/fit.js';

// Zwei Wasserstoffkerne und die Wolke eines Elektrons im Molekülorbital aus zwei 1s-Funktionen:
// Summe (bindend) oder Differenz (lockernd). Bohr-Radius aus FAKTEN.md, Längen in pm.
// Die Farbe der Punkte zeigt das Vorzeichen der Welle (pos, neg), wie in der Orbital-Szene.

const A0 = 52.918;
const S = 1 / 220; // Szeneneinheiten pro pm
const CAMERA = [0, 0.35, 2.5];
const COUNT = 16000;

// Überlappung zweier 1s-Funktionen im Abstand R (in Bohr-Radien).
const overlap = (R) => Math.exp(-R) * (1 + R + (R * R) / 3);

export default withBloom(defineScene({
  camera: { position: CAMERA, autoRotate: true },
  state: { kind: 'bonding', d: 74 },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const half = state.d / 2;
    const reach = (half + 2.6 * A0) * S; // dort ist die Dichte auf 0,6 % gefallen
    const distance = Math.hypot(...CAMERA);
    onFrame(() => fit(view, stage, [reach, reach * 0.8], distance, 0.08));

    // Dichte |ψA ± ψB|² in Szeneneinheiten; ψ = exp(−r/a0), ohne Normierung (nur die Form zählt).
    const sign = state.kind === 'bonding' ? 1 : -1;
    const a = A0 * S;
    const xA = -half * S;
    const xB = half * S;
    const cut = 2.6 * a;
    const psi = (x, y, z) => {
      const rA = Math.hypot(x - xA, y, z);
      const rB = Math.hypot(x - xB, y, z);
      return Math.exp(-rA / a) + sign * Math.exp(-rB / a);
    };
    const positions = sampleDensity({
      // Rund abgeschnitten, sonst zeichnet sich in Nebula der Würfel der Stichprobe ab.
      density: (x, y, z) => (Math.min(Math.hypot(x - xA, y, z), Math.hypot(x - xB, y, z)) > cut ? 0 : psi(x, y, z) ** 2),
      extent: reach,
      count: COUNT,
      maxDensity: sign > 0 ? (1 + Math.exp(-state.d / A0)) ** 2 : 1,
    });
    // Farben nach dem Vorzeichen der Welle. Im lockernden Zustand ist die Welle links positiv,
    // rechts negativ; auf der Mittelebene ist sie null.
    const pos = new THREE.Color(colors.pos);
    const neg = new THREE.Color(colors.neg);
    const tint = new Float32Array(COUNT * 3);
    let colored = 0;
    const paint = () => {
      for (; colored < positions.filled; colored++) {
        const c = positions[colored * 3] < 0 || sign > 0 ? pos : neg;
        tint.set([c.r, c.g, c.b], colored * 3);
      }
    };
    paint();
    const gain = { nebula: 0.9, stardust: 1, hologram: 1 }[look.id];
    const c = cloud({ look, color: colors.pos, positions, colors: tint, gain });
    view.add(c);
    const colorAttr = c.geometry.getAttribute('aColor');
    onFrame((t, dt) => {
      if (colored < COUNT) {
        const from = colored;
        // cloud rechnet in update weiter; die Farben der neuen Punkte vorher setzen.
        positions.grow(4);
        paint();
        colorAttr.clearUpdateRanges();
        colorAttr.addUpdateRange(from * 3, (colored - from) * 3);
        colorAttr.needsUpdate = true;
      }
      c.update(t, dt);
    });

    // Kerne: viel zu gross gezeichnet, sonst wären sie unsichtbar.
    const nucleus = { nebula: 0.03, stardust: 0.028, hologram: 0.022 }[look.id];
    for (const x of [xA, xB]) {
      view.add(at(body({ look, color: colors.nucleus, radius: nucleus }), x, 0, 0));
    }
    // Unter 900 px ist das Bild klein, die beiden Etiketten lägen übereinander und auf der Mitte.
    // Dort entfallen sie.
    const narrow = window.innerWidth <= 900;
    onFrame(() => { if ((window.innerWidth <= 900) !== narrow) state.rebuild?.(); });
    if (!narrow) {
      view.add(at(label({ text: 'Kern' }), xA, -0.13, 0));
      view.add(at(label({ text: 'Kern' }), xB, -0.13, 0));
    }

    // Mittelebene als Ring quer zur Achse.
    const ring = line({
      look, color: colors.neutral, points: circle(Math.min(reach * 0.6, 0.45), 'xy'), closed: true,
      gain: { nebula: 0.08, stardust: 0.4, hologram: 0.35 }[look.id],
    });
    ring.rotation.y = Math.PI / 2;
    view.add(ring);
    view.add(at(label({ text: 'Mittelebene' }), 0, Math.min(reach * 0.6, 0.45) + 0.02, 0));
  },

  ui({ state, rebuild }) {
    state.rebuild = rebuild;
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(buttons({
      label: 'Zustand',
      entries: [['bonding', 'bindend'], ['antibonding', 'lockernd']],
      value: state.kind,
      onPick: (k) => {
        state.kind = k;
        state.refresh();
        rebuild();
      },
    }));
    ui.append(slider({
      label: 'Abstand der Kerne',
      min: 50, max: 300, step: 1, value: state.d, unit: 'pm',
      onInput: (d) => {
        state.d = d;
        state.refresh();
        rebuild();
      },
    }));
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Zustand', ''],
      ['Abstand', ''],
      ['Mitte', ''],
      ['Dichte Mitte', '', 'physik'],
      ['Überlappung S', '', 'physik'],
    ], 'Ein Elektron. Farbe: Vorzeichen der Welle. Kerne nicht massstäblich.');
    // Unter 900 px bleibt die Anzeige oben rechts sichtbar (style.css, .k4-hud).
    display.classList.add('k4-hud');
    state.refresh = () => {
      const R = state.d / A0;
      display.set('Zustand', state.kind === 'bonding' ? 'bindend, ψA + ψB' : 'lockernd, ψA − ψB');
      display.set('Abstand', `${de(state.d, 0)} pm`);
      // Dichte auf der Mittelebene im Vergleich zu zwei Atomen ohne Überlagerung.
      display.set('Mitte', state.kind === 'bonding' ? 'verdichtet' : 'Lücke, Dichte null');
      display.set('Dichte Mitte', state.kind === 'bonding'
        ? `${de(2 / (1 + overlap(R)), 2)} × ohne Überlagerung`
        : '0');
      display.set('Überlappung S', de(overlap(R), 2));
    };
    state.refresh();
    return display;
  },
}), {
  nebula: { strength: 0.55, radius: 0.45, threshold: 0.12 },
});
