import * as THREE from 'three';
import { defineScene, body, line, dispose, slider, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { v3, withBloom } from '../../../../kit/parts.js';
import { fit } from '../../../../kit/fit.js';

// Brownsche Bewegung in einer Ebene: Ein grosses Korn wird von vielen kleinen, schnellen Molekülen
// gestossen (elastische Stösse). Die Moleküle stossen nur das Korn und die Wände, nicht einander.
// Sie starten mit zufälligen Geschwindigkeiten (Normalverteilung je Richtung); die Temperatur
// skaliert alle Geschwindigkeiten mit der Wurzel der absoluten Temperatur.
// Stickstoff bei 20 °C: rund 510 m/s (quadratisches Mittel, FAKTEN.md).

const BOX = [1.05, 0.66]; // halbe Seitenlängen
const N = 150;
const R_GRAIN = 0.09;
const R_MOL = 0.012;
const MASS = 25; // Masse des Korns in Molekülmassen
const V20 = 1.4; // Szeneneinheiten pro Sekunde bei 20 °C (quadratisches Mittel), stark verlangsamt
const V_N2 = 510; // m/s bei 20 °C
const T20 = 293.15; // 20 °C in Kelvin
const KB = 1.381e-23 / 1.602e-19; // Boltzmann-Konstante in eV/K
const SAMPLE = 0.5; // Sekunden zwischen zwei Punkten der Spur
const TRAIL = 40; // Punkte der Spur
const SUBSTEPS = 4;
const CAMERA = [0, 0, 3.2];
const LIFT = 0.1; // auf breiten Fenstern etwas nach oben, weg von der Messwert-Anzeige

const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const kelvin = (celsius) => celsius + 273.15;

function createGas(celsius) {
  const v = V20 * Math.sqrt(kelvin(celsius) / T20) / Math.SQRT2; // Streuung je Richtung
  const mol = [];
  while (mol.length < N) {
    const x = (Math.random() * 2 - 1) * (BOX[0] - R_MOL);
    const y = (Math.random() * 2 - 1) * (BOX[1] - R_MOL);
    if (Math.hypot(x, y) < R_GRAIN + 0.03) continue;
    mol.push({ x, y, vx: gauss() * v, vy: gauss() * v });
  }
  const vg = v / Math.sqrt(MASS);
  return { mol, grain: { x: 0, y: 0, vx: gauss() * vg, vy: gauss() * vg }, celsius, trail: [], clock: 0 };
}

function stepGas(gas, dt) {
  const g = gas.grain;
  const reach = R_GRAIN + R_MOL;
  for (const m of gas.mol) {
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    if (Math.abs(m.x) > BOX[0] - R_MOL) m.vx = -Math.sign(m.x) * Math.abs(m.vx);
    if (Math.abs(m.y) > BOX[1] - R_MOL) m.vy = -Math.sign(m.y) * Math.abs(m.vy);
    // Elastischer Stoss mit dem Korn entlang der Verbindungslinie.
    const dx = m.x - g.x;
    const dy = m.y - g.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < reach * reach) {
      const d = Math.sqrt(d2);
      const nx = dx / d;
      const ny = dy / d;
      const un = (m.vx - g.vx) * nx + (m.vy - g.vy) * ny;
      if (un < 0) {
        const j = (2 * MASS * un) / (1 + MASS); // Impulsübertrag in Molekülmassen
        m.vx -= j * nx;
        m.vy -= j * ny;
        g.vx += (j / MASS) * nx;
        g.vy += (j / MASS) * ny;
      }
    }
  }
  g.x += g.vx * dt;
  g.y += g.vy * dt;
  if (Math.abs(g.x) > BOX[0] - R_GRAIN) g.vx = -Math.sign(g.x) * Math.abs(g.vx);
  if (Math.abs(g.y) > BOX[1] - R_GRAIN) g.vy = -Math.sign(g.y) * Math.abs(g.vy);
}

