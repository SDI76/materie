import * as THREE from 'three';
import { defineScene, point, line, circle, label, button, hud } from '../../../../kit/index.js';
import { h } from '../../../../ui.js';
import { v3 } from '../../../../kit/parts.js';
import { place } from '../../../../kit/fit.js';
import { fluxTube } from '../../../../kit/flux.js';

// Betazerfall in vier Schritten (Knopf «Weiter»): Neutron (u d d); ein Down-Quark wird zum
// Up-Quark und sendet ein W⁻ aus; das W⁻ zerfällt in Elektron und Antineutrino; übrig ist ein
// Proton. Die Anzeige rechnet in jedem Schritt die Ladungssumme aus den Teilchen aus (in Dritteln
// der Elementarladung). Abstände und Zeiten sind nicht massstäblich.

const CAMERA = [0, 0, 2.8];
const HX = -0.55; // Mitte des Nukleons
const R = 0.25; // Abstand der Quarks von der Mitte
const W_POS = v3(0.15, -0.08, 0);
const E_POS = [v3(0.68, 0.28, 0), v3(0.86, 0.4, 0)]; // Elektron nach Schritt 3 und 4
const NU_POS = [v3(0.68, -0.36, 0), v3(0.86, -0.5, 0)];
// Mitte des ganzen Ablaufs (Nukleon bis Elektron): Ab Schritt 2 steht sie in der Bildmitte, im
// ersten Schritt das Nukleon allein.
const MID = (HX - R - 0.12 + 0.98) / 2;
const MOVE = 0.9; // Sekunden für einen Übergang
const COLORS = ['red', 'green', 'blue'];

// Ladungen in Dritteln der Elementarladung
const Q = { u: 2, d: -1, 'W⁻': -3, 'e⁻': -3, 'ν̄ₑ': 0, p: 3 };
const STEPS = [
  { title: 'Neutron', show: 'u d d', parts: ['u', 'd', 'd'], text: 'Ein Neutron: ein Up- und zwei Down-Quarks. Zusammen ist es ungeladen.' },
  { title: 'Down wird Up', show: 'u d u + W⁻', parts: ['u', 'd', 'u', 'W⁻'], text: 'Ein Down-Quark wird zum Up-Quark. Dabei entsteht ein W⁻-Boson mit der Ladung −1.' },
  { title: 'W zerfällt', show: 'u d u + e⁻ + ν̄ₑ', parts: ['u', 'd', 'u', 'e⁻', 'ν̄ₑ'], text: 'Das W⁻ zerfällt in ein Elektron und ein Antineutrino.' },
  { title: 'Proton', show: 'p + e⁻ + ν̄ₑ', parts: ['p', 'e⁻', 'ν̄ₑ'], text: 'Übrig ist ein Proton aus zwei Up- und einem Down-Quark. Elektron und Antineutrino fliegen davon.' },
];

