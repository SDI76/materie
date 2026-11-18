import * as THREE from 'three';
import { defineScene, point, cloud, line, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { particles } from '../../../index.js';
import { v3, withBloom } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { tag } from '../../07-standardmodell/scenes/lib/tag.js';
import { fluxTube } from '../../07-standardmodell/scenes/lib/flux.js';

// Links ein Proton, vereinfacht wie in Kapitel 7: drei Valenzquarks, Flussröhren zu einem
// Treffpunkt, eine Hülle. Rechts ein Balken für die Masse des Protons (938,272 MeV/c²), unten der
// Anteil der Quarkmassen (2 × 2,2 + 4,7 = 9,1 MeV/c², aus particles.json) in der Farbe der Quarks,
// darüber der Rest in der Farbe der Kraftteilchen: Energie des Gluonfelds und der Quarkbewegung.
// «Higgs-Feld aus»: Der Quarkanteil verschwindet, der Balken wird um ihn kürzer, sonst nichts.
// Die Höhe des Balkens ist massstäblich: 9 von 938 sind rund 1 % der Höhe.

const CAMERA = [0, 0.15, 3.6];
const HULL = 0.62;
const BAR = { x: 0.62, y0: -0.78, h: 1.6, w: 0.32, d: 0.06 };
const PROTON_X = -0.8;
const COLORS = ['red', 'green', 'blue'];
const byId = Object.fromEntries(particles.map((p) => [p.id, p]));
const MEV = (id) => byId[id].mass.ev / 1e6;
const QUARKS = 2 * MEV('up') + MEV('down'); // 9,1 MeV/c²
const PROTON = MEV('proton'); // 938,272 MeV/c²
const UP = new THREE.Vector3(0, 1, 0);

// Gleichmässig gefüllter Quader als Punktwolke: ein Raster mit kleinem Zufallsversatz, damit die
// Füllung ruhig wirkt und nicht fleckig.
function box(n, x0, x1, y0, y1, d) {
  const cols = Math.max(1, Math.round(Math.sqrt((n * (x1 - x0)) / (y1 - y0))));
  const rows = Math.max(1, Math.round(n / cols));
  const pos = new Float32Array(cols * rows * 3);
  let k = 0;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = x0 + ((i + 0.2 + Math.random() * 0.6) / cols) * (x1 - x0);
      const y = y0 + ((j + 0.2 + Math.random() * 0.6) / rows) * (y1 - y0);
      pos.set([x, y, (Math.random() - 0.5) * d], k++ * 3);
    }
  }
  return pos;
}