function setTemperature(gas, celsius) {
  const k = Math.sqrt(kelvin(celsius) / kelvin(gas.celsius));
  for (const m of [...gas.mol, gas.grain]) {
    m.vx *= k;
    m.vy *= k;
  }
  gas.celsius = celsius;
}

export default withBloom(defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { celsius: 20, show: true, gas: null },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    onFrame(() => fit(view, stage, [BOX[0] + 0.03, BOX[1] + 0.03], distance, LIFT));

    state.gas ??= createGas(state.celsius);
    const gas = state.gas;

    const [hx, hy] = BOX;
    view.add(line({
      look, color: colors.neutral, closed: true, smooth: false,
      points: [v3(-hx, -hy, 0), v3(hx, -hy, 0), v3(hx, hy, 0), v3(-hx, hy, 0)],
      gain: { nebula: 0.12, stardust: 0.4, hologram: 0.35 }[look.id],
    }));

    const molecules = new THREE.Group();
    const molGain = { nebula: 0.7, stardust: 0.4, hologram: 0.8 }[look.id];
    const dots = gas.mol.map(() => {
      const dot = body({ look, color: colors.elements.N, radius: R_MOL, gain: molGain });
      molecules.add(dot);
      return dot;
    });
    view.add(molecules);
    const grain = body({ look, color: colors.elements.other, radius: R_GRAIN, gain: look.id === 'nebula' ? 0.8 : 1 });
    view.add(grain);
    state.setVisible = (on) => { molecules.visible = on; };
    molecules.visible = state.show;

    let trail = null;
    const drawTrail = () => {
      if (trail) dispose(trail);
      trail = null;
      if (gas.trail.length < 2) return;
      trail = line({ look, color: colors.neutral, points: gas.trail.map(([x, y]) => v3(x, y, 0)), smooth: false, gain: look.id === 'nebula' ? 0.3 : 0.7 });
      view.add(trail);
    };
    drawTrail();

    onFrame((t, dt) => {
      dt = Math.min(dt, 0.05);
      for (let i = 0; i < SUBSTEPS; i++) stepGas(gas, dt / SUBSTEPS);
      gas.mol.forEach((m, i) => dots[i].position.set(m.x, m.y, 0));
      grain.position.set(gas.grain.x, gas.grain.y, 0);
      gas.clock += dt;
      if (gas.clock >= SAMPLE) {
        gas.clock -= SAMPLE;
        gas.trail.push([gas.grain.x, gas.grain.y]);
        if (gas.trail.length > TRAIL) gas.trail.shift();
        drawTrail();
      }
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"><div class="kit-row"></div></div>');
    const show = button({
      label: 'Moleküle zeigen',
      toggle: true,
      onClick: (on) => {
        state.show = on;
        state.setVisible?.(on);
      },
    });
    show.set(state.show);
    ui.querySelector('.kit-row').append(show);
    ui.append(slider({
      label: 'Temperatur',
      min: -150, max: 1000, step: 10, value: state.celsius, unit: '°C',
      format: (c) => de(c, 0),
      onInput: (c) => {
        state.celsius = c;
        if (state.gas) setTemperature(state.gas, c);
        state.refresh();
      },
    }));
    return ui;
  },

  hud({ state }) {
    const display = hud(
      [['Temperatur', ''], ['Stickstoff, Mittel', ''], ['Bewegungsenergie', '', 'physik']],
      'Korn viel zu klein gezeichnet, Bewegung stark verlangsamt.',
    );
    state.refresh = () => {
      const T = kelvin(state.celsius);
      display.set('Temperatur', `${de(state.celsius, 0)} °C`);
      display.set('Stickstoff, Mittel', `${de(Math.round(V_N2 * Math.sqrt(T / T20) / 10) * 10, 0)} m/s`);
      display.set('Bewegungsenergie', `${de(1.5 * KB * T, 3)} eV`);
    };
    state.refresh();
    return display;
  },
}), {
  nebula: { strength: 0.6, radius: 0.45, threshold: 0.12 },
});
