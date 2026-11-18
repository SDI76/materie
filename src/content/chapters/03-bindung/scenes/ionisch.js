import * as THREE from 'three';
import { defineScene, body, point, line, label, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { at, v3, withBloom } from '../../02-stoffe/scenes/lib/parts.js';
import { fit } from '../../02-stoffe/scenes/lib/fit.js';

// Ionenbindung in Schritten: Natrium und Chlor, ein Elektron wechselt, die Ionen ziehen sich an,
// viele Paare bilden ein Würfelgitter. Werte aus FAKTEN.md und Paket 07: Abstand im Kochsalz
// 282 pm (halbe Kante der Elementarzelle von 564 pm), e²/(4π ε0) = 1,440 eV nm.
// Längen in pm. Kugelgrössen frei gewählt; Na wird beim Abgeben kleiner, Cl beim Aufnehmen grösser.

const S = 1 / 300; // Szeneneinheiten pro pm
const NACL = 282;
const START = 700; // Abstand der Atome am Anfang
const COULOMB = 1.44; // eV nm
const CAMERA = [0, 0.25, 3.1];
const SIDE = 4; // Ionen pro Kante im Gitter: 4 × 4 × 4 = 64
const RADIUS = { na: 0.24, cl: 0.17, naIon: 0.13, clIon: 0.2 };
const LATTICE = { na: 0.075, cl: 0.115 }; // kleiner im Gitter, damit man hineinsieht
const STEPS = [
  'Natrium und Chlor',
  'Ein Elektron wechselt',
  'Die Ionen ziehen sich an',
  'Viele Paare bilden ein Gitter',
];
const DURATION = [0, 1.8, 1.6, 3.2]; // Sekunden für den Übergang in einen Schritt

const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const energy = (r) => COULOMB / (r / 1000); // Anziehung in eV, r in pm

// Gitterplätze, Mitte im Ursprung. Die Ecke mit dem Paar aus den ersten Schritten liegt so, dass
// dieses Paar in der Mitte einer Kante bleibt: Na bei (−141, y, z), Cl bei (+141, y, z).
function sites() {
  const list = [];
  const o = ((SIDE - 1) * NACL) / 2;
  for (let i = 0; i < SIDE; i++) for (let j = 0; j < SIDE; j++) for (let k = 0; k < SIDE; k++) {
    list.push({ na: (i + j + k) % 2 === 0, p: v3(i * NACL - o, j * NACL - o, k * NACL - o) });
  }
  return list;
}

// Startpunkte der übrigen Paare beim Bilden des Gitters: verstreut auf einer Kugelschale.
function scatter(count) {
  const out = [];
  for (let n = 0; n < count; n++) {
    const d = v3(0, 0, 0).randomDirection().multiplyScalar(1100 + Math.random() * 500);
    out.push([d.x, d.y, d.z, Math.random() * 1.2]);
  }
  return out;
}

export default withBloom(defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { step: 0, time: 10, starts: null },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const latticeHalf = (((SIDE - 1) * NACL) / 2) * S + LATTICE.cl;
    onFrame(() => {
      // Das Bild folgt dem Paar, während sich die Ionen nähern.
      const size = state.step === 3 ? latticeHalf * 2.2 : ((state.r ?? START) / 2) * S + 0.32;
      fit(view, stage, [size, size * 0.75], distance, 0.12);
    });
    const g = (v) => v[look.id];
    const gain = g({ nebula: 0.8, stardust: 1, hologram: 1 });
    const naColor = new THREE.Color(colors.elements.Na);
    const clColor = new THREE.Color(colors.elements.Cl);
    const posColor = new THREE.Color(colors.pos);
    const negColor = new THREE.Color(colors.neg);
    const tintBody = (object, from, to, u) => object.traverse((o) => o.material?.uniforms?.uColor?.value.lerpColors(from, to, u));

    // Das Paar aus den ersten Schritten.
    const na = body({ look, color: colors.elements.Na, radius: 1, gain });
    const cl = body({ look, color: colors.elements.Cl, radius: 1, gain });
    view.add(na, cl);
    const naTag = label({ text: 'Na' });
    const clTag = label({ text: 'Cl' });
    view.add(naTag, clTag);
    const electron = point({ look, color: colors.neg, size: g({ nebula: 0.09, stardust: 0.07, hologram: 0.05 }) });
    const eTag = label({ text: 'äusseres Elektron' });
    view.add(electron, eTag);
    // Kraftlinie zwischen den Ionen, während sie sich anziehen.
    const pull = line({ look, color: colors.neutral, points: [v3(-0.5, 0, 0), v3(0.5, 0, 0)], smooth: false, gain: 0 });
    view.add(pull);
    const gapTag = label({ text: '', kind: 'value' });
    view.add(gapTag);

    // Das Gitter (nur im letzten Schritt).
    const lattice = sites();
    // Das Paar aus den Schritten davor bekommt zwei Plätze nahe der Mitte des Gitters.
    const half = NACL / 2;
    const naSite = lattice.find((s) => s.na && s.p.x === -half && Math.abs(s.p.y) === half && Math.abs(s.p.z) === half);
    const clSite = lattice.find((s) => !s.na && s.p.y === naSite.p.y && s.p.z === naSite.p.z && s.p.x === half);
    const offset = naSite.p.clone().add(clSite.p).multiplyScalar(0.5); // Mitte des Paars im Gitter
    const others = lattice.filter((s) => s !== naSite && s !== clSite);
    if (!state.starts) state.starts = scatter(others.length);
    const ions = [];
    const ionGain = gain * g({ nebula: 0.75, stardust: 0.5, hologram: 0.85 });
    if (state.step === 3) {
      others.forEach((s, i) => {
        const b = body({ look, color: s.na ? colors.pos : colors.neg, radius: s.na ? LATTICE.na : LATTICE.cl, gain: ionGain });
        view.add(b);
        ions.push({ b, s, from: v3(...state.starts[i].slice(0, 3)), delay: state.starts[i][3] });
      });
    }

    // Lage des Paars: Abstand r in pm, Mitte im Ursprung, im Gitter auf seinem Platz.
    function placePair(r, shift) {
      na.position.set((-r / 2 + shift.x) * S, shift.y * S, shift.z * S);
      cl.position.set((r / 2 + shift.x) * S, shift.y * S, shift.z * S);
    }

    const zero = v3(0, 0, 0);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    onFrame((t, dt) => {
      state.time += Math.min(dt, 0.1);
      const step = state.step;
      const u = DURATION[step] ? ease(state.time / DURATION[step]) : 1;

      // Grösse und Farbe: neutral bis zum Wechsel, danach Ionen.
      const ionized = step === 0 ? 0 : step === 1 ? ease((state.time - 0.9) / 0.8) : 1;
      const shrink = step === 3 ? ease(state.time / 1.5) : 0;
      na.scale.setScalar(THREE.MathUtils.lerp(THREE.MathUtils.lerp(RADIUS.na, RADIUS.naIon, ionized), LATTICE.na, shrink));
      cl.scale.setScalar(THREE.MathUtils.lerp(THREE.MathUtils.lerp(RADIUS.cl, RADIUS.clIon, ionized), LATTICE.cl, shrink));
      na.setGain(THREE.MathUtils.lerp(gain, ionGain, shrink));
      cl.setGain(THREE.MathUtils.lerp(gain, ionGain, shrink));
      tintBody(na, naColor, posColor, ionized);
      tintBody(cl, clColor, negColor, ionized);
      naTag.setText(ionized > 0.5 ? 'Na⁺' : 'Na');
      clTag.setText(ionized > 0.5 ? 'Cl⁻' : 'Cl');

      // Abstand und Lage des Paars.
      let r = START;
      let shift = zero;
      if (step === 2) r = START + (NACL - START) * (u * u); // beschleunigt, wie unter einer Anziehung
      if (step === 3) {
        r = NACL;
        shift = zero.clone().lerp(offset, ease(state.time / 1.5)); // das Paar rückt auf seine Plätze
      }
      state.r = r;
      placePair(r, shift);
      naTag.position.set(na.position.x, na.position.y + na.scale.x + 0.03, na.position.z);
      clTag.position.set(cl.position.x, cl.position.y + cl.scale.x + 0.03, cl.position.z);
      naTag.setGain(step === 3 ? 0 : 1);
      clTag.setGain(step === 3 ? 0 : 1);

      // Elektron: am Rand des Natriums, dann im Bogen zum Chlor, dort geht es in der Wolke auf.
      const startE = v3((-START / 2) * S + RADIUS.na * 0.85, 0.02, 0);
      const endE = v3((START / 2) * S - RADIUS.cl * 0.7, 0.02, 0);
      let eGain = 1;
      if (step === 0) electron.position.copy(startE);
      else if (step === 1) {
        const k = ease(state.time / 1.1);
        electron.position.lerpVectors(startE, endE, k);
        electron.position.y += Math.sin(Math.PI * k) * 0.35;
        eGain = 1 - ease((state.time - 1.1) / 0.6);
      } else eGain = 0;
      electron.setGain(eGain);
      eTag.position.set(electron.position.x + 0.1, electron.position.y - 0.3, 0);
      eTag.setGain(step === 0 ? 1 : 0);

      // Hilfslinie und Abstand, solange sich die Ionen anziehen.
      const showGap = step === 1 || step === 2;
      pull.position.set(0, -0.32, 0);
      pull.scale.set((r * S), 1, 1);
      pull.setGain(showGap ? g({ nebula: 0.18, stardust: 0.5, hologram: 0.45 }) * ionized : 0);
      gapTag.position.set(0, -0.32, 0);
      gapTag.setText(`${de(r, 0)} pm · ${de(energy(r), 1)} eV`);
      gapTag.setGain(showGap && ionized > 0.5 ? 1 : 0);

      // Gitter: Die übrigen Ionen fliegen nacheinander auf ihre Plätze.
      for (const ion of ions) {
        const k = ease((state.time - ion.delay) / 1.8);
        ion.b.position.lerpVectors(ion.from, ion.s.p, k).multiplyScalar(S);
      }
      if (step === 3 && !reduced && state.time > 3.5) stage.controls.autoRotate = true;
      state.refresh?.();
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"><div class="kit-row"></div></div>');
    const next = button({
      label: 'Weiter',
      onClick: () => {
        if (state.step >= 3) return;
        state.step++;
        state.time = 0;
        show();
        rebuild();
      },
    });
    const restart = button({
      label: 'Von vorn',
      onClick: () => {
        Object.assign(state, { step: 0, time: 10, starts: null });
        show();
        rebuild();
      },
    });
    function show() {
      next.textContent = state.step === 2 ? 'Gitter bilden' : 'Weiter';
      next.hidden = state.step === 3;
    }
    show();
    ui.querySelector('.kit-row').append(next, restart);
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Schritt', ''],
      ['Natrium', ''],
      ['Chlor', ''],
      ['Abstand', ''],
      ['Anziehung', ''],
      ['Elektronegativität', 'Na 0,93 · Cl 3,16', 'physik'],
    ], 'Kugelgrössen frei gewählt. Gezeigt ist ein Ausschnitt.');
    let last = '';
    state.refresh = () => {
      const s = state.step;
      const ion = s > 1 || (s === 1 && state.time > 1.3);
      const r = state.r ?? START;
      const text = [
        `${s + 1} von 4 · ${STEPS[s]}`,
        ion ? 'Na⁺, ein Elektron abgegeben' : 'neutral',
        ion ? 'Cl⁻, ein Elektron aufgenommen' : 'neutral',
        s === 3 ? `${de(NACL, 0)} pm zum Nachbarn` : `${de(r, 0)} pm`,
        ion ? `${de(energy(r), 1)} eV pro Paar` : '–',
      ];
      const key = text.join('|');
      if (key === last) return;
      last = key;
      ['Schritt', 'Natrium', 'Chlor', 'Abstand', 'Anziehung'].forEach((name, i) => display.set(name, text[i]));
    };
    state.refresh();
    return display;
  },
}), {
  nebula: { strength: 0.6, radius: 0.45, threshold: 0.12 },
  stardust: { strength: 0.3, radius: 0.4, threshold: 0.3 },
});