const create = defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { higgs: true },

  build({ look, colors, group, state, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];

    // --- Proton ---
    const proton = new THREE.Group();
    proton.position.x = PROTON_X;
    view.add(proton);
    const n = g({ nebula: 3500, stardust: 7000, hologram: 6000 });
    const pos = new Float32Array(n * 3);
    const d = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const r = HULL * Math.min(1, Math.abs(gauss()) * 0.42 + Math.random() ** 0.9 * 0.35);
      d.randomDirection().multiplyScalar(r);
      pos.set([d.x, d.y, d.z], i * 3);
    }
    const hull = cloud({ look, color: colors.nucleus, positions: pos, reveal: false, gain: g({ nebula: 0.2, stardust: 0.24, hologram: 0.22 }) });
    proton.add(hull);

    const quarkSize = g({ nebula: 0.3, stardust: 0.24, hologram: 0.12 });
    const quarks = ['up', 'up', 'down'].map((flavor, i) => {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
      const base = v3(Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0);
      const waves = [0, 1, 2].map(() => [0, 1, 2].map(() => [0.35 + Math.random() * 0.7, Math.random() * Math.PI * 2, 0.025 + Math.random() * 0.03]));
      const p = point({ look, color: colors[COLORS[i]], size: quarkSize, gain: g({ nebula: 1, stardust: 1.5, hologram: 1.1 }) });
      const t = tag({ text: byId[flavor].symbol, kind: 'name', gain: 0.85 });
      proton.add(p, t);
      return { base, waves, p, t, pos: base.clone() };
    });
    const tubes = quarks.map(() => {
      const t = fluxTube({
        look, color: colors.boson, width: g({ nebula: 1.5, stardust: 1.3, hologram: 1 }), gain: g({ nebula: 0.2, stardust: 0.45, hologram: 0.7 }),
        field: g({ nebula: 400, stardust: 600, hologram: 700 }), fieldGain: g({ nebula: 0.9, stardust: 0.7, hologram: 0.9 }),
      });
      proton.add(t);
      return t;
    });
    const junction = v3(0, 0, 0);
    const protonTag = tag({ text: 'Proton', kind: 'name', gain: 0.85 });
    protonTag.position.set(0, -HULL - 0.12, 0);
    proton.add(protonTag);

    // --- Balken ---
    const bar = new THREE.Group();
    bar.position.set(BAR.x, BAR.y0, 0);
    view.add(bar);
    const hw = BAR.w / 2;
    const quarkH = (QUARKS / PROTON) * BAR.h;
    const restH = BAR.h - quarkH;
    const density = g({ nebula: 2600, stardust: 9000, hologram: 7000 }); // Punkte pro Flächeneinheit
    const restGain = g({ nebula: 0.3, stardust: 0.5, hologram: 0.45 });
    const rest = cloud({ look, color: colors.boson, positions: box(Math.round(density * BAR.w * restH), -hw, hw, 0, restH, BAR.d), reveal: false, gain: restGain });
    // Der Quarkanteil ist nur rund 1 % hoch; er bekommt dichtere Punkte, damit er sichtbar bleibt.
    const quarkFill = cloud({ look, color: colors.quark, positions: box(g({ nebula: 260, stardust: 600, hologram: 500 }), -hw, hw, 0, quarkH, BAR.d), reveal: false, gain: g({ nebula: 0.7, stardust: 1.2, hologram: 1 }) });
    const lineGain = g({ nebula: 0.4, stardust: 0.7, hologram: 0.65 });
    const outline = (y1) => [v3(-hw, 0, 0), v3(hw, 0, 0), v3(hw, y1, 0), v3(-hw, y1, 0)];
    const frame = line({ look, color: colors.neutral, points: outline(BAR.h), closed: true, smooth: false, gain: lineGain });
    const stack = new THREE.Group(); // alles, was mit dem Quarkanteil nach unten rückt
    stack.add(rest, frame);
    bar.add(stack, quarkFill);
    // Marke für den Quarkanteil: kurzer Strich nach rechts
    const quarkLine = line({ look, color: colors.quark, points: [v3(-hw - 0.03, quarkH / 2, 0), v3(-hw - 0.16, quarkH / 2, 0)], smooth: false, gain: lineGain * 1.4 });
    bar.add(quarkLine);

    const totalTag = tag({ text: '', kind: 'value' });
    totalTag.position.set(0, BAR.h + 0.03, 0);
    const restTag = tag({ text: 'Energie der starken Kraft · 929 MeV', kind: 'name', gain: 0.9 });
    restTag.position.set(-hw - 0.04, BAR.h * 0.55, 0);
    restTag.center.set(1, 0.5);
    const quarkTag = tag({ text: 'Massen der Quarks · 9 MeV', kind: 'name', gain: 0.9 });
    quarkTag.position.set(-hw - 0.18, quarkH / 2, 0);
    quarkTag.center.set(1, 0.5);
    stack.add(totalTag, restTag);
    bar.add(quarkTag);

    // Gedankenexperiment ein- und ausblenden (600 ms)
    let share = state.higgs ? 1 : 0;
    let shown = '';
    const quarkGain = g({ nebula: 0.7, stardust: 1.2, hologram: 1 });

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [1.3, 0.95], distance, 0.16);
      // Unter 900 px ist das Bild klein: Etiketten weg (die Werte stehen in der Anzeige), und in
      // Nebula den Balken dunkler, sonst verschmiert ihn der Bloom (feste Breite in Pixeln).
      const wide = window.innerWidth > 900;
      for (const l of [restTag, protonTag, totalTag, ...quarks.map((q) => q.t)]) l.visible = wide;
      const small = look.id === 'nebula' ? Math.min(1, 0.2 + 0.8 * view.scale.x) : 1;
      rest.setGain(restGain * small);
      frame.setGain(lineGain * small);
      const target = state.higgs ? 1 : 0;
      share += Math.sign(target - share) * Math.min(Math.abs(target - share), dt / 0.6);
      stack.position.y = -(1 - share) * quarkH;
      quarkFill.setGain(quarkGain * share);
      quarkFill.visible = share > 0.01;
      quarkLine.setGain(lineGain * 1.4 * share);
      quarkLine.visible = share > 0.01;
      quarkTag.setGain(0.9 * share);
      quarkTag.visible = share > 0.01 && wide;
      const total = `${de(QUARKS * share + (PROTON - QUARKS), 0)} MeV`;
      if (total !== shown) totalTag.setText((shown = total));

      // Quarks bewegen sich unruhig um ihre Grundlage; die Grundlage dreht mit der Kamera.
      const yaw = Math.atan2(s.camera.position.x, s.camera.position.z);
      junction.set(0, 0, 0);
      for (const q of quarks) {
        q.pos.copy(q.base).applyAxisAngle(UP, yaw);
        for (let ax = 0; ax < 3; ax++) {
          let o = 0;
          for (const [f, ph, amp] of q.waves[ax]) o += Math.sin(t * f * Math.PI * 2 * 0.6 + ph) * amp;
          q.pos.setComponent(ax, q.pos.getComponent(ax) + o);
        }
        q.p.position.copy(q.pos);
        q.t.position.copy(q.pos).add(v3(0, 0.09, 0));
        junction.addScaledVector(q.pos, 1 / 3);
      }
      quarks.forEach((q, i) => tubes[i].set(q.pos, junction).update(t, dt));
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    const toggle = button({
      label: 'Higgs-Feld aus (Gedankenexperiment)',
      toggle: true,
      onClick: (on) => {
        state.higgs = !on;
        state.refresh();
      },
    });
    toggle.set(!state.higgs);
    ui.append(toggle);
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    state.refresh = () => {
      const on = state.higgs;
      display.fill([
        ['Proton', on ? `${de(PROTON, 3)} MeV/c²` : `rund ${de(PROTON - QUARKS, 0)} MeV/c²`],
        ['Massen der Quarks', on ? `${de(QUARKS, 1)} MeV/c²` : '0'],
        ['Anteil', on ? `${de((QUARKS / PROTON) * 100, 1)} %` : '0 %'],
        ['Energie (Rest)', `${de(PROTON - QUARKS, 0)} MeV`],
        ['Elektron', on ? `${byId.electron.mass.text}` : '0 (masselos)'],
        ['Atome', on ? 'ja' : 'keine'],
      ], on ? 'Balken massstäblich.' : 'Ohne Higgs-Feld: Protonen kaum leichter, Elektronen masselos, keine Atome.');
    };
    state.refresh();
    return display;
  },
});

// Etwas weniger Bloom in Nebula, wie bei Kapitel 7: Quarks und Röhren liegen dicht beieinander.
export default withBloom(create, { nebula: { strength: 0.62, radius: 0.7, threshold: 0.14 } });

function gauss() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}