const thirds = (n) => (n === 0 ? '0' : `${n > 0 ? '+' : '−'}${Math.abs(n) % 3 === 0 ? Math.abs(n) / 3 : `${Math.abs(n)}/3`}`);
export const chargeSum = (step) => STEPS[step].parts.reduce((s, p) => s + Q[p], 0);
const ease = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { step: 0, since: 10 },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const content = new THREE.Group(); // wird zwischen den Schritten waagrecht verschoben
    view.add(content);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];
    const size = 1.15 * g({ nebula: 0.2, stardust: 0.2, hologram: 0.12 });
    const gain = g({ nebula: 1.15, stardust: 1.4, hologram: 1.1 });

    // Drei Quarks im Dreieck mit Flussröhren zur Mitte
    const center = v3(HX, 0, 0);
    const quarks = [0, 1, 2].map((i) => {
      const a = Math.PI / 2 + (i * 2 * Math.PI) / 3;
      const base = v3(HX + Math.cos(a) * R, Math.sin(a) * R, 0);
      const p = point({ look, color: colors[COLORS[i]], size, gain });
      const t = label({ text: i === 0 ? 'u' : 'd' });
      content.add(p, t);
      return { p, t, base, phase: Math.random() * 6 };
    });
    const tubes = quarks.map(() => {
      const tube = fluxTube({
        look, color: colors.boson, width: g({ nebula: 1.4, stardust: 1.2, hologram: 1 }), gain: g({ nebula: 0.25, stardust: 0.45, hologram: 0.65 }),
        field: g({ nebula: 250, stardust: 300, hologram: 350 }), fieldGain: g({ nebula: 0.8, stardust: 0.6, hologram: 0.8 }),
      });
      content.add(tube);
      return tube;
    });
    const nucleon = label({ text: 'Neutron' });
    nucleon.position.set(HX, -R - 0.2, 0);
    content.add(nucleon);

    // W-Boson mit Wellenlinie vom Quark, danach Elektron und Antineutrino
    const w = point({ look, color: colors.boson, size: size * 1.1, gain });
    const wTag = label({ text: 'W⁻' });
    const wave = new THREE.Group();
    const pts = [];
    for (let i = 0; i <= 80; i++) {
      const x = i / 80;
      pts.push(v3(x, 0.035 * Math.sin(x * Math.PI * 10), 0));
    }
    wave.add(line({ look, color: colors.boson, points: pts, width: 0.9, gain: g({ nebula: 0.7, stardust: 0.9, hologram: 0.9 }) }));
    const e = point({ look, color: colors.lepton, size, gain });
    const eTag = label({ text: 'e⁻' });
    const nu = point({ look, color: colors.lepton, size: size * 0.9, gain: gain * 0.7 });
    const nuRing = line({ look, color: colors.lepton, points: circle(0.07, 'xy', 64), closed: true, gain: g({ nebula: 0.5, stardust: 0.7, hologram: 0.7 }) });
    const nuTag = label({ text: 'ν̄ₑ' });
    content.add(w, wTag, wave, e, eTag, nu, nuRing, nuTag);

    const X = new THREE.Vector3(1, 0, 0);
    const dir = new THREE.Vector3();
    const tmp = new THREE.Vector3();
    const setGain = (o, value) => {
      o.visible = value > 0.01;
      o.setGain?.(value);
    };

    onFrame((t, dt, s) => {
      place(view, s, [0.95, 0.62], distance, 0.15);
      state.since += dt;
      const k = ease(state.since / MOVE);
      const step = state.step;
      // Schritt 1: das Nukleon in der Mitte; danach rückt es nach links und macht Platz.
      content.position.x = step === 0 ? -HX : -MID + (step === 1 ? (MID - HX) * (1 - k) : 0);
      // Quarks mit leichter Unruhe
      quarks.forEach((q, i) => {
        q.p.position.copy(q.base).add(v3(Math.sin(t * 1.3 + q.phase) * 0.015, Math.cos(t * 1.1 + q.phase) * 0.015, 0));
        q.t.position.copy(q.p.position).add(v3(0, size * 0.55, 0));
        tubes[i].set(q.p.position, center).update(t, dt);
      });
      quarks[2].t.setText(step >= 1 ? 'u' : 'd');
      nucleon.setText(step === 3 ? 'Proton' : step === 0 ? 'Neutron' : '');
      nucleon.visible = step === 0 || step === 3;

      // W⁻: entsteht in Schritt 2 am Quark und wandert hinaus, vergeht in Schritt 3
      const start = quarks[2].p.position;
      const wGain = step === 1 ? 1 : step === 2 ? 1 - ease(state.since / 0.35) : 0;
      const wAt = tmp.copy(start).lerp(W_POS, step === 1 ? k : 1);
      w.position.copy(wAt);
      setGain(w, wGain * gain);
      wTag.visible = wGain > 0.5;
      wTag.position.copy(wAt).add(v3(0, size * 0.6, 0));
      dir.subVectors(wAt, start);
      const len = dir.length();
      wave.visible = wGain > 0.01 && len > 0.02;
      if (wave.visible) {
        wave.position.copy(start);
        wave.quaternion.setFromUnitVectors(X, dir.divideScalar(len));
        wave.scale.set(len, 1, 1);
        wave.children[0].setGain(wGain * g({ nebula: 0.7, stardust: 0.9, hologram: 0.9 }));
      }

      // Elektron und Antineutrino ab Schritt 3
      const show = step >= 2;
      for (const o of [e, eTag, nu, nuRing, nuTag]) o.visible = show;
      if (show) {
        const target = (list) => (step === 2 ? tmp.copy(W_POS).lerp(list[0], k) : tmp.copy(list[0]).lerp(list[1], k));
        e.position.copy(target(E_POS));
        eTag.position.copy(e.position).add(v3(0, size * 0.55, 0));
        nu.position.copy(target(NU_POS));
        nuRing.position.copy(nu.position);
        nuRing.quaternion.copy(s.camera.quaternion);
        nuTag.position.copy(nu.position).add(v3(0, size * 0.55, 0));
      }
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    const row = h('<div class="kit-row"></div>');
    const next = button({
      label: 'Weiter',
      onClick: () => {
        if (state.step >= STEPS.length - 1) return;
        state.step += 1;
        state.since = 0;
        state.refresh();
      },
    });
    const reset = button({
      label: 'Von vorn',
      onClick: () => {
        state.step = 0;
        state.since = 10;
        state.refresh();
      },
    });
    row.append(next, reset);
    ui.append(row);
    const msg = h('<p aria-live="polite" style="margin: 10px 0 0; font-size: 13.5px; line-height: 1.45; color: var(--text)"></p>');
    ui.append(msg);
    state.showStep = () => {
      msg.textContent = `Schritt ${state.step + 1} von ${STEPS.length}. ${STEPS[state.step].text}`;
      next.hidden = state.step >= STEPS.length - 1;
    };
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    state.refresh = () => {
      const s = STEPS[state.step];
      const sum = chargeSum(state.step);
      display.fill([
        ['Schritt', `${state.step + 1} von ${STEPS.length}: ${s.title}`],
        ['Teilchen', s.show],
        ['Ladungen', s.parts.map((p) => thirds(Q[p])).join(' ')],
        ['Summe', thirds(sum)],
        ['vorher → nachher', state.step === 0 ? '–' : `${thirds(chargeSum(state.step - 1))} → ${thirds(sum)}`],
      ], 'Ladung in Elementarladungen. Abstände und Zeiten nicht massstäblich.');
      state.showStep?.();
    };
    state.refresh();
    return display;
  },
});
