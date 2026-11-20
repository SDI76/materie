import * as THREE from 'three';
import { defineScene, point, line, surface, label, dispose, slider, buttons, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { wavelengthToColor, VISIBLE_MIN } from '../../../../physics/wavelength.js';
import { HC_EV_NM } from '../../../../physics/constants.js';
import { at, v3, withBloom } from '../../../../kit/parts.js';
import { place } from '../../../../kit/fit.js';

// Photoeffekt: Licht fällt als einzelne Lichtpakete auf eine Metallplatte. Ein Paket mit mehr
// Energie als die Austrittsarbeit löst ein Elektron, sonst geschieht nichts (die Platte wird nur
// etwas wärmer). Austrittsarbeit Natrium 2,3 eV, Zink 4,3 eV (Paket 08), hc = 1239,84 eV nm.

const METALS = {
  na: { name: 'Natrium', W: 2.3, el: 'Na' },
  zn: { name: 'Zink', W: 4.3, el: 'other' },
};
const CAMERA = [0, 0.55, 3.1];
const LAMP = v3(-1.05, 0.72, 0);
const PLATE_Y = -0.42;
const PLATE = 1.5; // Kantenlänge der Platte
const PHOTON_SPEED = 1.6; // Einheiten pro Sekunde (stark verlangsamt)
const RATE = 0.4; // Lichtpakete pro Sekunde je Prozent Helligkeit
const LIFE = 1.4; // so lange fliegt ein Elektron im Bild

const energy = (nm) => HC_EV_NM / nm;

export default withBloom(defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { nm: 450, brightness: 50, metal: 'na' },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    onFrame(() => place(view, stage, [1.25, 0.85], distance, 0.1));
    const g = (v) => v[look.id];
    const metal = METALS[state.metal];
    const E = energy(state.nm);
    const free = E > metal.W;
    // Farbe des Lichts: sichtbar wie gesehen, ultraviolett unsichtbar, darum Hilfslinienfarbe.
    const light = state.nm < VISIBLE_MIN ? colors.neutral : wavelengthToColor(state.nm);

    // Metallplatte: ruhige Fläche in der Farbe des Elements.
    const plate = surface({
      look, color: colors.elements[metal.el], size: PLATE, resolution: 40,
      gain: g({ nebula: 0.32, stardust: 0.4, hologram: 0.28 }),
      height: (x, z) => 0.004 * Math.sin(x * 40) * Math.sin(z * 40),
    });
    plate.position.y = PLATE_Y;
    view.add(plate);
    view.add(at(label({ text: metal.name }), PLATE / 2 - 0.15, PLATE_Y - 0.02, PLATE / 2 - 0.1));

    // Lampe und Lichtkegel
    view.add(at(point({ look, color: light, size: g({ nebula: 0.14, stardust: 0.11, hologram: 0.09 }), gain: 0.9 }), LAMP.x, LAMP.y, LAMP.z));
    view.add(at(label({ text: state.nm < VISIBLE_MIN ? 'Lampe, ultraviolett' : 'Lampe' }), LAMP.x, LAMP.y + 0.08, LAMP.z));
    for (const [x, z] of [[-0.45, -0.3], [0.45, 0.3], [0.45, -0.3], [-0.45, 0.3]]) {
      view.add(line({ look, color: light, smooth: false, points: [LAMP.clone(), v3(x, PLATE_Y, z)], gain: g({ nebula: 0.06, stardust: 0.18, hologram: 0.15 }) }));
    }

    const photons = [];
    const electrons = [];
    const sparks = [];
    let due = 0;

    // Lichtpakete als kurze Wellenzüge, damit sie sich von den Elektronen (Punkte) unterscheiden.
    // Rotes Licht hat längere Wellen als blaues. Ein fester Vorrat wird wiederverwendet.
    const wiggle = [];
    const lw = 0.028 * (state.nm / 450);
    for (let i = 0; i <= 48; i++) {
      const u = i / 48 - 0.5;
      const x = u * 0.13;
      wiggle.push(v3(x, 0.03 * Math.cos(Math.PI * u) ** 2 * Math.sin((2 * Math.PI * x) / lw), 0));
    }
    const pool = [];
    const eGain = g({ nebula: 1, stardust: 1.4, hologram: 1 }); // Elektronen in Sternenstaub heller
    for (let i = 0; i < 40; i++) {
      // Sternenstaub: Die Perlenkette ist sonst zu fein, um Farbe und Form zu erkennen.
      const w = line({ look, color: light, points: wiggle, width: g({ nebula: 0.6, stardust: 1.2, hologram: 0.6 }), gain: g({ nebula: 0.55, stardust: 1.3, hologram: 1 }) });
      w.scale.setScalar(g({ nebula: 1, stardust: 1.6, hologram: 1 }));
      w.visible = false;
      view.add(w);
      pool.push(w);
    }
    const X_AXIS = v3(1, 0, 0);

    function emit() {
      const w = pool.pop();
      if (!w) return;
      const target = v3((Math.random() - 0.5) * 0.9, PLATE_Y, (Math.random() - 0.5) * 0.6);
      const dir = target.clone().sub(LAMP);
      const unit = dir.clone().normalize();
      w.quaternion.setFromUnitVectors(X_AXIS, unit);
      w.rotateX(Math.random() * Math.PI);
      w.position.copy(LAMP);
      w.visible = true;
      photons.push({ p: w, target, dir: unit, length: dir.length(), s: 0 });
    }

    function arrive(at0) {
      if (free) {
        const e = point({ look, color: colors.neg, size: g({ nebula: 0.075, stardust: 0.1, hologram: 0.036 }), gain: eGain });
        e.position.copy(at0);
        view.add(e);
        // Richtung: nach oben, zufällig gestreut. Tempo wächst mit der Wurzel der Bewegungsenergie.
        const a = Math.random() * Math.PI * 2;
        const tilt = Math.random() * 0.9;
        const v = v3(Math.sin(tilt) * Math.cos(a), Math.cos(tilt), Math.sin(tilt) * Math.sin(a));
        electrons.push({ e, v: v.multiplyScalar(0.7 * Math.sqrt(E - metal.W) + 0.05), age: 0 });
      } else {
        // Zu wenig Energie: das Paket wird geschluckt, die Platte wird nur ein wenig wärmer.
        const s = point({ look, color: light, size: g({ nebula: 0.05, stardust: 0.04, hologram: 0.035 }), gain: 0.5 });
        s.position.copy(at0);
        view.add(s);
        sparks.push({ s, age: 0 });
      }
    }

    onFrame((_, dt) => {
      dt = Math.min(dt, 0.1);
      due += dt * RATE * state.brightness;
      while (due >= 1) {
        emit();
        due -= 1;
      }
      for (let i = photons.length - 1; i >= 0; i--) {
        const f = photons[i];
        f.s += PHOTON_SPEED * dt;
        if (f.s >= f.length) {
          f.p.visible = false;
          pool.push(f.p);
          photons.splice(i, 1);
          arrive(f.target);
          continue;
        }
        f.p.position.copy(LAMP).addScaledVector(f.dir, f.s);
      }
      for (let i = electrons.length - 1; i >= 0; i--) {
        const el = electrons[i];
        el.age += dt;
        el.e.position.addScaledVector(el.v, dt);
        el.e.setGain(eGain * Math.max(0, 1 - Math.max(0, el.age - LIFE * 0.6) / (LIFE * 0.4)));
        if (el.age > LIFE) {
          dispose(el.e);
          electrons.splice(i, 1);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.age += dt;
        sp.s.setGain(0.5 * Math.max(0, 1 - sp.age / 0.35));
        if (sp.age > 0.35) {
          dispose(sp.s);
          sparks.splice(i, 1);
        }
      }
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    const change = (key) => (v) => {
      state[key] = v;
      state.refresh();
      rebuild();
    };
    ui.append(
      slider({ label: 'Farbe (Wellenlänge)', min: 250, max: 700, step: 1, value: state.nm, unit: 'nm', format: (v) => de(v, 0), onInput: change('nm') }),
      slider({
        label: 'Helligkeit', min: 10, max: 100, step: 10, value: state.brightness, unit: '%',
        onInput: (b) => {
          state.brightness = b;
          state.refresh();
        },
      }),
      buttons({ label: 'Metall', entries: [['na', 'Natrium'], ['zn', 'Zink']], value: state.metal, onPick: change('metal') }),
    );
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Lichtpaket', ''],
      ['Austrittsarbeit', ''],
      ['Energie der Elektronen', ''],
      ['Lichtpakete pro s', ''],
      ['Elektronen pro s', ''],
      ['Grenzwellenlänge', '', 'physik'],
    ], 'Stark verlangsamt. Hier löst jedes passende Lichtpaket ein Elektron, in Wirklichkeit nur ein kleiner Teil.');
    display.classList.add('k4-hud');
    state.refresh = () => {
      const metal = METALS[state.metal];
      const E = energy(state.nm);
      const band = state.nm < VISIBLE_MIN ? ', ultraviolett' : '';
      display.set('Lichtpaket', `${de(E, 3)} eV (${de(state.nm, 0)} nm${band})`);
      display.set('Austrittsarbeit', `${de(metal.W, 1)} eV, ${metal.name}`);
      display.set('Energie der Elektronen', E > metal.W ? (E - metal.W < 0.01 ? 'bis unter 0,01 eV' : `bis ${de(E - metal.W, 2)} eV`) : 'keine: zu wenig Energie');
      display.set('Lichtpakete pro s', de(RATE * state.brightness, 0));
      display.set('Elektronen pro s', de(E > metal.W ? RATE * state.brightness : 0, 0));
      display.set('Grenzwellenlänge', `${de(HC_EV_NM / metal.W, 0)} nm`);
    };
    state.refresh();
    return display;
  },
}), {
  nebula: { strength: 0.6, radius: 0.6, threshold: 0.12 },
});
