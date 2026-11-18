import * as THREE from 'three';
import { defineScene, body, point, line, label, buttons, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { at, v3, withBloom } from '../../02-stoffe/scenes/lib/parts.js';
import { fit } from '../../02-stoffe/scenes/lib/fit.js';

// Experiment Bindungspotential: zwei Atome auf einer Achse, darunter die Energiekurve. Ein Atom
// lässt sich ziehen; losgelassen schwingen beide gedämpft um die Bindungslänge.
// Werte aus FAKTEN.md: H₂ Morse (Tiefe 4,75 eV, 74 pm, a = 19,4 pro nm), Argon Lennard-Jones
// (Tiefe 0,0104 eV, sigma 340 pm, Minimum 382 pm). Längen in pm, Energien in eV.

const PAIRS = {
  h2: {
    name: 'Wasserstoff', formula: 'H₂', el: 'H', D: 4.75, r0: 74,
    V: (r) => 4.75 * (1 - Math.exp(-0.0194 * (r - 74))) ** 2 - 4.75,
    rMax: 300, eMin: -5.5, eMax: 2.5, ticksR: [0, 100, 200, 300], ticksE: [0, -2, -4], digits: 2, start: 125,
    atom: { nebula: 0.115, stardust: 0.085, hologram: 0.085 }, atomGain: 1,
  },
  ar: {
    name: 'Argon', formula: 'Ar₂', el: 'other', D: 0.0104, r0: 382,
    V: (r) => 4 * 0.0104 * ((340 / r) ** 12 - (340 / r) ** 6),
    rMax: 1000, eMin: -0.012, eMax: 0.0055, ticksR: [0, 250, 500, 750, 1000], ticksE: [0, -0.005, -0.01], digits: 4, start: 560,
    atom: { nebula: 0.15, stardust: 0.14, hologram: 0.14 }, atomGain: { nebula: 0.7, stardust: 1, hologram: 1 },
  },
};

const CAMERA = [0, 0, 3.2];
const WIDTH = 2; // Breite der Achse in Szeneneinheiten
const ATOMS_Y = 0.55;
const PLOT = { y0: -0.85, y1: 0.12 }; // senkrechter Bereich des Diagramms
const PERIOD = 1.4; // Sekunden für eine kleine Schwingung (stark verlangsamt)
const DAMPING = 0.6; // pro Sekunde
const EV_PM_TO_NN = 1.602e-19 / 1e-12 / 1e-9; // 1 eV/pm in Nanonewton

// Kraft als Steigung, numerisch: F = -dV/dr in eV/pm.
const force = (p, r) => -(p.V(r + 0.01) - p.V(r - 0.01)) / 0.02;

// Kleinster Abstand mit V(r) = e, durch Halbieren zwischen 1 pm und r0 (dort fällt V).
function inner(p, e) {
  let lo = 1;
  let hi = p.r0;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (p.V(mid) > e) lo = mid; else hi = mid;
  }
  return hi;
}

// Masse der Rechnung so, dass kleine Schwingungen PERIOD Sekunden dauern.
function massOf(p) {
  const k = (p.V(p.r0 + 0.5) - 2 * p.V(p.r0) + p.V(p.r0 - 0.5)) / 0.25;
  return k / (2 * Math.PI / PERIOD) ** 2;
}

for (const p of Object.values(PAIRS)) {
  p.m = massOf(p);
  p.rTop = inner(p, p.eMax); // dort verlässt die Kurve das Diagramm nach oben
  p.rDrag = inner(p, -0.15 * p.D); // näher lässt sich nicht ziehen: Die Atome bleiben gebunden
}

const kraftText = (p, r, mode) => {
  if (mode === 'apart') return 'keine, getrennt';
  if (Math.abs(r - p.r0) < 0.02 * p.r0) return 'im Gleichgewicht';
  return r > p.r0 ? 'anziehend' : 'abstossend';
};

