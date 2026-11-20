import { defineScene, body, point, cloud, line, circle, label, dispose, slider, buttons, hud } from '../../../../kit/index.js';
import { h } from '../../../../ui.js';
import * as THREE from 'three';
import { at, v3 } from '../../../../kit/parts.js';
import { signed } from './lib/parts.js';
import { place } from '../../../../kit/fit.js';

// Zwei Zustände: Thomsons Kathodenstrahlröhre und sein Atommodell («Rosinenkuchen»).
//
// Röhre: Die Messwerte gelten für eine angenommene Röhre (Beschleunigung 2000 V, Platten 5 cm lang
// mit 2 cm Abstand, Schirm 10 cm hinter den Platten). Ablenkung im Plattenfeld:
//   y(x) = U x² / (4 d Ua) zwischen den Platten, danach geradeaus.
// Masse und Ladung kürzen sich dabei heraus; e/m misst Thomson erst mit dem Magnetfeld dazu.

const TUBE = { ua: 2000, length: 5, gap: 2, screen: 10 }; // V, cm, cm, cm
const CM = 0.12; // Szeneneinheiten pro cm
const X_CATHODE = -1.05;
const X_PLATE = -0.35; // Anfang der Platten
const X_SCREEN = X_PLATE + (TUBE.length + TUBE.screen) * CM;
const ELECTRONS = 12; // laufende Elektronen auf dem Strahl
const GLASS = 0.28; // Glas zurückhaltend, damit der Strahl die Hauptsache bleibt

// Höhe des Strahls über der Achse (cm) an der Stelle x (cm hinter dem Plattenanfang).
function beamY(u, xcm) {
  if (xcm <= 0) return 0;
  const k = u / (4 * TUBE.gap * TUBE.ua);
  if (xcm <= TUBE.length) return k * xcm * xcm;
  return k * TUBE.length * TUBE.length + 2 * k * TUBE.length * (xcm - TUBE.length);
}
const deflection = (u) => beamY(u, TUBE.length + TUBE.screen);

const beamPoint = (u, x) => v3(x, beamY(u, (x - X_PLATE) / CM) * CM, 0);

// Glaskolben: schmaler Hals bei der Kathode, weiter Trichter zum Schirm.
function tubeRadius(x) {
  const u = Math.min(1, Math.max(0, (x - 0.2) / (X_SCREEN - 0.2)));
  return 0.2 + 0.32 * u * u * (3 - 2 * u);
}

function buildTube({ look, colors, group: scene, state, onFrame }) {
  // Die Röhre ist länger als das Bild breit: verkleinert und um ihre Mitte zentriert.
  const group = new THREE.Group();
  group.scale.setScalar(0.62);
  group.position.x = -0.62 * (X_CATHODE - 0.15 + X_SCREEN) / 2;
  scene.add(group);
  const glass = colors.neutral;
  // Längslinien und Ringe des Kolbens.
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const pts = [];
    for (let x = X_CATHODE - 0.15; x <= X_SCREEN + 0.001; x += 0.08) pts.push(v3(x, Math.cos(a) * tubeRadius(x), Math.sin(a) * tubeRadius(x)));
    group.add(line({ look, color: glass, points: pts, gain: GLASS }));
  }
  for (const x of [X_CATHODE - 0.15, X_SCREEN]) {
    group.add(line({ look, color: glass, points: circle(tubeRadius(x), 'xz', 64).map((p) => v3(x, p.x, p.z)), closed: true, gain: GLASS }));
  }
  // Kathode (Metallscheibe) und Leuchtschirm.
  group.add(at(body({ look, color: colors.neutral, radius: 0.05 }), X_CATHODE, 0, 0));
  group.add(at(label({ look, text: 'Kathode' }), X_CATHODE, 0.09, 0));
  group.add(at(label({ look, text: 'Leuchtschirm' }), X_SCREEN, tubeRadius(X_SCREEN) + 0.04, 0));

  // Platten und Strahl werden neu gebaut, wenn sich die Spannung ändert.
  const variable = [];
  let built = null;
  let spot = null;
  const runners = [];

  function plate(y, sign) {
    const c = sign > 0 ? colors.pos : sign < 0 ? colors.neg : colors.neutral;
    const x0 = X_PLATE;
    const x1 = X_PLATE + TUBE.length * CM;
    const z = 0.16;
    const p = line({ look, color: c, points: [v3(x0, y, -z), v3(x1, y, -z), v3(x1, y, z), v3(x0, y, z)], closed: true, smooth: false });
    const tag = at(label({ look, text: sign > 0 ? '+' : sign < 0 ? '−' : '0', kind: 'value' }), x0 - 0.05, y + (y > 0 ? 0.01 : -0.05), z);
    return [p, tag];
  }

  function rebuildVariable(u) {
    for (const o of variable.splice(0)) dispose(o);
    const half = (TUBE.gap / 2) * CM;
    const s = Math.sign(u);
    variable.push(...plate(half, s), ...plate(-half, -s));
    const pts = [];
    for (let x = X_CATHODE + 0.04; x <= X_SCREEN + 0.0001; x += 0.05) pts.push(beamPoint(u, x));
    pts.push(beamPoint(u, X_SCREEN));
    const beam = line({ look, color: colors.neg, points: pts });
    spot = at(point({ look, color: colors.neg, size: 0.11 }), X_SCREEN, deflection(u) * CM, 0);
    variable.push(beam, spot);
    group.add(...variable);
    built = u;
  }

  for (let i = 0; i < ELECTRONS; i++) {
    const e = point({ look, color: colors.neg, size: look.id === 'hologram' ? 0.035 : 0.065 });
    group.add(e);
    runners.push(e);
  }

  onFrame((t) => {
    if (built !== state.voltage) rebuildVariable(state.voltage);
    // Elektronen laufen gleichmässig von der Kathode zum Schirm.
    const span = X_SCREEN - X_CATHODE;
    runners.forEach((e, i) => {
      const u = (t * 0.45 + i / ELECTRONS) % 1;
      e.position.copy(beamPoint(state.voltage, X_CATHODE + u * span));
    });
  });
}

