import * as THREE from 'three';
import { defineScene, cloud, line, label, dispose, button, hud } from '../../../../kit/index.js';
import { h } from '../../../../ui.js';
import { v3, boxEdges } from '../../../../kit/parts.js';
import { place } from '../../../../kit/fit.js';
import { hits } from '../../05-quantenmechanik/scenes/lib/hits.js';
import { KINDS, pickKind, makeTrack } from './lib/tracks.js';

// Nebelkammer von schräg oben. In zufälligen Abständen erscheint eine Spur: Die Linie wächst
// (line mit setProgress), daneben bilden sich Tröpfchen (hits aus Kapitel 5; cloud zeigt im
// Hologramm nur Punkte nahe seiner waagrechten Schichten und passt darum für eine flache Spur
// nicht). Nach einigen Sekunden verblasst sie. Formen und Krümmung aus lib/tracks.js.
// Farben: Alphateilchen nucleus (Heliumkern), Elektron neg, Positron pos, Myon lepton. Echte Spuren
// sind weiss; das steht im Modell-Hinweis.

const HX = 1.2;
const HZ = 0.75;
const HY = 0.1;
const CAMERA = [0, 1.75, 1.95];
const GROW = { alpha: 0.35, electron: 0.9, positron: 0.9, muon: 0.45 }; // Sekunden zum Zeichnen
const STAY = 3.2;
const FADE = 1.6;
const MEAN_GAP = 1.0; // mittlere Zeit zwischen zwei Spuren, s
const COLOR = { alpha: 'nucleus', electron: 'neg', positron: 'pos', muon: 'lepton' };

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { field: false, counts: { alpha: 0, electron: 0, positron: 0, muon: 0 }, picked: null },

  build({ look, colors, group, state, onFrame, onPointer }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];

    // Kasten und Nebel
    for (const e of boxEdges(HX, HY, HZ)) view.add(line({ look, color: colors.neutral, points: e.points, closed: e.closed, smooth: false, gain: g({ nebula: 0.25, stardust: 0.45, hologram: 0.4 }) }));
    const n = g({ nebula: 1400, stardust: 4000, hologram: 3000 });
    const fog = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) fog.set([(Math.random() * 2 - 1) * HX, (Math.random() * 2 - 1) * HY * 0.8, (Math.random() * 2 - 1) * HZ], i * 3);
    const mist = cloud({ look, color: colors.neutral, positions: fog, reveal: false, gain: g({ nebula: 0.12, stardust: 0.25, hologram: 0.22 }) });
    view.add(mist);
    const fieldTag = label({ look, text: 'Magnetfeld an, nach oben' });
    fieldTag.position.set(HX * 0.7, HY + 0.05, -HZ);
    view.add(fieldTag);

    const lineGain = { alpha: g({ nebula: 0.3, stardust: 0.6, hologram: 0.45 }), other: g({ nebula: 0.5, stardust: 0.6, hologram: 0.6 }) };
    const tracks = [];
    function spawn() {
      const kind = pickKind();
      const t = makeTrack(kind, state.field, HX, HZ);
      const c = colors[COLOR[kind]];
      const pts = t.path.map(([x, z]) => v3(x, 0, z));
      const base = kind === 'alpha' ? lineGain.alpha : lineGain.other;
      const core = line({ look, color: c, points: pts.length > 1 ? pts : [pts[0], pts[0].clone().add(v3(0.001, 0, 0))], smooth: false, width: kind === 'alpha' ? 2.6 : 0.8, gain: base });
      core.setProgress(0);
      const drops = hits({ look, color: c, max: t.drops.length, size: kind === 'alpha' ? 0.012 : 0.008 });
      // Die Tröpfchen behalten ihre Grösse in Pixeln, wenn die Kammer auf schmalen Fenstern kleiner
      // wird; dann liegen sie dichter und werden darum dunkler gezeichnet (in onFrame).
      const bright = kind === 'alpha' ? g({ nebula: 0.22, stardust: 0.6, hologram: 0.4 }) : g({ nebula: 0.8, stardust: 1, hologram: 1 });
      drops.setBrightness(bright * Math.min(1, view.scale.x));
      // Eine Alpha-Spur setzt viele Tröpfchen kurz nacheinander. Im Hologramm überlagern sich ihre
      // Ringe sonst zu einem weissen Fleck.
      if (kind === 'alpha' && look.id === 'hologram') drops.setFlash(0.25);
      view.add(core, drops);
      state.counts[kind]++;
      state.refresh?.();
      tracks.push({ kind, t, core, drops, base, bright, age: 0, added: 0 });
    }
    let next = 0.3;

    // Klick: nächste Spur in der Ebene der Kammer
    onPointer((raycaster) => {
      const hit = new THREE.Vector3();
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      // Die Kammer ist mit fit verschoben und skaliert: in ihre Koordinaten umrechnen.
      plane.applyMatrix4(view.matrixWorld);
      if (!raycaster.ray.intersectPlane(plane, hit)) return;
      view.worldToLocal(hit);
      let best = null;
      let bestD = 0.07;
      for (const tr of tracks) {
        for (const [x, z] of tr.t.path) {
          const d = Math.hypot(hit.x - x, hit.z - z);
          if (d < bestD) {
            bestD = d;
            best = tr;
          }
        }
      }
      if (!best) return;
      for (const tr of tracks) tr.picked = tr === best;
      best.age = Math.min(best.age, GROW[best.kind]);
      state.picked = best.kind;
      state.refresh?.();
    });

    onFrame((time, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [HX * 1.1, HZ * 1.25], distance, 0.12);
      fieldTag.setGain(state.field ? 1 : 0);
      next -= dt;
      if (next <= 0) {
        spawn();
        next = -Math.log(1 - Math.random()) * MEAN_GAP + 0.2;
      }
      for (let i = tracks.length - 1; i >= 0; i--) {
        const tr = tracks[i];
        tr.drops.setBrightness(tr.bright * Math.min(1, view.scale.x));
        // Eine angeklickte Spur bleibt stehen, bis eine andere gewählt wird.
        if (!(tr.picked && tr.age > GROW[tr.kind])) tr.age += dt;
        const u = Math.min(1, tr.age / GROW[tr.kind]);
        tr.core.setProgress(u);
        const want = Math.floor(u * tr.t.drops.length);
        while (tr.added < want) {
          const [x, z, y] = tr.t.drops[tr.added];
          tr.drops.add(x, y, z, time);
          tr.added++;
        }
        const fade = tr.age < GROW[tr.kind] + STAY ? 1 : Math.max(0, 1 - (tr.age - GROW[tr.kind] - STAY) / FADE);
        const boost = tr.picked ? 1.5 : 1;
        tr.core.setGain(tr.base * fade * boost);
        tr.drops.setGain(fade * boost);
        if (fade <= 0) {
          dispose(tr.core);
          dispose(tr.drops);
          tracks.splice(i, 1);
        }
      }
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    // Wirkt auf die nächsten Spuren; was schon zu sehen ist, bleibt, wie es entstanden ist.
    const toggle = button({
      label: 'Magnetfeld',
      toggle: true,
      onClick: (on) => {
        state.field = on;
      },
    });
    toggle.set(state.field);
    ui.append(toggle);
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Alphateilchen', '0'],
      ['Elektronen', '0'],
      ['Myonen', '0'],
      ['Positronen', '0'],
      ['Angeklickt', 'Klicke auf eine Spur'],
    ]);
    display.classList.add('k4-hud');
    const why = document.createElement('div');
    why.className = 'wide';
    why.style.maxWidth = '300px';
    why.style.textAlign = 'left';
    display.append(why);
    state.refresh = () => {
      const c = state.counts;
      display.set('Alphateilchen', String(c.alpha));
      display.set('Elektronen', String(c.electron));
      display.set('Myonen', String(c.muon));
      display.set('Positronen', String(c.positron));
      display.set('Angeklickt', state.picked ? KINDS[state.picked].name : 'Klicke auf eine Spur');
      why.textContent = state.picked ? `Woran man es erkennt: ${KINDS[state.picked].why}.` : '';
    };
    state.refresh();
    return display;
  },
});