export default withBloom(defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { pair: 'h2', r: PAIRS.h2.start, v: 0, mode: 'free', damping: true },

  build({ look, colors, group, state, stage, onFrame, onDispose }) {
    // Hier dreht nichts: Ziehen verschiebt das Atom.
    stage.controls.enabled = false;
    stage.controls.autoRotate = false;
    const canvas = stage.renderer.domElement;
    canvas.style.cursor = 'ew-resize';
    onDispose(() => { canvas.style.cursor = ''; });
    const hint = document.querySelector('.hint');
    if (hint) hint.hidden = true;

    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const half = [WIDTH / 2 + 0.22, 0.82];
    // Unter 900 px ist der Platz ein flacher Streifen zwischen Kopfzeile und Textpanel, rechts
    // steht die Messwert-Anzeige (k4-hud). Dort gilt eine eigene Einteilung mit weniger
    // Beschriftungen (narrow), und das Bild wird in den freien Teil des Streifens gesetzt.
    const narrow = window.innerWidth <= 900;
    const atomsY = narrow ? 0.38 : ATOMS_Y; // schmal: Atome näher an der Kurve, das Bild wird grösser
    onFrame(() => {
      if ((window.innerWidth <= 900) !== narrow) { state.rebuild?.(); return; }
      if (!narrow) { fit(view, stage, half, distance, 0.12); return; }
      placeNarrow();
    });
    // Mitte des Inhalts in den Ursprung: Atome oben, Diagramm unten.
    const content = new THREE.Group();
    content.position.y = -(atomsY + PLOT.y0) / 2 + 0.04;
    view.add(content);

    // Lage bei schmalem Fenster: Pixel = Mitte + x · ppu, der Ursprung liegt auf 30 % der Höhe.
    function placeNarrow() {
      const w = window.innerWidth;
      const hgt = window.innerHeight;
      const ppu = hgt / 2 / (Math.tan(THREE.MathUtils.degToRad(stage.camera.fov) / 2) * distance);
      const bar = document.querySelector('.topbar')?.getBoundingClientRect();
      const panel = document.querySelector('.panel')?.getBoundingClientRect();
      const box = document.querySelector('.hud.k4-hud')?.getBoundingClientRect();
      const left = 16 + 50; // Platz für die Beschriftung der Energieachse
      const right = (box && box.width ? box.left : w) - 12;
      const top = (bar ? bar.bottom - 24 : 100) + 30; // Platz für die Etiketten der Atome
      const bottom = (panel ? panel.top : hgt * 0.54) - 8;
      const x0 = -WIDTH / 2;
      const x1 = WIDTH / 2;
      const y0 = PLOT.y0 - 0.155 + content.position.y;
      const y1 = atomsY + 0.17 + content.position.y;
      const k = Math.min(1, (right - left) / ((x1 - x0) * ppu), (bottom - top) / ((y1 - y0) * ppu));
      view.scale.setScalar(k);
      view.position.x = ((left + right) / 2 - w / 2) / ppu - k * (x0 + x1) / 2;
      view.position.y = (0.3 * hgt - (top + bottom) / 2) / ppu - k * (y0 + y1) / 2;
    }

    const p = PAIRS[state.pair];
    const sx = WIDTH / p.rMax;
    const X = (r) => -WIDTH / 2 + r * sx;
    const Y = (e) => PLOT.y0 + ((e - p.eMin) / (p.eMax - p.eMin)) * (PLOT.y1 - PLOT.y0);
    const g = (v) => v[look.id];

    // Achsen: Energie null waagrecht, Energie senkrecht bei r = 0.
    const axis = (points, gain) => content.add(line({ look, color: colors.neutral, points, smooth: false, gain }));
    axis([v3(X(0), Y(0), 0), v3(X(p.rMax), Y(0), 0)], g({ nebula: 0.45, stardust: 0.7, hologram: 0.6 }));
    axis([v3(X(0), Y(p.eMin), 0), v3(X(0), Y(p.eMax), 0)], g({ nebula: 0.45, stardust: 0.7, hologram: 0.6 }));
    for (const r of p.ticksR) {
      axis([v3(X(r), Y(0) - 0.025, 0), v3(X(r), Y(0), 0)], 0.6);
    }
    for (const e of p.ticksE) {
      if (e !== 0) axis([v3(X(0), Y(e), 0), v3(X(0) + 0.03, Y(e), 0)], 0.6);
      if (narrow && e !== 0 && e !== p.ticksE.at(-1)) continue;
      content.add(at(label({ text: `${de(e, e === 0 || p.digits === 2 ? 0 : 3)} eV`, kind: 'value' }), X(0) - 0.14, Y(e) - 0.02, 0));
    }
    // Skala der Abstände unten, unter dem Boden der Mulde.
    const scaleY = PLOT.y0 - 0.08;
    axis([v3(X(0), scaleY, 0), v3(X(p.rMax), scaleY, 0)], g({ nebula: 0.3, stardust: 0.5, hologram: 0.45 }));
    for (const r of p.ticksR) {
      axis([v3(X(r), scaleY, 0), v3(X(r), scaleY + 0.025, 0)], 0.6);
      if (narrow && r !== 0 && r !== p.rMax) continue;
      content.add(at(label({ text: `${de(r, 0)} pm`, kind: 'value' }), X(r), scaleY - 0.075, 0));
    }

    // Die Kurve.
    const pts = [];
    for (let i = 0; i <= 160; i++) {
      const r = p.rTop + (p.rMax - p.rTop) * (i / 160) ** 1.6;
      pts.push(v3(X(r), Y(p.V(r)), 0));
    }
    content.add(line({ look, color: colors.accent, points: pts, width: 1.3, gain: g({ nebula: 0.9, stardust: 1, hologram: 1 }) }));

    // Tiefe der Mulde und Bindungslänge.
    const depth = [v3(X(p.r0), Y(-p.D), 0), v3(X(p.r0), Y(0), 0)];
    content.add(line({ look, color: colors.neutral, points: depth, smooth: false, gain: g({ nebula: 0.35, stardust: 0.55, hologram: 0.5 }) }));
    if (narrow) {
      // Eine Beschriftung rechts unter dem Auslauf der Kurve, weg von den Achsen.
      content.add(at(label({ text: `${de(p.r0, 0)} pm · −${de(p.D, p.digits)} eV`, kind: 'value' }), X(0.86 * p.rMax), Y(0.8 * p.eMin), 0));
    } else {
      content.add(at(label({ text: `Tiefe ${de(p.D, p.digits)} eV`, kind: 'value' }), X(p.r0) + 0.3, Y(-p.D / 2), 0));
      content.add(at(label({ text: `Bindungslänge ${de(p.r0, 0)} pm`, kind: 'value' }), X(p.r0) + 0.32, Y(-p.D) - 0.1, 0));
    }

    // Atome auf einer Achse, beide symmetrisch zur Mitte.
    axis([v3(-WIDTH / 2, atomsY, 0), v3(WIDTH / 2, atomsY, 0)], g({ nebula: 0.18, stardust: 0.35, hologram: 0.3 }));
    const atomColor = colors.elements[p.el];
    const atomRadius = g(p.atom);
    const atomGain = typeof p.atomGain === 'number' ? p.atomGain : g(p.atomGain);
    const left = body({ look, color: atomColor, radius: atomRadius, gain: atomGain });
    const right = body({ look, color: atomColor, radius: atomRadius, gain: atomGain });
    content.add(left, right);
    const name = p.el === 'H' ? 'H' : 'Ar';
    const tagL = label({ text: name });
    const tagR = label({ text: name });
    content.add(tagL, tagR);

    // Punkt auf der Kurve in der Farbe der Atome: Er gehört zu ihrem Abstand.
    const marker = point({ look, color: atomColor, size: g({ nebula: 0.09, stardust: 0.08, hologram: 0.06 }) });
    content.add(marker);

    function place() {
      const half = (state.r * sx) / 2;
      left.position.set(-half, atomsY, 0);
      right.position.set(half, atomsY, 0);
      tagL.position.set(-half, atomsY + atomRadius + 0.03, 0);
      tagR.position.set(half, atomsY + atomRadius + 0.03, 0);
      const r = Math.min(state.r, p.rMax);
      marker.position.set(X(r), Y(Math.min(p.V(r), p.eMax)), 0);
    }

    // Ziehen: Auf der Höhe der Atome zählt der Abstand von der Mitte, im Diagramm die Lage auf der
    // Achse. Ebene z = 0 im Koordinatensystem von content.
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hit = new THREE.Vector3();
    let drag = null;
    function local(e) {
      const rect = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, stage.camera);
      if (!raycaster.ray.intersectPlane(plane, hit)) return null;
      return content.worldToLocal(hit.clone());
    }
    const clampR = (r) => Math.min(p.rMax, Math.max(p.rDrag, r));
    function rFrom(q, kind) {
      return clampR(kind === 'atoms' ? (2 * Math.abs(q.x)) / sx : (q.x + WIDTH / 2) / sx);
    }
    const down = (e) => {
      const q = local(e);
      if (!q || Math.abs(q.x) > WIDTH / 2 + 0.15) return;
      let kind = null;
      if (Math.abs(q.y - atomsY) < (narrow ? 0.14 : 0.25)) kind = 'atoms';
      else if (q.y > PLOT.y0 - 0.1 && q.y < PLOT.y1 + 0.05) kind = 'plot';
      if (!kind) return;
      drag = kind;
      canvas.setPointerCapture(e.pointerId);
      state.r = rFrom(q, kind);
      state.v = 0;
      state.mode = 'drag';
      state.damping = true;
    };
    const move = (e) => {
      if (!drag) return;
      const q = local(e);
      if (q) state.r = rFrom(q, drag);
    };
    const up = () => {
      if (!drag) return;
      drag = null;
      state.mode = 'free';
      state.v = 0;
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    onDispose(() => {
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
    });

    // Bewegung des Abstands: m r'' = F(r) − Dämpfung. Kleine Schritte, damit die Energie stimmt.
    let shown = 0;
    onFrame((t, dt) => {
      dt = Math.min(dt, 0.05);
      if (state.mode === 'free') {
        const steps = Math.ceil(dt / 0.002);
        const h = dt / steps;
        const gamma = state.damping ? DAMPING : 0;
        for (let i = 0; i < steps; i++) {
          state.v += (force(p, state.r) / p.m - gamma * state.v) * h;
          state.r += state.v * h;
          if (state.r >= p.rMax) {
            state.r = p.rMax;
            state.v = 0;
            state.mode = 'apart';
            break;
          }
        }
      }
      place();
      shown -= dt;
      if (shown <= 0) {
        shown = 0.1;
        state.refresh();
      }
    });
    place();
  },

  ui({ state, rebuild }) {
    state.rebuild = rebuild;
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(buttons({
      label: 'Paar',
      entries: [['h2', 'Wasserstoff'], ['ar', 'Argon']],
      value: state.pair,
      onPick: (id) => {
        state.pair = id;
        Object.assign(state, { r: PAIRS[id].start, v: 0, mode: 'free', damping: true });
        rebuild();
        state.refresh();
      },
    }));
    const row = h('<div class="kit-row"></div>');
    row.append(button({
      label: 'Bindung lösen',
      onClick: () => {
        // Aus der Ruhe am Boden der Mulde genau die Tiefe als Bewegungsenergie: Gesamtenergie null.
        const p = PAIRS[state.pair];
        Object.assign(state, { r: p.r0, v: Math.sqrt((2 * p.D) / p.m), mode: 'free', damping: false });
        state.refresh();
      },
    }));
    row.append(button({
      label: 'Zurücksetzen',
      onClick: () => {
        const p = PAIRS[state.pair];
        Object.assign(state, { r: p.r0, v: 0, mode: 'free', damping: true });
        state.refresh();
      },
    }));
    ui.append(row);
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Paar', ''],
      ['Abstand', ''],
      ['Energie', ''],
      ['Kraft', ''],
      ['Kraft (Steigung)', '', 'physik'],
      ['Minimum', '', 'physik'],
    ], 'Zwei Atome für sich allein. Bewegung stark verlangsamt, Kugelgrösse frei gewählt.');
    display.classList.add('k4-hud');
    state.refresh = () => {
      const p = PAIRS[state.pair];
      const r = state.r;
      display.set('Paar', `${p.name} · ${p.formula}`);
      display.set('Abstand', `${de(r, 0)} pm`);
      display.set('Energie', `${de(p.V(r), p.digits)} eV`);
      display.set('Kraft', kraftText(p, r, state.mode));
      const f = state.mode === 'apart' ? 0 : force(p, r) * EV_PM_TO_NN;
      const digits = Math.max(0, 2 - Math.floor(Math.log10(Math.max(Math.abs(f), 1e-6))));
      display.set('Kraft (Steigung)', `${de(Math.abs(f), Math.min(digits, 4))} nN`);
      display.set('Minimum', `${de(p.r0, 0)} pm · −${de(p.D, p.digits)} eV`);
    };
    state.refresh();
    return display;
  },
}), {
  nebula: { strength: 0.6, radius: 0.45, threshold: 0.12 },
});
