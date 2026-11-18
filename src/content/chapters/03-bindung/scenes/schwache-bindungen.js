import * as THREE from 'three';
import { defineScene, body, line, slider, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { v3, withBloom } from '../../02-stoffe/scenes/lib/parts.js';
import { fit } from '../../02-stoffe/scenes/lib/fit.js';
import { createIce, advance, bonds, TYPES } from './lib/water.js';

// 30 Wassermoleküle in einer Ebene (lib/water.js). Zwischen passend ausgerichteten Nachbarn
// erscheinen gestrichelte Wasserstoffbrücken. Der Regler setzt die Temperatur der Rechnung.
// Gestalt aus FAKTEN.md: O–H 96 pm, Winkel 104,5°. Der Abstand der Sauerstoffatome einer Brücke
// (R0) ist die Längeneinheit der Rechnung; im Bild ist R0 = 0,27 Szeneneinheiten.

const N = 30;
const BOX = 5; // halbe Seite des Kastens in R0
const U = 0.27; // Szeneneinheiten pro R0
const OH = 96 / 280; // O–H in R0, mit R0 = 280 pm (rund der Durchmesser eines Wassermoleküls)
const HALF = (104.5 / 2) * (Math.PI / 180);
const CAMERA = [0, -0.9, 3];
const POOL = 48; // so viele Brücken lassen sich zugleich zeichnen
const DASHES = 3;

// Regler 0 bis 100 auf k_B T in Einheiten der Brückenenergie. Nicht linear: kalt (Eis) bis
// etwa 25, warm (flüssig, Brücken reissen und bilden sich) um 50, heiss (Dampf) ab etwa 75.
const KNOTS = [[0, 0.02], [25, 0.06], [50, 0.15], [75, 0.3], [100, 0.7]];
function temperatureAt(p) {
  for (let i = 1; i < KNOTS.length; i++) {
    const [p0, t0] = KNOTS[i - 1];
    const [p1, t1] = KNOTS[i];
    if (p <= p1) return t0 + ((p - p0) / (p1 - p0)) * (t1 - t0);
  }
  return KNOTS.at(-1)[1];
}

// Lage der Wasserstoffatome eines Moleküls relativ zum Sauerstoff, in R0. Sorte B hat das zweite
// Wasserstoffatom aus der Ebene heraus gekippt (siehe lib/water.js).
function hydrogens(type, phi) {
  if (type === 'A') return TYPES.A.donors.map((d) => [Math.cos(phi + d) * OH, Math.sin(phi + d) * OH, 0]);
  const c = Math.cos(2 * HALF);
  const s = Math.sin(2 * HALF);
  return [
    [Math.cos(phi) * OH, Math.sin(phi) * OH, 0],
    [Math.cos(phi) * OH * c, Math.sin(phi) * OH * c, OH * s],
  ];
}

export default withBloom(defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { p: 15, sys: null, formed: 0, rate: 0, count: 0 },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    onFrame(() => fit(view, stage, [BOX * U + 0.05, BOX * U * 0.85], distance, 0.16));
    const g = (v) => v[look.id];

    if (!state.sys) {
      state.sys = createIce(N, BOX);
      state.sys.T = temperatureAt(state.p);
    }
    const sys = state.sys;

    // Kasten.
    const b = BOX * U;
    view.add(line({
      look, color: colors.neutral, closed: true, smooth: false,
      points: [v3(-b, -b, 0), v3(b, -b, 0), v3(b, b, 0), v3(-b, b, 0)],
      gain: g({ nebula: 0.1, stardust: 0.3, hologram: 0.3 }),
    }));

    // Moleküle.
    const oGain = g({ nebula: 0.8, stardust: 1, hologram: 1 });
    const hGain = g({ nebula: 0.7, stardust: 0.5, hologram: 0.9 });
    const molecules = [];
    for (let i = 0; i < N; i++) {
      const o = body({ look, color: colors.elements.O, radius: g({ nebula: 0.05, stardust: 0.045, hologram: 0.04 }), gain: oGain });
      const hs = [0, 1].map(() => body({ look, color: colors.elements.H, radius: g({ nebula: 0.03, stardust: 0.028, hologram: 0.024 }), gain: hGain }));
      view.add(o, ...hs);
      molecules.push({ o, hs });
    }

    // Brücken: ein Vorrat gestrichelter Linien, die jedes Bild neu verteilt werden.
    // Sternenstaub: Die Perlen einer kurzen Linie liegen dicht und addieren sich, darum schwächer.
    const dashGain = g({ nebula: 0.6, stardust: 0.18, hologram: 1 });
    const pool = [];
    for (let k = 0; k < POOL * DASHES; k++) {
      const d = line({ look, color: colors.accent, points: [v3(0, 0, 0), v3(1, 0, 0)], smooth: false, gain: dashGain });
      d.visible = false;
      view.add(d);
      pool.push(d);
    }

    const tmp = v3(0, 0, 0);
    // Eine Brücke zählt als neu, wenn sie in der letzten Sekunde nicht bestand. So zählt ein
    // kurzes Flackern an der Schwelle nicht mit.
    const seen = new Map();
    let clock = 0;
    let tally = 0;
    let measure = 0;
    function draw() {
      for (let i = 0; i < N; i++) {
        const m = molecules[i];
        const x = sys.x[i] * U;
        const y = sys.y[i] * U;
        m.o.position.set(x, y, 0);
        hydrogens(sys.type[i], sys.phi[i]).forEach(([hx, hy, hz], k) => m.hs[k].position.set(x + hx * U, y + hy * U, hz * U));
      }
      const list = bonds(sys);
      let used = 0;
        for (const [donor, which, acceptor, e] of list) {
        if (used >= POOL) continue;
        const from = molecules[donor].hs[which].position;
        const to = molecules[acceptor].o.position;
        tmp.subVectors(to, from);
        const length = tmp.length();
        const angle = Math.atan2(tmp.y, tmp.x);
        const strength = Math.min(1, (e - 0.4) / 0.4);
        for (let k = 0; k < DASHES; k++) {
          const d = pool[used * DASHES + k];
          const u = 0.12 + (k * 0.76) / DASHES;
          d.position.set(from.x + tmp.x * u, from.y + tmp.y * u, from.z);
          d.rotation.z = angle;
          d.scale.x = length * 0.16;
          d.setGain(dashGain * strength);
          d.visible = true;
        }
        used++;
      }
      for (let k = used * DASHES; k < pool.length; k++) pool[k].visible = false;
      for (const [donor, which, acceptor] of list) {
        const key = `${donor}-${which}-${acceptor}`;
        const last = seen.get(key);
        if (last === undefined || clock - last > 1) tally++;
        seen.set(key, clock);
      }
      state.count = list.length;
    }
    // Beim ersten Bild zählen die vorhandenen Brücken nicht als neu.
    draw();
    tally = 0;

    onFrame((t, dt) => {
      clock += dt;
      advance(sys, dt);
      draw();
      measure += dt;
      if (measure >= 1) {
        state.rate = state.rate === null ? tally / measure : state.rate + 0.5 * (tally / measure - state.rate);
        tally = 0;
        measure = 0;
      }
      state.refresh?.();
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(slider({
      label: 'Temperatur',
      min: 0, max: 100, step: 1, value: state.p,
      format: (p) => de(100 * temperatureAt(p), 0),
      unit: '% der Brückenenergie',
      onInput: (p) => {
        state.p = p;
        if (state.sys) state.sys.T = temperatureAt(p);
      },
    }));
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Brücken', ''],
      ['neu gebildet', ''],
      ['Moleküle', `${N}`],
      ['Brückenenergie', 'rund 0,2 eV', 'physik'],
    ], 'Ebene, stark vereinfacht. Temperatur nicht geeicht.');
    display.classList.add('k4-hud');
    let last = '';
    state.refresh = () => {
      const text = [`${de(state.count, 0)}`, `${de(state.rate ?? 0, 0)} pro Sekunde`];
      const key = text.join('|');
      if (key === last) return;
      last = key;
      display.set('Brücken', text[0]);
      display.set('neu gebildet', text[1]);
    };
    state.refresh();
    return display;
  },
}), {
  nebula: { strength: 0.6, radius: 0.45, threshold: 0.12 },
});
