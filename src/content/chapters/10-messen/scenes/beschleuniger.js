import * as THREE from 'three';
import { defineScene, point, line, circle, label, dispose, slider, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { v3 } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';

// Ein Speicherring wie der LHC, nicht massstäblich: zwei Strahlrohre, in denen Protonenpakete
// gegenläufig kreisen. Markiert sind Magnete (lenken) und Beschleunigungsstrecken (schieben an).
// Geschwindigkeit v/c = √(1 − (mc²/E)²) mit mc² = 0,938 GeV (Paket 13). Die Pakete laufen im Bild
// mit einer Winkelgeschwindigkeit proportional zu v/c: Zwischen 450 GeV und 6,8 TeV ändert sie
// sich um zwei Millionstel, also sichtbar gar nicht. «Kollidieren» führt die beiden Strahlen am
// Kollisionspunkt zusammen, bis sich dort das nächste Paar trifft.
// Werte aus FAKTEN.md und Paket: 27 km, 13,6 TeV, 8,3 Tesla, 11'245 Umläufe pro Sekunde bei 6,8 TeV.

const MC2 = 0.938; // GeV
const R = 1;
const GAP = 0.045; // halber Abstand der beiden Strahlrohre im Bild
const N = 6; // Pakete pro Strahl (gerade Zahl, damit sich je zwei am Kollisionspunkt treffen)
const OMEGA = 0.55; // Winkelgeschwindigkeit im Bild bei v = c, rad/s
const IP = Math.PI / 2; // Lage des Kollisionspunkts (vorn, zum Betrachter)
const MAGNETS = 8;
const CAVITIES = [Math.PI * 0.25, Math.PI * 1.25]; // zwei Beschleunigungsstrecken
const CAMERA = [0, 1.7, 2.1];
const TURNS_68 = 11245; // Umläufe pro Sekunde bei 6,8 TeV

// 1 − v/c ohne Auslöschung: 1 − √(1 − x) = x / (1 + √(1 − x)) mit x = (mc²/E)².
const lag = (E) => {
  const x = (MC2 / E) ** 2;
  return x / (1 + Math.sqrt(1 - x));
};
const energyText = (gev) => (gev >= 1000 ? `${de(gev / 1000, gev % 100 === 0 ? 1 : 2)} TeV` : `${de(gev, 0)} GeV`);
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
function sci(x) {
  const e = Math.floor(Math.log10(x));
  return `${de(x / 10 ** e, 1)} · 10${String(e).replace(/./g, (c) => SUP[c])}`;
}

// Lage auf dem Ring: Winkel a (von oben gesehen), Radius r. Winkel wächst gegen den Uhrzeigersinn.
const onRing = (a, r) => v3(Math.cos(a) * r, 0, Math.sin(a) * r);

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { E: 6800, collisions: 0, armed: false },

  build({ look, colors, group, state, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];

    // Strahlrohre
    for (const s of [-1, 1]) view.add(line({ look, color: colors.neutral, points: circle(R + s * GAP, 'xz', 160), closed: true, gain: g({ nebula: 0.18, stardust: 0.35, hologram: 0.3 }) }));

    // Magnete: kurze dicke Bögen über beiden Rohren
    const arc = (a0, a1, r) => {
      const pts = [];
      for (let i = 0; i <= 12; i++) pts.push(onRing(a0 + ((a1 - a0) * i) / 12, r));
      return pts;
    };
    for (let i = 0; i < MAGNETS; i++) {
      const a = (i / MAGNETS) * Math.PI * 2 + Math.PI / MAGNETS;
      if (CAVITIES.some((c) => Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c))) < 0.3)) continue;
      for (const s of [-1, 1]) view.add(line({ look, color: colors.neutral, points: arc(a - 0.17, a + 0.17, R + s * GAP * 2.2), smooth: false, width: 3, gain: g({ nebula: 0.5, stardust: 0.8, hologram: 0.8 }) }));
    }
    const magnetTag = label({ look, text: 'Magnet: lenkt' });
    magnetTag.position.copy(onRing(Math.PI / MAGNETS + ((2 * Math.PI) / MAGNETS) * 7, R + 0.22));
    view.add(magnetTag);

    // Beschleunigungsstrecken: Ringe um die Rohre, die beim Durchgang eines Pakets aufleuchten
    const cavities = CAVITIES.map((a) => {
      const o = new THREE.Group();
      for (let k = -2; k <= 2; k++) {
        const ring = line({ look, color: colors.accent, points: circle(GAP * 2.4, 'xy', 32), closed: true, gain: 0.6 });
        ring.position.copy(onRing(a + k * 0.035, R));
        ring.rotation.y = -a;
        o.add(ring);
      }
      view.add(o);
      return { a, o, glow: 0 };
    });
    const cavityTag = label({ look, text: 'Beschleunigungsstrecke: schiebt an' });
    cavityTag.position.copy(onRing(CAVITIES[1], R + 0.25));
    view.add(cavityTag);
    const ipTag = label({ look, text: 'Kollisionspunkt' });
    ipTag.position.copy(onRing(IP, R + 0.2)).add(v3(0, 0.05, 0));
    view.add(ipTag);

    // Pakete: Lichtpunkt mit kurzem Schweif, je Strahl N Stück
    const tail = (dir, r) => {
      const pts = [];
      for (let i = 0; i <= 10; i++) pts.push(onRing(-dir * i * 0.018, r));
      return pts;
    };
    const bunchSize = g({ nebula: 0.075, stardust: 0.07, hologram: 0.05 });
    const beams = [1, -1].map((dir) => Array.from({ length: N }, (_, k) => {
      const o = new THREE.Group();
      const p = point({ look, color: colors.pos, size: bunchSize, gain: g({ nebula: 0.9, stardust: 1.2, hologram: 1 }) });
      p.position.set(R, 0, 0);
      const t = line({ look, color: colors.pos, points: tail(dir, R), gain: g({ nebula: 0.4, stardust: 0.6, hologram: 0.6 }) });
      o.add(p, t);
      view.add(o);
      return { o, p, t, k, dir };
    }));

    // Kollision: Funke und Splitter am Kollisionspunkt
    const flash = point({ look, color: colors.boson, size: 0.25, gain: 0 });
    flash.position.copy(onRing(IP, R));
    view.add(flash);
    let spray = null;
    function burst() {
      if (spray) dispose(spray.o);
      const o = new THREE.Group();
      o.position.copy(onRing(IP, R));
      const parts = [];
      const palette = [colors.quark, colors.lepton, colors.boson];
      for (let i = 0; i < 26; i++) {
        const q = point({ look, color: palette[i % 3], size: 0.03, gain: 0.9 });
        q.userData.v = new THREE.Vector3().randomDirection().multiplyScalar(0.35 + Math.random() * 0.4);
        o.add(q);
        parts.push(q);
      }
      view.add(o);
      spray = { o, parts, age: 0 };
    }

    let time = 0;
    let sep = 1; // 1 = Strahlen getrennt, 0 = zusammengeführt
    let meet = null; // Zeitpunkt des nächsten Treffens, wenn «Kollidieren» gedrückt ist
    state.collide = () => {
      if (meet !== null) return;
      // Die Pakete treffen sich am Kollisionspunkt, wenn ω t = 2π k / N (siehe unten).
      const w = OMEGA * (1 - lag(state.E));
      const step = (2 * Math.PI) / N / w;
      let t = Math.ceil(time / step) * step;
      if (t - time < 0.7) t += step;
      meet = t;
    };

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [R * 1.3, R * 0.95], distance, 0.12);
      time += dt;
      const w = OMEGA * (1 - lag(state.E));
      // Strahl 1 gegen den Uhrzeigersinn, Strahl 2 im Uhrzeigersinn; beide stehen bei ω t = 2πk/N
      // auf dem Kollisionspunkt (Abstand der Pakete 2π/N, beide starten dort).
      if (meet !== null) {
        const before = meet - time;
        sep = Math.max(0, Math.min(1, before / 0.6));
        if (before <= 0) {
          meet = null;
          state.collisions++;
          state.refresh?.();
          burst();
        }
      } else sep = Math.min(1, sep + dt / 0.6);
      for (const beam of beams) {
        for (const b of beam) {
          const a = IP + b.dir * w * time + (2 * Math.PI * b.k) / N;
          // Nahe am Kollisionspunkt rücken die Rohre zusammen, wenn sep < 1
          const d = Math.atan2(Math.sin(a - IP), Math.cos(a - IP));
          const merge = 1 - (1 - sep) * Math.exp(-(d * d) / 0.08);
          const r = R + (b.dir > 0 ? -GAP : GAP) * merge;
          b.p.position.copy(onRing(a, r));
          b.t.position.set(0, 0, 0);
          b.t.rotation.y = -a;
          b.t.scale.setScalar(r / R);
          for (const c of cavities) {
            const dc = Math.atan2(Math.sin(a - c.a), Math.cos(a - c.a));
            if (Math.abs(dc) < 0.08) c.glow = 1;
          }
        }
      }
      for (const c of cavities) {
        c.glow = Math.max(0, c.glow - dt * 2.5);
        c.o.children.forEach((ring) => ring.setGain(g({ nebula: 0.25, stardust: 0.45, hologram: 0.45 }) + g({ nebula: 0.45, stardust: 0.7, hologram: 0.7 }) * c.glow));
      }
      if (spray) {
        spray.age += dt;
        const k = Math.max(0, 1 - spray.age / 1.4);
        flash.setGain(g({ nebula: 0.9, stardust: 1.3, hologram: 1.1 }) * Math.max(0, 1 - spray.age * 3));
        for (const q of spray.parts) {
          q.position.copy(q.userData.v).multiplyScalar(spray.age);
          q.setGain(0.9 * k);
        }
        if (spray.age > 1.4) {
          dispose(spray.o);
          spray = null;
        }
      }
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    ui.append(
      slider({
        label: 'Energie pro Proton',
        min: 450, max: 6800, step: 50, value: state.E,
        format: energyText,
        onInput: (v) => {
          state.E = v;
          state.refresh();
        },
      }),
      button({ label: 'Kollidieren', onClick: () => state.collide?.() }),
    );
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Energie', ''],
      ['Geschwindigkeit', ''],
      ['fehlt zu c', ''],
      ['Kollisionsenergie', ''],
      ['Umläufe pro Sekunde', ''],
      ['γ = E/mc²', '', 'physik'],
      ['Kollisionen', '0'],
    ], 'Punkte: Protonenpakete. Ring nicht massstäblich (27 km), wenige Pakete, stark verlangsamt.');
    display.classList.add('k4-hud');
    state.refresh = () => {
      const E = state.E;
      const d = lag(E);
      display.set('Energie', energyText(E));
      display.set('Geschwindigkeit', `${de(1 - d, 8)} c`);
      display.set('fehlt zu c', `${sci(d * 100)} %`);
      display.set('Kollisionsenergie', energyText(2 * E));
      display.set('Umläufe pro Sekunde', de((TURNS_68 * (1 - d)) / (1 - lag(6800)), 0));
      display.set('γ = E/mc²', de(E / MC2, 0));
      display.set('Kollisionen', String(state.collisions));
    };
    state.refresh();
    return display;
  },
});
