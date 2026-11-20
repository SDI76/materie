import * as THREE from 'three';
import { defineScene, dispose, point, line, button, hud, label } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { particles } from '../../../index.js';
import { v3 } from '../../../../kit/parts.js';
import { place } from '../../../../kit/fit.js';
import { field } from './lib/field.js';
import { pickDecay } from './lib/physics.js';

// Ein Higgs-Boson als Anregung des Higgs-Felds. Zwei Protonen laufen mit kurzer Spur auf der
// Strahlachse aufeinander zu und stossen in der Mitte zusammen: ein kurzer Lichtblitz, und eine
// Ringwelle läuft durchs Feld bis zum Rand. In der Mitte hebt sich das Feld zu einem Buckel, ein
// Lichtpunkt in der Farbe des Higgs-Bosons erscheint und zerfällt nach rund einer Sekunde (Zeitlupe)
// in zwei Teilchen, die in entgegengesetzte Richtungen davonfliegen und je eine Spur hinter sich
// herziehen. Nach einer kurzen Pause folgt das nächste Ereignis von selbst. Die Zerfallsart wird nach den Anteilen
// aus FAKTEN.md gewürfelt (pickDecay); das Bild passt dazu: zwei Lichtpakete nur bei zwei Photonen,
// Bündel (Jets) bei Bottom-Quarks und Gluonen, sonst Punkte mit Symbol in der Farbe der Klasse.
// «übrige Zerfälle» (rund 4 %, in FAKTEN.md nicht einzeln aufgeführt) zeigen nur einen
// schwachen Lichtblitz ohne bestimmte Teilchen.

const CAMERA = [0, 1.5, 3.0];
const SIZE = 3;
const BEAM = 1.25; // Länge der Strahlachse zu jeder Seite
const T_IN = 0.9; // Sekunden, bis die Protonen sich treffen
const T_LIFE = 1.0; // Sekunden bis zum Zerfall (Zeitlupe)
const T_OUT = 2.0; // Sekunden, die die Zerfallsprodukte fliegen
const REACH = 1.15; // so weit fliegen sie
const T_PAUSE = 1.2; // Sekunden Pause bis zum nächsten Ereignis
const TRAIL = 0.4; // Länge der Spur hinter einem Proton
const RING_SPEED = 1.0; // Szeneneinheiten pro Sekunde; die Ringwelle erreicht den Rand nach 1,5 s
const byId = Object.fromEntries(particles.map((p) => [p.id, p]));

