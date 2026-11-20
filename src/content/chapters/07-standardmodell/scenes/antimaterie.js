import * as THREE from 'three';
import { defineScene, point, body, line, label, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { particles } from '../../../index.js';
import { at, v3 } from '../../../../kit/parts.js';
import { place } from '../../../../kit/fit.js';

// Zerstrahlung: Elektron (neg) und Positron (pos) nähern sich und werden zu zwei Lichtpaketen, die
// in entgegengesetzte Richtungen davonfliegen (Impuls null). Umkehren: Ein energiereiches
// Lichtpaket fliegt an einem Atomkern vorbei und wird zu einem Paar, das auseinanderfliegt.
// Ruheenergie 511 keV aus particles.json. Das Lichtpaket beim Umkehren hat 1500 keV (Modellwert).
// Lichtpakete in der Farbe der Kraftteilchen (boson): Das Photon ist das Kraftteilchen der
// elektromagnetischen Kraft.

const CAMERA = [0, 0.1, 3.2];
const REST = particles.find((p) => p.id === 'electron').mass.ev / 1000; // keV
const GAMMA_IN = 1500; // keV, Lichtpaket beim Umkehren (Modellwert, über der Schwelle 2 · 511 keV)
const CYCLE = 5.2; // Sekunden pro Durchgang
const MEET = 2.0; // Zeitpunkt der Zerstrahlung oder Paarbildung
const FLY = 1.9; // Flugzeit danach
const START = 1.15; // Startabstand von der Mitte
const K = 1.5; // Teilchen und Lichtpakete so viel grösser als bis Paket 18, damit sie die Bühne füllen

const ease = (u) => u * u * (3 - 2 * u);

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { reverse: false },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];
    const size = K * g({ nebula: 0.17, stardust: 0.2, hologram: 0.11 });
    const gain = g({ nebula: 1.1, stardust: 1.3, hologram: 1 });

    const electron = point({ look, color: colors.neg, size, gain });
    const positron = point({ look, color: colors.pos, size, gain });
    const eTag = label({ text: 'Elektron e⁻' });
    const pTag = label({ text: 'Positron e⁺' });
    pTag.center.set(0.5, 0); // unter dem Positron, damit sich die Etiketten beim Treffen nicht decken
    view.add(electron, positron, eTag, pTag);

    // Lichtpaket: Wellenzug mit glockenförmiger Hülle entlang x, darin ein Lichtpunkt.
    function packet(text) {
      const p = new THREE.Group();
      const pts = [];
      for (let i = 0; i <= 160; i++) {
        const x = (i / 160 - 0.5) * 0.7 * K;
        pts.push(v3(x, Math.exp(-((x / (0.16 * K)) ** 2)) * 0.07 * K * Math.sin((x * 70) / K), 0));
      }
      const wave = line({ look, color: colors.boson, points: pts, gain: g({ nebula: 0.9, stardust: 1, hologram: 1 }) });
      const core = point({ look, color: colors.boson, size: size * 0.7, gain: 0.8 });
      wave.userData.g = g({ nebula: 0.9, stardust: 1, hologram: 1 });
      core.userData.g = 0.8;
      const tag = at(label({ text, kind: 'value' }), 0, 0.12 * K, 0);
      p.add(wave, core);
      p.tag = tag;
      p.visible = false;
      tag.visible = false;
      view.add(p, tag);
      return p;
    }
    const out = [packet(`γ ${de(REST, 0)} keV`), packet(`γ ${de(REST, 0)} keV`)];
    const incoming = packet(`γ ${de(GAMMA_IN, 0)} keV`);

    // Atomkern, nur beim Umkehren
    const nucleus = at(body({ look, color: colors.nucleus, radius: 0.06 * K, gain: g({ nebula: 0.7, stardust: 0.55, hologram: 0.9 }) }), 0.05, -0.2, 0);
    const nTag = at(label({ text: 'Atomkern' }), 0.05 - 0.08 * K, -0.2, 0);
    nTag.center.set(1, 0.5); // links neben dem Kern, frei von den Etiketten des Paars
    view.add(nucleus, nTag);

    // Blitz am Ort der Umwandlung
    const flash = point({ look, color: colors.boson, size: size * 2.2, gain: 0 });
    view.add(flash);

    let clock = 0;
    let axis = 0; // Richtung der auslaufenden Lichtpakete
    let lastPhase = null;

    function show(o, on) {
      o.visible = on;
      if (o.tag) o.tag.visible = on;
    }
    function placePacket(p, pos, angle, fade) {
      p.position.copy(pos);
      p.rotation.z = angle;
      p.tag.position.copy(pos).add(v3(0, 0.13 * K, 0));
      for (const c of p.children) c.setGain(c.userData.g * fade);
      p.tag.setGain(fade);
    }

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [1.35, 0.7], distance, 0.12);
      clock += dt;
      if (clock >= CYCLE) {
        clock -= CYCLE;
        axis = (Math.random() - 0.5) * Math.PI * 0.9;
      }
      const reverse = state.reverse;
      nucleus.visible = reverse;
      nTag.visible = reverse;
      const after = clock >= MEET;
      const phase = after ? 'after' : 'before';
      if (phase !== lastPhase) {
        lastPhase = phase;
        state.phase = phase;
        state.refresh?.();
      }
      const fl = clock - MEET;
      flash.setGain(fl >= 0 && fl < 0.5 ? (1 - fl / 0.5) ** 2 * 1.4 : 0);
      flash.position.set(reverse ? 0.05 : 0, reverse ? -0.08 : 0, 0);

      if (!reverse) {
        // Elektron und Positron nähern sich langsam
        const u = Math.min(1, clock / MEET);
        const x = START * (1 - ease(u));
        electron.position.set(-x, 0, 0);
        positron.position.set(x, 0, 0);
        const on = !after;
        electron.visible = on;
        positron.visible = on;
        eTag.visible = on;
        pTag.visible = on;
        eTag.position.set(-x, 0.12 * K, 0);
        pTag.position.set(x, -0.12 * K, 0);
        show(incoming, false);
        const v = Math.min(1, fl / FLY);
        const fade = fl < 0 ? 0 : Math.min(1, fl / 0.15) * (1 - Math.max(0, (v - 0.75) / 0.25));
        out.forEach((p, k) => {
          show(p, after && v < 1);
          if (!after) return;
          const dir = k === 0 ? 1 : -1;
          const r = 0.12 + v * 1.05;
          placePacket(p, v3(Math.cos(axis) * r * dir, Math.sin(axis) * r * dir, 0), axis, fade);
          // Etiketten erst, wenn die Pakete auseinander sind; sonst decken sie sich.
          p.tag.visible = v > 0.2;
        });
      } else {
        // Lichtpaket fliegt herein; am Kern wird es zu Elektron und Positron
        out.forEach((p) => show(p, false));
        const u = Math.min(1, clock / MEET);
        show(incoming, !after);
        if (!after) placePacket(incoming, v3(-START * 0.95 * (1 - u) + 0.05 * u, -0.08, 0), 0, Math.min(1, clock / 0.3));
        const v = Math.min(1, fl / FLY);
        const on = after && v < 1;
        electron.visible = on;
        positron.visible = on;
        eTag.visible = on;
        pTag.visible = on;
        if (after) {
          const r = 0.04 + ease(v) * 0.9;
          const fade = 1 - Math.max(0, (v - 0.8) / 0.2);
          electron.position.set(0.05 + r * 0.95, -0.08 + r * 0.42, 0);
          positron.position.set(0.05 + r * 0.95, -0.08 - r * 0.42, 0);
          electron.setGain(gain * fade);
          positron.setGain(gain * fade);
          eTag.position.copy(electron.position).add(v3(0, 0.12 * K, 0));
          pTag.position.copy(positron.position).add(v3(0, -0.12 * K, 0));
        }
      }
      if (!reverse || !after) {
        electron.setGain(gain);
        positron.setGain(gain);
      }
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(button({
      label: 'Umkehren',
      toggle: true,
      onClick: (on) => {
        state.reverse = on;
        state.phase = 'before';
        state.refresh();
        rebuild();
      },
    }));
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    state.refresh = () => {
      const r = de(REST, 0);
      const now = state.phase === 'after' ? 'nachher' : 'vorher';
      if (!state.reverse) {
        display.fill([
          ['Vorgang', 'Zerstrahlung'],
          ['Vorher', `${r} + ${r} keV Ruheenergie`],
          ['Nachher', `${r} + ${r} keV Licht`],
          ['Summe', `${de(2 * REST, 0)} keV`],
          ['Ladung', '−1 + 1 = 0, danach 0'],
          ['Jetzt', now],
        ], 'Bewegungsenergie vor dem Treffen vernachlässigt.');
      } else {
        display.fill([
          ['Vorgang', 'Paarbildung'],
          ['Vorher', `${de(GAMMA_IN, 0)} keV Licht`],
          ['Nachher', `${de(2 * REST, 0)} keV Ruheenergie`],
          ['', `+ ${de(GAMMA_IN - 2 * REST, 0)} keV Bewegung`],
          ['Summe', `${de(GAMMA_IN, 0)} keV`],
          ['Ladung', '0, danach −1 + 1 = 0'],
          ['Jetzt', now],
        ], 'Mindestens 1022 keV nötig. Der Kern nimmt Impuls auf.');
      }
    };
    state.phase = 'before';
    state.refresh();
    return display;
  },
});
