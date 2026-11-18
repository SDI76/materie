import * as THREE from 'three';
import { defineScene, body, line, slider, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { createSystem, advance, neighbours, NEAR } from './lib/lj.js';
import { v3, withBloom } from '../../../../kit/parts.js';
import { fit } from '../../../../kit/fit.js';

// 300 Teilchen in einer Ebene mit Lennard-Jones-Wechselwirkung (lib/lj.js), Verlet-Verfahren,
// periodische Ränder. Der Regler setzt die Zieltemperatur eines sanften Thermostats, der die
// Geschwindigkeiten skaliert. Der Zustand folgt aus der mittleren Zahl naher Nachbarn.
// Werte für Argon aus FAKTEN.md: Tiefe 0,0104 eV, sigma 340 pm.

const N = 300;
const DENSITY = 0.35; // Teilchen pro sigma²: kalt ein Kristall mit freiem Raum, heiss ein Gas
const ASPECT = 1.25;
const LY = Math.sqrt(N / DENSITY / ASPECT);
const LX = LY * ASPECT;
const UNIT = 1.45 / LY; // Szeneneinheiten pro sigma
const EPSILON = 0.0104; // eV
const SIGMA = 340; // pm
const CAMERA = [0, 0, 3.2];
const LIFT = 0.1; // auf breiten Fenstern etwas nach oben, weg von der Messwert-Anzeige

// Regler von 0 bis 100 auf k_B T in Einheiten von epsilon. Nicht linear: Der Bereich, in dem es
// flüssig ist (rund 0,42 bis 0,55), bekommt ein grösseres Stück des Reglers.
const KNOTS = [[0, 0.05], [40, 0.4], [70, 0.55], [100, 1.5]];
function temperatureAt(p) {
  for (let i = 1; i < KNOTS.length; i++) {
    const [p0, t0] = KNOTS[i - 1];
    const [p1, t1] = KNOTS[i];
    if (p <= p1) return t0 + ((p - p0) / (p1 - p0)) * (t1 - t0);
  }
  return KNOTS.at(-1)[1];
}

// Zustand aus der mittleren Zahl naher Nachbarn (Abstand unter 1,3 sigma). Gemessen in Node:
// Kristall über 4, Flüssigkeit mit Dampf zwischen 2,5 und 3,5, Gas unter 2.
// Die Grenzen haben einen kleinen Spielraum, damit die Anzeige nicht flackert.
function classify(nb, previous) {
  const slack = 0.1;
  const solid = 4 + (previous === 'fest' ? -slack : slack);
  const liquid = 2.2 + (previous === 'gasförmig' ? slack : -slack);
  return nb >= solid ? 'fest' : nb >= liquid ? 'flüssig' : 'gasförmig';
}

export default withBloom(defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { p: 20, sys: null, nb: null, phase: 'fest', since: 0 },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const half = [(LX / 2) * UNIT, (LY / 2) * UNIT];
    onFrame(() => fit(view, stage, [half[0] + 0.04, half[1] + 0.04], distance, LIFT));

    if (!state.sys) state.sys = createSystem({ n: N, lx: LX, ly: LY, T: temperatureAt(state.p) });
    const sys = state.sys;
    sys.target = temperatureAt(state.p);

    // Rand der Rechenzelle: Wer rechts hinausläuft, kommt links wieder herein.
    const [hx, hy] = half;
    view.add(line({
      look, color: colors.neutral, closed: true, smooth: false,
      points: [v3(-hx, -hy, 0), v3(hx, -hy, 0), v3(hx, hy, 0), v3(-hx, hy, 0)],
      gain: { nebula: 0.12, stardust: 0.4, hologram: 0.35 }[look.id],
    }));

    const r = 0.5 * UNIT;
    const gain = { nebula: 0.8, stardust: 0.7, hologram: 1 }[look.id];
    const atoms = [];
    for (let i = 0; i < N; i++) {
      const a = body({ look, color: colors.elements.other, radius: r, gain });
      atoms.push(a);
      view.add(a);
    }
    const place = () => {
      for (let i = 0; i < N; i++) atoms[i].position.set((sys.x[i] - LX / 2) * UNIT, (sys.y[i] - LY / 2) * UNIT, 0);
    };
    place();
    // Sternenstaub zeichnet Punkte fester Grösse: Schrumpft das Bild (schmale Fenster), liegen sie
    // dichter und brennen zusammen aus. Dort folgt die Helligkeit der Grösse im Bild.
    let shown = 1;
    if (look.id === 'stardust') {
      onFrame(() => {
        const k = Math.min(1, view.scale.x) ** 2;
        if (Math.abs(k - shown) < 0.01) return;
        shown = k;
        for (const a of atoms) a.setGain(gain * k);
      });
    }

    let measure = 0;
    onFrame((t, dt) => {
      advance(sys, dt);
      place();
      measure -= dt;
      if (measure <= 0) {
        measure = 0.25;
        // Gleitender Mittelwert über rund eine Sekunde.
        const nb = neighbours(sys);
        state.nb = state.nb === null ? nb : state.nb + 0.25 * (nb - state.nb);
        state.phase = classify(state.nb, state.phase);
        state.refresh();
      }
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(slider({
      label: 'Temperatur',
      min: 0, max: 100, step: 1, value: state.p,
      format: (p) => de(100 * temperatureAt(p), 0),
      unit: '% der Bindungsenergie',
      onInput: (p) => {
        state.p = p;
        if (state.sys) state.sys.target = temperatureAt(p);
        state.refresh();
      },
    }));
    return ui;
  },

  hud({ state }) {
    const display = hud(
      [['Zustand', ''], ['nahe Nachbarn', ''], ['Wärmeenergie', '', 'physik'], ['Bindungsenergie', `${de(EPSILON, 4)} eV`, 'physik']],
      `2D, ${N} Teilchen, Temperatur nicht geeicht. Nah: unter ${de(NEAR * SIGMA, 0)} pm.`,
    );
    // Unter 900 px blendet die Seite Messwerte aus; die Anzeige des Zustands gehört hier zum
    // Experiment und bleibt wie in Kapitel 4 oben rechts sichtbar (style.css, .k4-hud).
    display.classList.add('k4-hud');
    state.refresh = () => {
      display.set('Zustand', state.phase);
      display.set('nahe Nachbarn', state.nb === null ? '–' : `${de(state.nb, 1)} im Mittel`);
      display.set('Wärmeenergie', `${de(EPSILON * temperatureAt(state.p), 4)} eV`);
    };
    state.refresh();
    return display;
  },
}), {
  nebula: { strength: 0.55, radius: 0.4, threshold: 0.12 },
});