export default defineScene({
  camera: { position: CAMERA, autoRotate: true },
  state: { count: 0, photons: 0, last: null },

  build({ look, colors, group, state, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];

    // Higgs-Feld: Buckel in der Mitte, solange das Teilchen lebt, und die Ringwelle des Stosses
    let bump = 0;
    let time = 0;
    let ring = -1; // Radius der Ringwelle, -1: keine
    const HALF = SIZE / 2;
    const surf = field({
      look, color: colors.higgs, size: SIZE, resolution: 96, range: 0.16,
      height: (x, z) => {
        const r2 = x * x + z * z;
        let y = 0;
        if (bump > 0.01 && r2 < 0.9) {
          y += bump * 0.2 * Math.exp(-r2 / (2 * 0.24 * 0.24)) * Math.cos(Math.sqrt(r2) * 13 - time * 9);
        }
        if (ring >= 0) {
          const d = Math.sqrt(r2) - ring;
          if (Math.abs(d) < 0.3) y += 0.07 * (1 - ring / HALF) * Math.exp(-(d * d) / (2 * 0.07 * 0.07));
        }
        return y;
      },
      gain: g({ nebula: 0.22, stardust: 0.85, hologram: 0.45 }),
    });
    let flat = true; // Fläche ist ruhig und braucht kein update
    surf.position.y = -0.06;
    view.add(surf);
    const fieldTag = label({ text: 'Higgs-Feld', kind: 'name', gain: 0.75 });
    fieldTag.position.set(0, -0.04, SIZE * 0.36);
    view.add(fieldTag);

    // Strahlachse und die beiden Protonen
    view.add(line({ look, color: colors.neutral, points: [v3(-BEAM, 0, 0), v3(BEAM, 0, 0)], smooth: false, gain: g({ nebula: 0.15, stardust: 0.35, hologram: 0.3 }) }));
    const pSize = g({ nebula: 0.12, stardust: 0.1, hologram: 0.075 });
    const protons = [-1, 1].map(() => {
      const p = point({ look, color: colors.nucleus, size: pSize, gain: 0 });
      view.add(p);
      return p;
    });
    // Spur hinter jedem Proton: vier Stücke, die nach hinten schwächer werden. Die linke Spur zeigt
    // nach -x, die rechte ist gespiegelt.
    const trailGain = [1, 0.55, 0.28, 0.1].map((k) => k * g({ nebula: 0.8, stardust: 1, hologram: 0.9 }));
    const trails = [1, -1].map((s) => {
      const t = new THREE.Group();
      trailGain.forEach((k, i) => {
        const piece = line({ look, color: colors.nucleus, points: [v3(-i * TRAIL / 4, 0, 0), v3(-(i + 1) * TRAIL / 4, 0, 0)], smooth: false, gain: 0 });
        piece.userData.base = k;
        t.add(piece);
      });
      t.scale.x = s;
      view.add(t);
      return t;
    });
    const setTrail = (t, fade) => { for (const piece of t.children) piece.setGain(piece.userData.base * fade); };
    // Lichtblitz beim Zusammenstoss
    const flash = point({ look, color: colors.nucleus, size: g({ nebula: 0.5, stardust: 0.45, hologram: 0.35 }), gain: 0 });
    view.add(flash);
    let flashClock = -1;
    const higgs = point({ look, color: colors.higgs, size: g({ nebula: 0.2, stardust: 0.17, hologram: 0.12 }), gain: 0 });
    view.add(higgs);
    const higgsTag = label({ text: 'H', kind: 'name', gain: 0 });
    higgsTag.position.set(0, 0.1, 0);
    view.add(higgsTag);

    // Zerfallsprodukte eines Ereignisses: wird pro Zerfall neu gebaut und danach freigegeben
    let products = null;
    function buildProducts(decay) {
      const holder = new THREE.Group();
      const a = Math.random() * Math.PI * 2;
      const dir = v3(Math.cos(a), 0, Math.sin(a));
      const color = colors[decay.color];
      const parts = [1, -1].map((s, i) => {
        const d = dir.clone().multiplyScalar(s);
        const item = new THREE.Group();
        if (decay.light) {
          // Lichtpaket: kurze Welle entlang der Flugrichtung
          const pts = [];
          for (let k = 0; k <= 50; k++) {
            const u = k / 50;
            pts.push(v3(-u * 0.32, 0.045 * Math.sin(u * Math.PI * 9) * Math.sin(u * Math.PI), 0));
          }
          const wave = line({ look, color, points: pts, width: 1.2, gain: g({ nebula: 1, stardust: 1.2, hologram: 1.1 }) });
          wave.quaternion.setFromUnitVectors(v3(1, 0, 0), d);
          item.add(wave);
        } else if (decay.id !== 'other') {
          item.add(point({ look, color, size: g({ nebula: 0.13, stardust: 0.11, hologram: 0.08 }), gain: g({ nebula: 1.1, stardust: 1.4, hologram: 1.1 }) }));
        }
        // Bündel: kleine Punkte in einem engen Kegel hinter dem führenden Teilchen
        const spray = [];
        if (decay.jet) {
          for (let k = 0; k < 9; k++) {
            const q = point({ look, color, size: g({ nebula: 0.05, stardust: 0.05, hologram: 0.035 }), gain: g({ nebula: 0.7, stardust: 1, hologram: 0.8 }) });
            const spread = v3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.25, (Math.random() - 0.5) * 0.4);
            q.userData.dir = d.clone().add(spread).normalize();
            q.userData.speed = 0.75 + Math.random() * 0.25;
            holder.add(q);
            spray.push(q);
          }
        }
        const name = decay.tags[i] ? label({ text: decay.tags[i], kind: 'name' }) : null;
        if (name) holder.add(name);
        holder.add(item);
        // Spur von der Mitte bis zum Teilchen; setProgress zeichnet nur das Stück bis zu ihm
        let track = null;
        if (decay.id !== 'other') {
          track = line({ look, color, points: [v3(0, 0, 0), d.clone().multiplyScalar(REACH)], smooth: false, gain: g({ nebula: 0.55, stardust: 0.8, hologram: 0.7 }) });
          track.setProgress(0);
          holder.add(track);
        }
        // Helligkeit am Anfang merken, zum Ausblenden am Ende des Flugs
        const glows = [...item.children, ...spray, ...(track ? [track] : [])].map((o) => ({ o, base: gainOf(o) }));
        return { d, item, spray, label: name, glows, track };
      });
      // übrige Zerfälle: schwacher Blitz, keine bestimmten Teilchen
      let flash = null;
      if (decay.id === 'other') {
        flash = point({ look, color: colors.neutral, size: 0.3, gain: 0 });
        holder.add(flash);
      }
      view.add(holder);
      return { holder, parts, flash };
    }

    // Ablauf: Anflug, Leben, Zerfall
    let phase = 'idle';
    let clock = 0;
    let decay = null;
    state.start = () => {
      if (products) dispose(products.holder);
      products = null;
      higgs.setGain(0);
      higgsTag.setGain(0);
      decay = pickDecay();
      phase = 'in';
      clock = 0;
    };
    if (state.auto !== false) {
      state.auto = false;
      state.start();
    }

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      time = t;
      place(view, s, [1.45, 0.9], distance, 0.1);
      clock += dt;

      // Blitz und Ringwelle laufen unabhängig vom Ablauf aus
      if (flashClock >= 0) {
        flashClock += dt;
        flash.setGain(g({ nebula: 0.9, stardust: 1.3, hologram: 1.1 }) * Math.exp(-flashClock / 0.12));
        if (flashClock > 0.8) {
          flash.setGain(0);
          flashClock = -1;
        }
      }
      if (ring >= 0) {
        ring += RING_SPEED * dt;
        if (ring > HALF) ring = -1;
      }
      if (bump > 0.01 || ring >= 0) {
        surf.update(t);
        flat = false;
      } else if (!flat) {
        surf.update(t);
        flat = true;
      }

      if (phase === 'in') {
        const u = Math.min(1, clock / T_IN);
        protons[0].position.set(-BEAM * (1 - u), 0, 0);
        protons[1].position.set(BEAM * (1 - u), 0, 0);
        const fade = Math.min(1, clock / 0.2);
        for (const p of protons) p.setGain(g({ nebula: 0.9, stardust: 1.2, hologram: 1 }) * fade);
        trails.forEach((tr, i) => {
          tr.position.copy(protons[i].position);
          tr.scale.x = (i ? -1 : 1) * Math.max(0.01, Math.min(1, (u * BEAM) / TRAIL));
          setTrail(tr, fade);
        });
        if (u >= 1) {
          phase = 'life';
          clock = 0;
          for (const p of protons) p.setGain(0);
          flashClock = 0;
          ring = 0;
        }
      } else if (phase === 'life') {
        // Die Spuren der Protonen verblassen
        for (const tr of trails) setTrail(tr, Math.max(0, 1 - clock / 0.35));
        const u = Math.min(1, clock / T_LIFE);
        const on = Math.min(1, clock / 0.15);
        higgs.setGain(g({ nebula: 1.1, stardust: 1.5, hologram: 1.2 }) * on * (1 + 0.15 * Math.sin(t * 9)));
        higgsTag.setGain(0.9 * on);
        bump = on * (1 - 0.3 * u);
        if (u >= 1) {
          phase = 'out';
          clock = 0;
          higgs.setGain(0);
          higgsTag.setGain(0);
          products = buildProducts(decay);
          state.record(decay);
        }
      } else if (phase === 'out') {
        bump = Math.max(0, bump - dt * 3);
        const u = Math.min(1, clock / T_OUT);
        const r = REACH * (1 - (1 - u) ** 1.6);
        const fade = u < 0.75 ? 1 : 1 - (u - 0.75) / 0.25;
        for (const p of products.parts) {
          p.item.position.copy(p.d).multiplyScalar(r);
          for (const { o, base } of p.glows) o.setGain(base * fade);
          if (p.label) {
            p.label.position.copy(p.d).multiplyScalar(r + 0.02).add(v3(0, 0.1, 0));
            p.label.setGain(fade);
          }
          for (const q of p.spray) q.position.copy(q.userData.dir).multiplyScalar(r * q.userData.speed);
          p.track?.setProgress(r / REACH);
        }
        if (products.flash) products.flash.setGain(g({ nebula: 0.5, stardust: 0.8, hologram: 0.7 }) * Math.max(0, 1 - u * 2.5));
        if (u >= 1) {
          phase = 'idle';
          clock = 0;
          dispose(products.holder);
          products = null;
        }
      } else if (phase === 'idle' && clock >= T_PAUSE) {
        state.start();
      }
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(button({ label: 'Noch eines', onClick: () => state.start?.() }));
    return ui;
  },

  hud({ state }) {
    const H = byId.higgs;
    const display = hud([
      ['Zerfall', 'kommt gleich …'],
      ['Anteil', ''],
      ['Higgs-Bosonen', '0'],
      ['davon zwei Photonen', '0'],
      ['Masse', H.mass.text, 'physik'],
      ['Lebensdauer', 'rund 1,6 · 10⁻²² s', 'physik'],
    ], 'Zeitlupe: Im Bild lebt es rund 1 s.');
    display.classList.add('k4-hud');
    state.record = (d) => {
      state.count++;
      if (d.id === 'yy') state.photons++;
      state.last = d.id;
      display.set('Zerfall', d.id === 'other' ? 'anderer, hier nicht aufgeführt' : `in ${d.name}`);
      const digits = d.share >= 0.06 ? 0 : d.share >= 0.01 ? 1 : 2;
      display.set('Anteil', d.id === 'other' ? 'rund 4 % (zusammen)' : `${de(d.share * 100, digits)} %`);
      display.set('Higgs-Bosonen', String(state.count));
      display.set('davon zwei Photonen', String(state.photons));
    };
    return display;
  },
});

// Helligkeit (uGain), mit der ein Baustein gebaut wurde.
function gainOf(object) {
  let value = 1;
  object.traverse((o) => {
    if (o.material?.uniforms?.uGain) value = o.material.uniforms.uGain.value;
  });
  return value;
}
