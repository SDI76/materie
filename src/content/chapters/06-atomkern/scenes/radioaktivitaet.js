import * as THREE from 'three';
import { defineScene, body, point, line, label, buttons, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { at, v3 } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { path, text } from '../../05-quantenmechanik/scenes/lib/plot.js';
import { chart } from './lib/chart.js';
import { nucleus, tint } from './lib/nucleus.js';

// Zerfallsfeld: 400 Kerne. Jeder zerfällt in jedem Bild mit derselben Wahrscheinlichkeit
// p = 1 − 2^(−dt/T) und wechselt dabei die Farbe. Eine Halbwertszeit dauert T = 5 s; die Zeitachse
// ist in den echten Einheiten des Isotops beschriftet (Halbwertszeiten aus FAKTEN.md).
// Nahaufnahme: ein schematischer Kern, der abwechselnd ein Alphateilchen, ein Elektron (mit
// Antineutrino) oder ein Photon aussendet.

const T = 5; // Sekunden pro Halbwertszeit in der Simulation
const SPAN = 6; // so viele Halbwertszeiten läuft ein Durchgang
const SIDE = 20;
const COUNT = SIDE * SIDE;
const GAP = 0.07;
const CAMERA = [0, 0, 3.1];
const ISOTOPES = {
  rn222: { label: 'Radon-222', half: 3.8, unit: 'Tage', digits: 1 },
  i131: { label: 'Iod-131', half: 8, unit: 'Tage', digits: 0 },
  c14: { label: 'Kohlenstoff-14', half: 5730, unit: 'Jahre', digits: 0 },
};
const KINDS = [['alpha', 'Alpha'], ['beta', 'Beta'], ['gamma', 'Gamma']];
const CYCLE = 4.5; // Sekunden pro Zerfall in der Nahaufnahme
const EMIT = 1; // Zeitpunkt des Zerfalls im Zyklus

const fresh = () => ({ t: 0, decayed: new Array(COUNT).fill(-1), left: COUNT, history: [[0, COUNT]] }); // history: [Zeit, verbliebene] bei jeder Änderung
const realTime = (iso, t) => (t / T) * iso.half;
const fmtTime = (iso, x) => `${de(x, x === 0 ? 0 : iso.digits)} ${iso.unit}`;

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { iso: 'rn222', close: false, kind: 'alpha', sim: fresh() },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];
    const sim = state.sim;

    if (!state.close) {
      // --- Feld aus 400 Kernen ---
      // Sternenstaub: Jeder Kern ist eine Kugel aus mindestens 400 Punkten. So klein gezeichnet,
      // liegen sie dicht übereinander und brennen ohne starke Dämpfung zu Weiss aus.
      const parentGain = g({ nebula: 0.8, stardust: 0.13, hologram: 0.6 });
      const childGain = g({ nebula: 0.22, stardust: 0.085, hologram: 0.25 });
      const nuclei = [];
      for (let i = 0; i < COUNT; i++) {
        const x = ((i % SIDE) - (SIDE - 1) / 2) * GAP;
        const y = (Math.floor(i / SIDE) - (SIDE - 1) / 2) * GAP;
        const done = sim.decayed[i] >= 0;
        const b = body({ look, color: done ? colors.neutral : colors.nucleus, radius: 0.021, gain: done ? childGain : parentGain });
        view.add(at(b, x, y, 0));
        nuclei.push(b);
      }
      const flashing = new Map(); // Index -> Zeit seit dem Zerfall
      onFrame((t, dt) => {
        place(view, stage, [1.05, 0.95], distance, 0.24);
        dt = Math.min(dt, 0.1);
        if (sim.t < SPAN * T) {
          const p = 1 - 2 ** (-dt / T);
          const before = sim.left;
          sim.t = Math.min(SPAN * T, sim.t + dt);
          for (let i = 0; i < COUNT; i++) {
            if (sim.decayed[i] >= 0 || Math.random() >= p) continue;
            sim.decayed[i] = sim.t;
            sim.left--;
            tint(nuclei[i], colors.neutral);
            flashing.set(i, 0);
          }
          if (sim.left !== before) sim.history.push([sim.t, sim.left]);
          state.refresh?.();
        }
        // Aufleuchten beim Zerfall, dann auf die gedämpfte Farbe des Tochterkerns.
        for (const [i, age] of flashing) {
          const a = age + dt;
          const k = Math.exp(-a * 5);
          nuclei[i].setGain(childGain + (g({ nebula: 2.2, stardust: 0.4, hologram: 2.5 }) - childGain) * k);
          if (a > 1.2) {
            nuclei[i].setGain(childGain);
            flashing.delete(i);
          } else flashing.set(i, a);
        }
      });
      return;
    }

    // --- Nahaufnahme: ein schematischer Kern ---
    const S = 0.075;
    const core = nucleus({ look, colors, Z: 12, N: 14, scale: S, key: 'closeup' });
    view.add(core);
    const dir = new THREE.Vector3(1, 0.35, 0.25).normalize();
    const nucleons = core.nucleons;
    // Alpha: zwei Protonen und zwei Neutronen am Rand in Flugrichtung.
    const score = (n) => n.home.dot(dir);
    const sorted = [...nucleons].sort((a, b) => score(b) - score(a));
    const alpha = [...sorted.filter((n) => n.proton).slice(0, 2), ...sorted.filter((n) => !n.proton).slice(0, 2)];
    const alphaCenter = alpha.reduce((c, n) => c.add(n.home), new THREE.Vector3()).divideScalar(4);
    // Beta: das vorderste Neutron am Rand.
    const beta = sorted.find((n) => !n.proton);
    const R = core.radius;

    const tag = label({ text: '' });
    view.add(tag);
    const electron = point({ look, color: colors.neg, size: g({ nebula: 0.09, stardust: 0.07, hologram: 0.05 }) });
    const neutrino = point({ look, color: colors.lepton, size: g({ nebula: 0.06, stardust: 0.05, hologram: 0.04 }), gain: 0.45 });
    const nuTag = label({ text: 'Antineutrino', gain: 0.8 });
    const photon = point({ look, color: colors.boson, size: g({ nebula: 0.09, stardust: 0.07, hologram: 0.05 }) });
    // Welle des Photons: ein Wellenzug längs der Flugrichtung, er wächst mit dem Photon.
    const LEN = 1.1;
    const side = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
    const wavePts = [];
    for (let i = 0; i <= 120; i++) {
      const s = R + (LEN * i) / 120;
      wavePts.push(dir.clone().multiplyScalar(s).addScaledVector(side, 0.035 * Math.sin(i * 0.9)));
    }
    const wave = line({ look, color: colors.boson, points: wavePts, gain: 0.7 });
    view.add(electron, neutrino, nuTag, photon, wave);
    const nuDir = new THREE.Vector3(-0.45, -0.85, 0.25).normalize();
    const convTag = label({ text: 'Neutron → Proton', gain: 0.85 });
    view.add(convTag);

    let clock = 0;
    let shown = null;
    onFrame((t, dt) => {
      place(view, stage, [R + LEN, R + LEN * 0.6], distance, 0.1);
      dt = Math.min(dt, 0.1);
      clock = (clock + dt) % CYCLE;
      const k = state.kind;
      if (shown !== k) {
        // Wechsel der Zerfallsart: alles zurück an den Anfang.
        shown = k;
        clock = 0;
      }
      const after = Math.max(0, clock - EMIT); // Zeit seit dem Zerfall
      const fly = Math.min(1, after / (CYCLE - EMIT - 0.4));
      for (const n of nucleons) n.object.position.copy(n.home);
      tint(beta.object, colors.neutral);
      let factor = 1;
      electron.visible = neutrino.visible = nuTag.visible = photon.visible = wave.visible = convTag.visible = false;
      tag.setText('');
      if (k === 'alpha' && after > 0) {
        const shift = dir.clone().multiplyScalar(fly * 1.3 + 0.02);
        for (const n of alpha) n.object.position.copy(n.home).add(shift);
        tag.position.copy(alphaCenter).add(shift).addScaledVector(new THREE.Vector3(0, 1, 0), 0.16);
        tag.setText('Alphateilchen (Heliumkern)');
      }
      if (k === 'beta' && after > 0) {
        tint(beta.object, colors.pos);
        electron.visible = neutrino.visible = nuTag.visible = convTag.visible = true;
        convTag.position.copy(beta.home).add(new THREE.Vector3(0, 0.1, 0));
        electron.position.copy(beta.home).addScaledVector(dir, fly * 1.5);
        neutrino.position.copy(beta.home).addScaledVector(nuDir, fly * 1.3);
        nuTag.position.copy(neutrino.position).add(new THREE.Vector3(0, 0.07, 0));
        tag.position.copy(electron.position).add(new THREE.Vector3(0, 0.08, 0));
        tag.setText('Elektron');
      }
      if (k === 'gamma') {
        // Vorher angeregt (heller), nach dem Aussenden wieder normal.
        factor = after > 0 ? 1 + 0.5 * Math.exp(-after * 6) : 1.35;
        if (after > 0) {
          photon.visible = wave.visible = true;
          wave.setProgress(fly);
          photon.position.copy(dir).multiplyScalar(R + LEN * fly);
          tag.position.copy(photon.position).add(new THREE.Vector3(0, 0.09, 0));
          tag.setText('Photon (Gammastrahlung)');
        } else {
          tag.position.set(0, R + 0.12, 0);
          tag.setText('angeregter Kern');
        }
      }
      core.shade(stage.camera, factor);
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"><div class="kit-row"></div></div>');
    const restart = () => {
      state.sim = fresh();
      state.refresh(true);
      rebuild();
    };
    ui.prepend(buttons({
      label: 'Isotop',
      entries: Object.entries(ISOTOPES).map(([k, v]) => [k, v.label]),
      value: state.iso,
      onPick: (k) => {
        state.iso = k;
        restart();
      },
    }));
    const kinds = buttons({
      label: 'Zerfallsart',
      entries: KINDS,
      value: state.kind,
      onPick: (k) => {
        state.kind = k;
        state.refresh(true);
      },
    });
    kinds.style.display = state.close ? '' : 'none';
    const row = ui.querySelector('.kit-row');
    row.append(
      button({ label: 'Neu starten', onClick: restart }),
      button({
        label: 'Nahaufnahme',
        toggle: true,
        onClick: (on) => {
          state.close = on;
          kinds.style.display = on ? '' : 'none';
          state.refresh(true);
          rebuild();
        },
      }),
    );
    ui.append(kinds);
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    const plot = chart(300, 140, 'Zahl der verbliebenen Kerne über der Zeit');
    display.append(plot);
    const P = { x0: 40, x1: 292, y0: 6, y1: 104 };
    const X = (t) => P.x0 + (t / (SPAN * T)) * (P.x1 - P.x0);
    const Y = (n) => P.y1 - (n / COUNT) * (P.y1 - P.y0);
    let axes = '';
    let axesFor = null;
    let since = 0;
    let last = -1;

    function drawAxes(iso) {
      const xs = [];
      const ys = [];
      for (let i = 0; i <= 120; i++) {
        const t = (SPAN * T * i) / 120;
        xs.push(X(t));
        ys.push(Y(COUNT * 2 ** (-t / T)));
      }
      axes = `
        ${[400, 200, 100].map((n) => `<line class="k6-grid" x1="${P.x0}" y1="${Y(n)}" x2="${P.x1}" y2="${Y(n)}" />${text(P.x0 - 6, Y(n) + 4, de(n, 0), '', 'end')}`).join('')}
        <line class="k6-axis" x1="${P.x0}" y1="${P.y1}" x2="${P.x1}" y2="${P.y1}" />
        ${[0, 2, 4, 6].map((k) => text(X(k * T), P.y1 + 16, de(k * iso.half, k ? iso.digits : 0), '', 'middle')).join('')}
        ${text(P.x1, P.y1 + 32, `Zeit in ${iso.unit}`, '', 'end')}
        <path class="k6-curve" style="--c: var(--muted); stroke-width: 1.4; stroke-dasharray: 4 3; filter: none" d="__CALC__" />`.replace('__CALC__', path(xs, ys));
      axesFor = iso;
    }

    state.refresh = (force = true) => {
      const iso = ISOTOPES[state.iso];
      const sim = state.sim;
      if (axesFor !== iso) drawAxes(iso);
      // Diagramm höchstens zehnmal pro Sekunde neu zeichnen
      const now = performance.now();
      if (!force && now - since < 100 && sim.left === last) return;
      since = now;
      last = sim.left;
      // Treppe: waagrecht bis zum Zerfall, dann senkrecht auf die neue Zahl.
      const xs = [];
      const ys = [];
      let prev = COUNT;
      for (const [t, n] of sim.history) {
        xs.push(X(t), X(t));
        ys.push(Y(prev), Y(n));
        prev = n;
      }
      xs.push(X(sim.t));
      ys.push(Y(sim.left));
      const expected = COUNT * 2 ** (-sim.t / T);
      plot.svg.innerHTML = `${axes}
        <path class="k6-curve" style="--c: var(--nucleus)" d="${path(xs, ys)}" />
        ${text(P.x1, P.y0 + 6, 'gezählt', 'k6-strong', 'end', 'style="fill: var(--nucleus)"')}
        ${text(P.x1, P.y0 + 22, 'berechnet', '', 'end')}`;
      display.fill([
        ['Isotop', `${iso.label}, T = ${fmtTime(iso, iso.half)}`],
        ['Zeit', fmtTime(iso, realTime(iso, sim.t))],
        ['unzerfallen', `${de(sim.left, 0)} von ${de(COUNT, 0)}`],
        ['berechnet', de(expected, 0)],
        ['pro Bild (60/s)', `${de(100 * (1 - 2 ** (-1 / (60 * T))), 2)} %`, 'physik'],
      ], state.close
        ? `Nahaufnahme: schematischer Kern, ${KINDS.find((k) => k[0] === state.kind)[1]}zerfall. Das Feld ruht.`
        : 'T: Halbwertszeit, hier 5 Sekunden.');
    };
    // Aus der Bildschleife: ohne force höchstens zehnmal pro Sekunde
    const refresh = state.refresh;
    state.refresh = (force = false) => refresh(force);
    refresh(true);
    return display;
  },
});
