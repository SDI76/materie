import * as THREE from 'three';
import { defineScene, point, cloud, line, circle, label, buttons, slider, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { particles } from '../../../index.js';
import { v3, withBloom } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { tag as symbolTag } from './lib/tag.js';
import { fluxTube } from './lib/flux.js';

// Das Innere eines Protons (oder Neutrons). Massstab: 1 Szeneneinheit = 1 fm, die Hülle hat den
// Durchmesser 1,7 fm (Ladungsradius 0,84 fm aus FAKTEN.md, gerundet).
// - Drei Valenzquarks bewegen sich unruhig; Flussröhren laufen von jedem zu einem Treffpunkt (Y).
// - Laufend tauschen zwei Quarks ihre Farbladung: Ein Lichtpuls (Gluon) läuft von einem Quark über
//   den Treffpunkt zum anderen, bei seiner Ankunft wechseln beide Farben im selben Bild. Die Farben
//   bilden darum zu jedem Zeitpunkt eine Vertauschung von rot, grün, blau: jede genau einmal.
// - Kurzlebige Quark-Antiquark-Paare und Gluonen blitzen auf; wie viele, hängt von der Auflösung ab.
//   Die Paare sind in der Farbe neutral gezeichnet, damit sie nicht mit den drei Farbladungen der
//   Valenzquarks verwechselt werden (quark wäre im Hologramm orange, nah an rot).

const CAMERA = [0, 0.35, 3.0];
const HULL = 0.85; // fm, halber Durchmesser
const COLORS = ['red', 'green', 'blue'];
const UP = new THREE.Vector3(0, 1, 0);
const NAMES = { red: 'rot', green: 'grün', blue: 'blau' };
const FLAVORS = { proton: ['up', 'up', 'down'], neutron: ['up', 'down', 'down'] };
const byId = Object.fromEntries(particles.map((p) => [p.id, p]));
const THIRDS = { up: 2, down: -1 };
const LEVELS = ['gering', 'mittel', 'fein', 'sehr fein', 'höchste'];
// Sichtbare Paare und Gluonen im Mittel, je Stufe der Auflösung (0 bis 4).
const PAIRS = [0, 3, 7, 13, 22];
const GLUONS = [0, 1, 4, 8, 14];
const POOL_PAIRS = 26;
const POOL_GLUONS = 16;
const PULSE = 0.75; // Sekunden für einen Farbwechsel-Puls

const charge = (n) => (n === 0 ? '0' : `${n > 0 ? '+' : '−'}${Math.abs(n) % 3 === 0 ? Math.abs(n) / 3 : `${Math.abs(n)}/3`}`);

const create = defineScene({
  camera: { position: CAMERA, autoRotate: true },
  state: { kind: 'proton', level: 2, order: [0, 1, 2] },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];

    // Hülle: Dichte fällt nach aussen ab, ohne spitzen Gipfel in der Mitte (würde ausbrennen).
    const n = g({ nebula: 5000, stardust: 9000, hologram: 8000 });
    const pos = new Float32Array(n * 3);
    const d = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const r = HULL * Math.min(1, Math.abs(gauss()) * 0.42 + Math.random() ** 0.9 * 0.35);
      d.randomDirection().multiplyScalar(r);
      pos.set([d.x, d.y, d.z], i * 3);
    }
    const hullGain = g({ nebula: 0.16, stardust: 0.22, hologram: 0.22 });
    const hull = cloud({ look, color: colors.nucleus, positions: pos, reveal: false, gain: hullGain });
    view.add(hull);
    onFrame((t, dt) => hull.update(t, dt));

    // Ring für den Durchmesser, immer zur Kamera
    const ring = new THREE.Group();
    ring.add(line({ look, color: colors.neutral, points: circle(HULL, 'xy', 128), closed: true, gain: g({ nebula: 0.3, stardust: 0.45, hologram: 0.45 }) }));
    const sizeTag = label({ text: '1,7 fm', kind: 'value', gain: 0.85 });
    sizeTag.position.set(HULL * 0.74, HULL * 0.74, 0);
    ring.add(sizeTag);
    view.add(ring);
    // Hologramm: Breitenkreise deuten die Kugel der Ausdehnung an, wie ein Raster.
    if (look.id === 'hologram') {
      for (const y of [-0.6, -0.3, 0, 0.3, 0.6]) {
        const lat = line({ look, color: colors.neutral, points: circle(Math.sqrt(HULL ** 2 - y ** 2), 'xz', 96), closed: true, gain: y === 0 ? 0.3 : 0.16 });
        lat.position.y = y;
        view.add(lat);
      }
    }

    // --- Valenzquarks ---
    // Jedes Quark hat eine Grundlage (120 Grad versetzt) und eine unruhige Bewegung aus drei
    // Schwingungen pro Achse mit zufälligen Frequenzen.
    const quarkSize = g({ nebula: 0.38, stardust: 0.3, hologram: 0.15 });
    const quarkGain = g({ nebula: 1, stardust: 1.6, hologram: 1.15 });
    const quarks = FLAVORS[state.kind].map((flavor, i) => {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
      const base = v3(Math.cos(a) * 0.45, Math.sin(a) * 0.45, (Math.random() - 0.5) * 0.15);
      const waves = [0, 1, 2].map(() => [0, 1, 2].map(() => [0.35 + Math.random() * 0.75, Math.random() * Math.PI * 2, 0.035 + Math.random() * 0.045]));
      const color = COLORS[state.order[i]];
      const p = point({ look, color: colors[color], size: quarkSize, gain: quarkGain });
      p.userData.valence = i;
      const tag = symbolTag({ text: byId[flavor].symbol });
      view.add(p, tag);
      return { flavor, base, waves, p, tag, pos: base.clone() };
    });
    const paint = () => quarks.forEach((q, i) => q.p.material.uniforms.uColor.value.set(colors[COLORS[state.order[i]]]));
    paint();

    // Flussröhren zum Treffpunkt
    const tubeGain = g({ nebula: 0.18, stardust: 0.45, hologram: 0.7 });
    const tubes = quarks.map(() => {
      const t = fluxTube({
        look, color: colors.boson, width: g({ nebula: 1.6, stardust: 1.4, hologram: 1 }), gain: tubeGain,
        field: g({ nebula: 500, stardust: 700, hologram: 900 }), fieldGain: g({ nebula: 0.9, stardust: 0.7, hologram: 0.9 }),
      });
      view.add(t);
      return t;
    });
    const junction = v3(0, 0, 0);

    // Puls für den Farbwechsel
    const pulse = point({ look, color: colors.boson, size: g({ nebula: 0.13, stardust: 0.1, hologram: 0.09 }), gain: 0 });
    view.add(pulse);
    let swap = null; // { from, to, t }
    let wait = 0.8;

    // --- Paare und Gluonen (Vorrat, der wiederverwendet wird) ---
    const pairSize = g({ nebula: 0.09, stardust: 0.09, hologram: 0.042 });
    const pairGain = g({ nebula: 0.9, stardust: 1.1, hologram: 0.9 });
    const pairs = [];
    for (let i = 0; i < POOL_PAIRS; i++) {
      const pair = new THREE.Group();
      const q = point({ look, color: colors.neutral, size: pairSize, gain: 0 });
      const aq = point({ look, color: colors.neutral, size: pairSize * 0.85, gain: 0 });
      pair.add(q, aq);
      pair.visible = false;
      view.add(pair);
      pairs.push({ pair, q, aq, life: 0, age: 0, axis: new THREE.Vector3(), sep: 0 });
    }
    const gluonGain = g({ nebula: 0.32, stardust: 0.7, hologram: 0.7 });
    const gluons = [];
    for (let i = 0; i < POOL_GLUONS; i++) {
      // kleine Schraube: Wellenlinie um eine kurze Achse
      const pts = [];
      const len = 0.16 + Math.random() * 0.08;
      for (let k = 0; k <= 40; k++) {
        const u = k / 40;
        const a = u * Math.PI * 2 * 4;
        pts.push(v3(u * len - len / 2, Math.cos(a) * 0.018, Math.sin(a) * 0.018));
      }
      const l = line({ look, color: colors.boson, points: pts, gain: 0 });
      l.visible = false;
      view.add(l);
      gluons.push({ l, life: 0, age: 0 });
    }

    function spawnAt(target) {
      // Ort in der Hülle, zur Mitte hin dichter
      const r = HULL * 0.85 * Math.random() ** 0.6;
      return target.randomDirection().multiplyScalar(r);
    }
    let pairClock = 0;
    let gluonClock = 0;

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [HULL * 1.15, HULL * 1.15], distance, 0.08);
      // Nebula, kleines Fenster: Der Bloom hat eine feste Breite in Pixeln und verschmiert ein
      // verkleinertes Proton zu einem weissen Fleck. Hülle und Röhren dann dunkler.
      const small = look.id === 'nebula' ? Math.min(1, 0.3 + 0.7 * view.scale.x) : 1;
      hull.setGain(hullGain * small);
      const tg = tubeGain * small;
      ring.quaternion.copy(s.camera.quaternion);

      // Valenzquarks bewegen. Ihre Grundlage dreht mit der Kamera um die Hochachse, damit das
      // Dreieck nie von der Kante gesehen wird und zwei Quarks im Bild zusammenfallen. Einen festen
      // Ort haben sie ohnehin nicht (Modell-Hinweis).
      const yaw = Math.atan2(s.camera.position.x, s.camera.position.z);
      for (const q of quarks) {
        q.pos.copy(q.base).applyAxisAngle(UP, yaw);
        for (let ax = 0; ax < 3; ax++) {
          let o = 0;
          for (const [f, ph, amp] of q.waves[ax]) o += Math.sin(t * f * Math.PI * 2 * 0.6 + ph) * amp;
          q.pos.setComponent(ax, q.pos.getComponent(ax) + o);
        }
        if (q.pos.length() > 0.62) q.pos.setLength(0.62);
        q.p.position.copy(q.pos);
        q.tag.position.copy(q.pos).add(v3(0, 0.1, 0));
      }
      junction.set(0, 0, 0);
      for (const q of quarks) junction.addScaledVector(q.pos, 1 / 3);
      quarks.forEach((q, i) => tubes[i].set(q.pos, junction).update(t, dt));

      // Farbwechsel: Puls von einem Quark über den Treffpunkt zum anderen
      if (!swap) {
        wait -= dt;
        for (const tb of tubes) tb.setGain(tg);
        if (wait <= 0) {
          const from = Math.floor(Math.random() * 3);
          const to = (from + 1 + Math.floor(Math.random() * 2)) % 3;
          swap = { from, to, t: 0 };
        }
      }
      if (swap) {
        swap.t += dt / PULSE;
        const u = Math.min(1, swap.t);
        const a = quarks[swap.from].pos;
        const b = quarks[swap.to].pos;
        if (u < 0.5) pulse.position.lerpVectors(a, junction, u * 2);
        else pulse.position.lerpVectors(junction, b, u * 2 - 1);
        pulse.setGain(Math.sin(Math.PI * u) * 1.1 + 0.15);
        tubes.forEach((tb, i) => tb.setGain(tg * (i === swap.from || i === swap.to ? 1 + 0.7 * Math.sin(Math.PI * u) : 1)));
        if (swap.t >= 1) {
          const o = state.order;
          [o[swap.from], o[swap.to]] = [o[swap.to], o[swap.from]];
          paint();
          state.refresh?.();
          pulse.setGain(0);
          swap = null;
          wait = 0.6 + Math.random() * 1.2;
        }
      }

      // Paare: im Mittel PAIRS[level] gleichzeitig sichtbar
      const life = 0.9;
      pairClock += dt * (PAIRS[state.level] / life);
      while (pairClock >= 1) {
        pairClock -= 1;
        const p = pairs.find((x) => !x.pair.visible);
        if (!p) break;
        spawnAt(p.pair.position);
        p.axis.randomDirection();
        p.sep = 0.035 + Math.random() * 0.03;
        p.life = life * (0.6 + Math.random() * 0.8);
        p.age = 0;
        p.pair.visible = true;
      }
      for (const p of pairs) {
        if (!p.pair.visible) continue;
        p.age += dt;
        const u = p.age / p.life;
        if (u >= 1) {
          p.pair.visible = false;
          continue;
        }
        // Paar entsteht an einem Ort, läuft kurz auseinander und vergeht wieder
        const env = Math.sin(Math.PI * u) ** 1.5 * pairGain;
        const spread = p.sep * Math.sin(Math.PI * u);
        p.q.position.copy(p.axis).multiplyScalar(spread);
        p.aq.position.copy(p.axis).multiplyScalar(-spread);
        p.q.setGain(env);
        p.aq.setGain(env * 0.8);
      }

      // Gluonen
      const glife = 0.7;
      gluonClock += dt * (GLUONS[state.level] / glife);
      while (gluonClock >= 1) {
        gluonClock -= 1;
        const gl = gluons.find((x) => !x.l.visible);
        if (!gl) break;
        spawnAt(gl.l.position);
        gl.l.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.randomDirection());
        gl.life = glife * (0.6 + Math.random() * 0.8);
        gl.age = 0;
        gl.l.visible = true;
      }
      for (const gl of gluons) {
        if (!gl.l.visible) continue;
        gl.age += dt;
        const u = gl.age / gl.life;
        if (u >= 1) {
          gl.l.visible = false;
          continue;
        }
        gl.l.setGain(Math.sin(Math.PI * u) * gluonGain);
      }
    });

    // Farben der Quarks für die Anzeige und zum Prüfen
    state.colorOf = (i) => COLORS[state.order[i]];
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(buttons({
      label: 'Teilchen',
      entries: [['proton', 'Proton'], ['neutron', 'Neutron']],
      value: state.kind,
      onPick: (kind) => {
        state.kind = kind;
        state.refresh();
        rebuild();
      },
    }));
    ui.append(slider({
      label: 'Auflösung', min: 0, max: 4, step: 1, value: state.level,
      format: (v) => LEVELS[v],
      onInput: (v) => {
        state.level = v;
        state.refresh();
      },
    }));
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    state.refresh = () => {
      const flavors = FLAVORS[state.kind];
      const host = byId[state.kind];
      const sum = flavors.reduce((s, f) => s + THIRDS[f], 0);
      const mass = flavors.reduce((s, f) => s + byId[f].mass.ev, 0) / 1e6;
      display.fill([
        ['Teilchen', `${host.name} (${flavors.map((f) => byId[f].symbol).join(' ')})`],
        ['Ladungen', ''],
        ['Summe', charge(sum)],
        ['Durchmesser', 'rund 1,7 fm'],
        ['Valenzquarks', `${de(mass, 1)} MeV/c²`],
        ['Anteil an Masse', `${de((mass / (host.mass.ev / 1e6)) * 100, 1)} %`],
        ['Farbladung', 'rot, grün, blau je einmal'],
      ], 'Momentaufnahme. Farben = Farbladung, keine echte Farbe.');
      // Ladungen in der aktuellen Farbe des Quarks: zugleich die Legende der Farben.
      const dd = display.querySelectorAll('dd')[1];
      dd.innerHTML = flavors.map((f, i) => `<span style="color: var(--${COLORS[state.order[i]]})" title="${NAMES[COLORS[state.order[i]]]}">${charge(THIRDS[f])}</span>`).join(' ');
    };
    state.refresh();
    return display;
  },
});

// Etwas weniger Bloom in Nebula: Die drei Quarks und ihre Röhren liegen dicht beieinander.
export default withBloom(create, { nebula: { strength: 0.62, radius: 0.7, threshold: 0.14 } });

function gauss() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}