// Thomsons Atom: gleichmässig verteilte positive Ladung, darin sieben Elektronen (Beispiel).
function buildAtom({ look, colors, group, onFrame }) {
  const R = 0.62;
  const n = 26000;
  const positions = new Float32Array(n * 3);
  const p = v3(0, 0, 0);
  for (let i = 0; i < n; i++) {
    p.randomDirection().multiplyScalar(R * Math.cbrt(Math.random()));
    positions.set([p.x, p.y, p.z], i * 3);
  }
  const c = cloud({ look, color: colors.pos, positions });
  group.add(c);
  onFrame((t, dt) => c.update(t, dt));
  const spots = [[0, 0, 0], [0.3, 0.12, 0.1], [-0.28, 0.18, -0.08], [0.05, -0.32, 0.2], [-0.12, 0.05, 0.36], [0.16, 0.34, -0.22], [-0.22, -0.2, -0.27]];
  for (const [x, y, z] of spots) group.add(at(point({ look, color: colors.neg, size: 0.09 }), x, y, z));
  group.add(at(label({ look, text: 'positive Masse' }), -0.35, R + 0.02, 0));
  group.add(at(label({ look, text: 'Elektron' }), 0.3, 0.17, 0.1));
}

const CAMERA = [0.15, 0.6, 3.1];

export default defineScene({
  camera: { position: CAMERA, autoRotate: true },
  state: { mode: 'tube', voltage: 150 },

  build(args) {
    // Unter 900 px in den Streifen zwischen Kopfzeile, Textpanel und Messwert-Anzeige (wie rutherford).
    const holder = new THREE.Group();
    args.group.add(holder);
    const tube = args.state.mode === 'tube';
    const distance = Math.hypot(...CAMERA);
    args.onFrame(() => {
      if (window.innerWidth > 900) {
        holder.scale.setScalar(1);
        holder.position.set(0, 0, 0);
      } else place(holder, args.stage, tube ? [0.85, 0.4] : [0.7, 0.7], distance);
    });
    if (tube) buildTube({ ...args, group: holder });
    else buildAtom({ ...args, group: holder });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"><div class="k4-voltage"></div></div>');
    const volt = slider({
      label: 'Spannung an den Platten',
      min: -300, max: 300, step: 10, value: state.voltage, unit: 'V',
      format: (u) => signed(u, 0),
      onInput: (u) => {
        state.voltage = u;
        state.refresh();
      },
    });
    const mode = buttons({
      label: 'Ansicht wählen',
      showLabel: false,
      entries: [['tube', 'Kathodenstrahl'], ['atom', 'Thomsons Atom']],
      value: state.mode,
      onPick: (m) => {
        state.mode = m;
        volt.hidden = m !== 'tube';
        state.refresh();
        rebuild();
      },
    });
    volt.hidden = state.mode !== 'tube';
    ui.prepend(mode);
    ui.querySelector('.k4-voltage').append(volt);
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    state.refresh = () => {
      if (state.mode === 'tube') {
        const y = deflection(state.voltage);
        display.fill([
          ['Spannung', `${signed(state.voltage, 0)} V`],
          ['Ablenkung am Schirm', `${signed(y, 1)} cm`],
          ['obere Platte', state.voltage > 0 ? 'positiv' : state.voltage < 0 ? 'negativ' : 'ungeladen'],
        ], 'Angenommene Röhre: 2000 V Beschleunigung, Platten 5 cm lang und 2 cm auseinander, Schirm 10 cm dahinter.');
      } else {
        display.fill([
          ['Elektronen', '7 (Beispiel)'],
          ['positive Ladung', '+7, verteilt'],
          ['Gesamtladung', '0'],
        ], 'Thomsons Vermutung, 1911 widerlegt. Die Zahl der Elektronen ist ein Beispiel.');
      }
    };
    state.refresh();
    return display;
  },
});
