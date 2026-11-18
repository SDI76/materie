import * as THREE from 'three';
import { defineScene, point, line, circle, label, dispose, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { v3 } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { tag } from '../../07-standardmodell/scenes/lib/tag.js';
import { LAYERS, INFO, makeEvent, crossing, pairMass, missing } from './lib/detector.js';

// Schnitt durch einen Detektor quer zum Strahl. Vier Schichten von innen nach aussen. Ein
// Zusammenstoss schickt vier bis acht Teilchen aus der Mitte; jedes hinterlässt das Muster aus
// FAKTEN.md (lib/detector.js): Spur im Spurdetektor (mit Treffern auf vier Lagen), Balken in den
// Kalorimetern (Länge nach der abgegebenen Energie, nicht massstäblich), Treffer in den
// Myonkammern. Neutrinos zeigen sich nur als gestrichelter Pfeil «fehlende Energie».
// Farben nach Klasse: Leptonen lepton, Photon boson, Pion und Neutron (aus Quarks) quark.
// Klick auf eine Spur oder einen Balken: «Was war das?» mit Auswahl und Auflösung.

const CAMERA = [0, 0, 3.4];
const FLY = 0.55; // Sekunden, bis die Teilchen aussen sind
const TRACKER_LAYERS = [0.13, 0.22, 0.31, 0.4];
const BAR_SCALE = 0.006; // Länge eines Balkens pro GeV

const NAMES = {
  tracker: 'Spurdetektor',
  ecal: 'elektromagn. Kalorimeter',
  hcal: 'Hadron-Kalorimeter',
  muon: 'Myonkammern',
};

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { higgs: false, event: null, picked: null, solved: [], count: 0, verdict: '' },

  build({ look, colors, group, state, onFrame, onPointer }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];

    // --- Schichten ---
    const edge = g({ nebula: 0.22, stardust: 0.4, hologram: 0.35 });
    const layerTags = [];
    for (const [key, [r0, r1]] of Object.entries(LAYERS)) {
      view.add(line({ look, color: colors.neutral, points: circle(r0, 'xy', 128), closed: true, gain: edge }));
      view.add(line({ look, color: colors.neutral, points: circle(r1, 'xy', 128), closed: true, gain: edge }));
      const a = Math.PI * 0.75;
      const t = label({ look, text: NAMES[key] });
      const r = key === 'tracker' ? r1 - 0.03 : (r0 + r1) / 2;
      t.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      t.center.set(1, 0.5);
      view.add(t);
      layerTags.push(t);
    }
    for (const r of TRACKER_LAYERS) view.add(line({ look, color: colors.neutral, points: circle(r, 'xy', 96), closed: true, gain: edge * 0.45 }));
    // Myonkammern: zwei dünne Lagen
    for (const r of [1.06, 1.18]) view.add(line({ look, color: colors.neutral, points: circle(r, 'xy', 128), closed: true, gain: edge * 0.6 }));
    view.add(point({ look, color: colors.neutral, size: 0.04, gain: 0.6 }));

    // --- Ereignis ---
    const holder = new THREE.Group();
    view.add(holder);
    const drawn = []; // pro Teilchen: { p, parts: [{ obj, base, from, to }], pick: [[x, y]], label }

    function bar(x, y, dir, r0, len, color, gain) {
      // Balken: Rechteck radial ab r0 mit der Länge len, quer 0,035 breit
      const ux = Math.cos(dir);
      const uy = Math.sin(dir);
      const w = 0.02;
      const a = v3(ux * r0 - uy * w, uy * r0 + ux * w, 0);
      const b = v3(ux * (r0 + len) - uy * w, uy * (r0 + len) + ux * w, 0);
      const c = v3(ux * (r0 + len) + uy * w, uy * (r0 + len) - ux * w, 0);
      const d = v3(ux * r0 + uy * w, uy * r0 - ux * w, 0);
      const o = new THREE.Group();
      o.add(line({ look, color, points: [a, b, c, d], closed: true, smooth: false, gain }));
      // Füllung: ein Längsstrich in der Mitte
      for (const f of [0]) {
        o.add(line({ look, color, points: [v3(ux * r0 - uy * w * f, uy * r0 + ux * w * f, 0), v3(ux * (r0 + len) - uy * w * f, uy * (r0 + len) + ux * w * f, 0)], smooth: false, width: 2, gain: gain * 0.8 }));
      }
      o.setGain = (k) => o.children.forEach((l, i) => l.setGain(k * (i ? 0.8 : 1)));
      return o;
    }

    function show(event) {
      for (const d of drawn) for (const part of d.parts) dispose(part.obj);
      for (const d of drawn) if (d.label) dispose(d.label);
      drawn.length = 0;
      while (holder.children.length) dispose(holder.children[0]);
      if (!event) return;
      const strong = g({ nebula: 0.75, stardust: 1, hologram: 0.95 });
      event.forEach((p, idx) => {
        const info = INFO[p.kind];
        const c = colors[info.color];
        const d = { p, idx, parts: [], pick: [], label: null };
        const keep = (obj, base, from, layer) => {
          // Für die Prüfung: welches Teilchen, welche Schicht
          obj.userData.particle = idx;
          obj.userData.kind = p.kind;
          obj.userData.layer = layer;
          holder.add(obj);
          d.parts.push({ obj, base, from });
          obj.setGain(0);
          return obj;
        };
        const pts = p.path.map(([x, y]) => v3(x, y, 0));
        if (p.track) {
          // Spur im Spurdetektor
          const inner = pts.filter((q) => q.length() <= LAYERS.tracker[1] + 0.01);
          keep(line({ look, color: c, points: inner, smooth: false, gain: strong }), strong, 0, 'track');
          for (const r of TRACKER_LAYERS) {
            const [x, y] = crossing(p.path, r);
            keep(point({ look, color: c, size: 0.025, gain: strong }), strong, r / LAYERS.muon[1], 'track').position.set(x, y, 0);
          }
          d.pick.push(...inner.map((q) => [q.x, q.y]));
        }
        for (const layer of ['ecal', 'hcal']) {
          if (!p[layer]) continue;
          const [r0, r1] = LAYERS[layer];
          const [x, y] = crossing(p.path, r0);
          const dir = Math.atan2(y, x);
          const len = Math.min(r1 - r0 - 0.01, Math.max(0.025, p[layer] * BAR_SCALE));
          const b = keep(bar(x, y, dir, r0 + 0.005, len, c, strong), strong, r0 / LAYERS.muon[1], layer);
          b.position.set(0, 0, 0);
          for (let k = 0; k <= 4; k++) d.pick.push([Math.cos(dir) * (r0 + (len * k) / 4), Math.sin(dir) * (r0 + (len * k) / 4)]);
        }
        if (p.muon) {
          // Das Myon läuft durch alles hindurch: dünn durch die Kalorimeter, Treffer in den Kammern
          const outer = pts.filter((q) => q.length() > LAYERS.tracker[1]);
          keep(line({ look, color: c, points: outer, smooth: false, gain: strong * 0.35 }), strong * 0.35, LAYERS.tracker[1] / LAYERS.muon[1], 'through');
          for (const r of [1.06, 1.18]) {
            const [x, y, a] = crossing(p.path, r);
            const s = 0.05;
            keep(line({ look, color: c, points: [v3(x - Math.cos(a) * s, y - Math.sin(a) * s, 0), v3(x + Math.cos(a) * s, y + Math.sin(a) * s, 0)], smooth: false, width: 3, gain: strong }), strong, r / LAYERS.muon[1], 'muon');
            d.pick.push([x, y]);
          }
        }
        // Etikett, sichtbar erst nach der Auflösung
        const [lx, ly] = crossing(p.path, p.muon ? 1.3 : p.hcal ? LAYERS.hcal[1] + 0.06 : p.ecal ? LAYERS.ecal[1] + 0.06 : LAYERS.tracker[1]);
        const t = tag({ text: info.symbol[p.charge > 0 ? 1 : 0], kind: 'name', gain: 0 });
        if (p.kind === 'neutrino') t.position.set(Math.cos(p.phi) * 0.95, Math.sin(p.phi) * 0.95, 0);
        else t.position.set(lx, ly, 0);
        holder.add(t);
        d.label = t;
        drawn.push(d);
      });
      // Fehlende Energie: gestrichelter Pfeil in Richtung der Neutrinos
      const miss = missing(event);
      if (miss.size > 0) {
        const ux = miss.x / miss.size;
        const uy = miss.y / miss.size;
        const len = 1.15;
        const arrow = new THREE.Group();
        const dash = 0.06;
        for (let s = 0.05; s < len - dash; s += dash * 2) arrow.add(line({ look, color: colors.lepton, points: [v3(ux * s, uy * s, 0), v3(ux * (s + dash), uy * (s + dash), 0)], smooth: false, width: 1.6, gain: 0.8 }));
        const tip = v3(ux * len, uy * len, 0);
        const side = v3(-uy, ux, 0).multiplyScalar(0.05);
        const back = v3(ux, uy, 0).multiplyScalar(-0.09);
        arrow.add(line({ look, color: colors.lepton, points: [tip.clone().add(back).add(side), tip, tip.clone().add(back).sub(side)], smooth: false, width: 1.6, gain: 0.9 }));
        arrow.setGain = (k) => arrow.children.forEach((l) => l.setGain(k * 0.85));
        arrow.setGain(0);
        holder.add(arrow);
        const t = label({ look, text: 'fehlende Energie', gain: 0 });
        t.position.copy(tip).add(v3(ux * 0.12, uy * 0.12, 0));
        holder.add(t);
        arrow.userData.layer = 'missing';
        const nu = drawn.filter((d) => d.p.kind === 'neutrino');
        // Das Neutrino gehört zum Pfeil: Klick auf den Pfeil fragt nach ihm
        for (const d of nu) {
          d.parts.push({ obj: arrow, base: 1, from: 0.6 }, { obj: t, base: 1, from: 0.6 });
          for (let s = 0.3; s <= len; s += 0.1) d.pick.push([ux * s, uy * s]);
        }
      }
    }

    let clock = 0;
    state.fire = () => {
      state.event = makeEvent(state.higgs);
      state.picked = null;
      state.solved = [];
      state.verdict = '';
      state.count++;
      clock = 0;
      show(state.event);
      state.refresh?.();
    };
    if (state.event) {
      show(state.event);
      clock = FLY;
    } else state.fire();

    // Auflösen: Etikett sichtbar
    state.reveal = (idx) => {
      if (!state.solved.includes(idx)) state.solved.push(idx);
    };

    onPointer((raycaster) => {
      const hit = new THREE.Vector3();
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0).applyMatrix4(view.matrixWorld);
      if (!raycaster.ray.intersectPlane(plane, hit)) return;
      view.worldToLocal(hit);
      let best = null;
      let bestD = 0.06;
      for (const d of drawn) {
        for (const [x, y] of d.pick) {
          const dist = Math.hypot(hit.x - x, hit.y - y);
          if (dist < bestD) {
            bestD = dist;
            best = d;
          }
        }
      }
      if (!best) return;
      state.picked = best.idx;
      state.verdict = '';
      state.refresh?.();
    });

    onFrame((t, dt, s) => {
      dt = Math.min(dt, 0.1);
      place(view, s, [1.4, 1.4], distance, 0.06);
      // Unter 900 px ist der Schnitt zu klein für die Namen der Schichten; sie stehen dann im
      // Hinweis der Anzeige.
      for (const t of layerTags) t.setGain(window.innerWidth > 900 ? 1 : 0);
      clock += dt;
      const u = Math.min(1, clock / FLY);
      for (const d of drawn) {
        const on = state.picked === d.idx ? 1.6 : 1;
        for (const part of d.parts) {
          // Erst sichtbar, wenn das Teilchen so weit gekommen ist
          const k = Math.max(0, Math.min(1, (u - part.from) / 0.15 + (part.from === 0 ? 1 : 0)));
          if (part.from === 0) part.obj.setProgress?.(u);
          part.obj.setGain(part.base * k * on);
        }
        d.label.setGain(state.solved.includes(d.idx) ? 1 : 0);
      }
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"><div class="kit-row"></div></div>');
    const row = ui.querySelector('.kit-row');
    const higgs = button({
      label: 'Higgs-Kandidat',
      toggle: true,
      onClick: (on) => {
        state.higgs = on;
        state.fire?.();
      },
    });
    higgs.set(state.higgs);
    row.append(button({ label: 'Kollision', onClick: () => state.fire?.() }), higgs);

    // «Was war das?»: erscheint nach einem Klick auf eine Spur oder einen Balken
    const quiz = h('<div class="kit-buttons"><p class="kit-caption">Was war das?</p><div class="kit-row" role="group" aria-label="Was war das?"></div></div>');
    const answers = ['electron', 'photon', 'muon', 'pion', 'neutron', 'neutrino'];
    const qrow = quiz.querySelector('.kit-row');
    for (const kind of answers) {
      const b = button({
        label: INFO[kind].name,
        onClick: () => {
          const p = state.event?.[state.picked];
          if (!p) return;
          state.verdict = kind === p.kind ? `Richtig: ${INFO[p.kind].name}.` : `Nein, ein ${INFO[p.kind].name}.`;
          state.reveal(state.picked);
          state.refresh();
        },
      });
      qrow.append(b);
    }
    qrow.append(button({
      label: 'Alle auflösen',
      onClick: () => {
        state.event?.forEach((_, i) => state.reveal(i));
        state.refresh();
      },
    }));
    ui.append(quiz);
    state.showQuiz = (on) => { quiz.style.display = on ? '' : 'none'; };
    state.showQuiz(false);
    return ui;
  },

  hud({ state }) {
    const display = hud([
      ['Zusammenstösse', '0'],
      ['Teilchen', ''],
      ['fehlende Energie', ''],
      ['Paarmasse γγ', '', 'physik'],
      ['Gewählt', ''],
    ], 'Schnitt quer zum Strahl. Schichten von innen: Spurdetektor, elektromagnetisches und Hadron-Kalorimeter, Myonkammern. Balkenlänge zeigt die Energie, nicht massstäblich.');
    display.classList.add('k4-hud');
    const why = document.createElement('div');
    why.className = 'wide';
    why.style.maxWidth = '320px';
    why.style.marginLeft = 'auto';
    display.append(why);
    state.refresh = () => {
      const ev = state.event ?? [];
      display.set('Zusammenstösse', String(state.count));
      display.set('Teilchen', state.higgs ? 'zwei Photonen' : `${ev.length}, davon ${ev.filter((p) => p.kind !== 'neutrino').length} sichtbar`);
      const miss = missing(ev);
      display.set('fehlende Energie', miss.size > 0 ? `${de(miss.size, 0)} GeV quer zum Strahl` : 'keine');
      display.set('Paarmasse γγ', state.higgs && ev.length === 2 ? `${de(pairMass(ev[0], ev[1]), 1)} GeV` : '–');
      const p = ev[state.picked];
      const solved = p && state.solved.includes(state.picked);
      display.set('Gewählt', p ? (solved ? INFO[p.kind].name : 'Was war das?') : 'Klicke auf eine Spur');
      why.textContent = solved ? `${state.verdict} Woran man es erkennt: ${INFO[p.kind].why}.`.trim() : '';
      state.showQuiz?.(Boolean(p) && !solved);
    };
    state.refresh();
    return display;
  },
});
