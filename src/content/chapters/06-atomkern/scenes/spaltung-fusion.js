import * as THREE from 'three';
import { defineScene, body, label, dispose, buttons, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { at } from '../../../../kit/parts.js';
import { place } from '../../../../kit/fit.js';
import { nucleus, pack, protonMask, radiusOf, NUCLEON_RADIUS } from './lib/nucleus.js';

// Spaltung: Ein Neutron trifft Uran-235, der Kern streckt sich, schnürt sich ein und teilt sich in
// Barium-141 und Krypton-92, drei Neutronen fliegen davon. Mit «Kettenreaktion»: eine Ansicht aus
// grösserer Entfernung mit vielen Urankernen, die Neutronen treffen weitere Kerne.
// Fusion: Deuterium und Tritium nähern sich gegen die Abstossung, verschmelzen zu Helium-4 und
// einem Neutron. Energien aus FAKTEN.md. Alles stark verlangsamt.
//
// Die Geschwindigkeiten der Bruchstücke folgen dem Impulssatz: Barium : Krypton = 92 : 141,
// Helium : Neutron = 1 : 4 (bei 3,5 und 14,1 MeV).

const CAMERA = [0, 0.25, 3.3];
const E_FISSION = 200; // MeV
const E_FUSION = 17.6;
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// Ordnet Nukleonen Zielplätzen zu: beide Listen nach x sortiert, dann der Reihe nach.
function assign(from, to) {
  const a = [...from].sort((p, q) => p.start.x - q.start.x);
  const b = [...to].sort((p, q) => p.x - q.x);
  a.forEach((n, i) => { n.target = b[i]; });
}

// Zielplätze eines Bruchstücks (Protonen und Neutronen getrennt), in Szeneneinheiten.
function slots(Z, N, key, scale) {
  const places = pack(Z + N, `${key}-pack`);
  const mask = protonMask(Z, N, `${key}-mask`);
  const p = [];
  const n = [];
  places.forEach((q, i) => (mask[i] ? p : n).push(q.clone().multiplyScalar(scale)));
  return { p, n };
}

function buildFission({ look, colors, view, state, onFrame, report, stage }) {
  const S = 0.075;
  const core = nucleus({ look, colors, Z: 92, N: 143, scale: S, key: 'u235' });
  view.add(core);
  const R = core.radius;
  const g = { nebula: 0.9, stardust: 1, hologram: 1 }[look.id];
  // In Nebula sind die Nukleonen des Kerns kleiner gezeichnet (nucleus.js); das Neutron passt sich an.
  const incoming = body({ look, color: colors.neutral, radius: NUCLEON_RADIUS * S * (look.id === 'nebula' ? 0.6 : 1), gain: g });
  view.add(incoming);
  const tagU = at(label({ text: 'Uran-235' }), 0, R + 0.06, 0);
  const tagN = label({ text: 'Neutron' });
  const tagBa = label({ text: 'Barium-141' });
  const tagKr = label({ text: 'Krypton-92' });
  view.add(tagU, tagN, tagBa, tagKr);

  // Alle Nukleonen von Uran-236 (Uran-235 und das eingefangene Neutron).
  const all = core.nucleons.map((n) => ({ ...n, start: n.home.clone() }));
  const caught = { object: incoming, proton: false, home: new THREE.Vector3(-R * 0.75, 0, 0), gain: g };
  caught.start = caught.home.clone();
  all.push(caught);
  // Gestreckte Lage vor dem Zerreissen: längs x gedehnt, quer schmaler.
  const STRETCH = 0.65;
  for (const n of all) n.start = n.home.clone().multiply(new THREE.Vector3(1 + STRETCH, 1 / Math.sqrt(1 + STRETCH), 1 / Math.sqrt(1 + STRETCH)));
  const ba = slots(56, 85, 'ba141', S);
  const kr = slots(36, 56, 'kr92', S);
  const rBa = radiusOf(141) * S;
  const rKr = radiusOf(92) * S;
  // Bruchstücke berühren sich anfangs gerade, Schwerpunkt in der Mitte.
  const gap = rBa + rKr + 0.02;
  const cBa = new THREE.Vector3(-gap * (92 / 233), 0, 0);
  const cKr = new THREE.Vector3(gap * (141 / 233), 0, 0);
  const protons = all.filter((n) => n.proton).sort((p, q) => p.start.x - q.start.x);
  const neutrons = all.filter((n) => !n.proton).sort((p, q) => p.start.x - q.start.x);
  const free = neutrons.splice(85, 3);
  assign(protons.slice(0, 56), ba.p.map((q) => q.clone().add(cBa)));
  assign(neutrons.slice(0, 85), ba.n.map((q) => q.clone().add(cBa)));
  assign(protons.slice(56), kr.p.map((q) => q.clone().add(cKr)));
  assign(neutrons.slice(85), kr.n.map((q) => q.clone().add(cKr)));
  for (const n of protons.slice(0, 56).concat(neutrons.slice(0, 85))) n.part = 'ba';
  for (const n of protons.slice(56).concat(neutrons.slice(85))) n.part = 'kr';
  free.forEach((n, i) => {
    const a = (i / 3) * Math.PI * 2 + 0.6;
    n.part = 'free';
    n.target = new THREE.Vector3(0, 0, 0);
    n.dir = new THREE.Vector3(Math.cos(a), Math.sin(a), 0.3 * Math.cos(2 * a)).normalize();
  });

  const START = -1.7; // x des Neutrons am Anfang
  const T_HIT = 1.1;
  const T_STRETCH = 2.4;
  const T_SPLIT = 3.1;
  const v = 0.3; // Barium, Einheiten pro Sekunde; Krypton schneller
  const HOLD = 2.6; // so lange nach der Spaltung, dann bleibt das Bild stehen
  onFrame((t, dt) => {
    place(view, stage, [1.85, 0.7], Math.hypot(...CAMERA), 0.12);
    if (state.clock !== null) state.clock += Math.min(dt, 0.1);
    const c = state.clock ?? 0;
    const started = state.clock !== null;
    incoming.visible = true;
    // 1. Das Neutron fliegt heran.
    if (c < T_HIT) {
      incoming.position.set(START + (caught.home.x - START) * (started ? c / T_HIT : 0), 0, 0);
      for (const n of core.nucleons) n.object.position.copy(n.home);
      tagN.position.copy(incoming.position).add(new THREE.Vector3(0, 0.07, 0));
      tagN.visible = true;
      tagU.visible = true;
      tagBa.visible = tagKr.visible = false;
      report(null);
    } else {
      tagN.visible = false;
      tagU.visible = c < T_STRETCH;
      const e = ease((c - T_HIT) / (T_STRETCH - T_HIT));
      const k = ease((c - T_STRETCH) / (T_SPLIT - T_STRETCH));
      const after = Math.min(HOLD, Math.max(0, c - T_SPLIT));
      // Bruchstücke beschleunigen in der Abstossung und fliegen dann gleichmässig weiter.
      const run = after * after / (after + 0.5);
      const shiftBa = -v * run;
      const shiftKr = v * (141 / 92) * run;
      for (const n of all) {
        const p = n.object.position;
        p.copy(n.home).lerp(n.start, e);
        if (k > 0) p.lerp(n.target, k);
        if (n.part === 'ba') p.x += shiftBa;
        if (n.part === 'kr') p.x += shiftKr;
        if (n.part === 'free' && after > 0) p.addScaledVector(n.dir, after * 1.1);
      }
      tagBa.visible = tagKr.visible = k >= 1;
      tagBa.position.set(cBa.x + shiftBa, rBa + 0.06, 0);
      tagKr.position.set(cKr.x + shiftKr, rKr + 0.06, 0);
      report(k >= 1 ? 'split' : null);
    }
    core.shade(stage.camera);
    // Das eingefangene Neutron gehört nicht zum Kern-Objekt; es bekommt dieselbe Tiefe wie ein vorderes.
    if (c < T_HIT) incoming.setGain(g);
  });
}

function buildChain({ look, colors, view, state, onFrame, report, stage }) {
  const S = 0.009; // Kerne kleiner und dichter als in Wirklichkeit (Modell-Hinweis)
  const rU = radiusOf(235) * S;
  const g = { nebula: 0.75, stardust: 0.55, hologram: 0.9 }[look.id];
  const nuclei = [];
  const COLS = 7;
  const ROWS = 5;
  for (let i = 0; i < COLS; i++) {
    for (let j = 0; j < ROWS; j++) {
      const p = new THREE.Vector3((i - (COLS - 1) / 2) * 0.36 + (Math.random() - 0.5) * 0.12, (j - (ROWS - 1) / 2) * 0.32 + (Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.1);
      const b = at(body({ look, color: colors.nucleus, radius: rU, gain: g }), p.x, p.y, p.z);
      view.add(b);
      nuclei.push({ object: b, split: false });
    }
  }
  const neutrons = [];
  const fragments = [];
  const nR = Math.max(0.012, NUCLEON_RADIUS * S * 1.6);
  const addNeutron = (pos, dir) => {
    const b = body({ look, color: colors.neutral, radius: nR, gain: 1 });
    b.position.copy(pos);
    view.add(b);
    neutrons.push({ object: b, dir: dir.normalize() });
  };
  const tag = label({ text: 'Neutron' });
  view.add(tag);
  // Start: ein Neutron von links auf den Kern links in der Mitte.
  const first = nuclei.reduce((best, n) => (Math.abs(n.object.position.y) + (n.object.position.x + 2) * 0.5 < Math.abs(best.object.position.y) + (best.object.position.x + 2) * 0.5 ? n : best));
  let fired = false;
  const SPEED = 0.9;
  onFrame((t, dt) => {
    place(view, stage, [1.4, 0.9], Math.hypot(...CAMERA), 0.12);
    dt = Math.min(dt, 0.1);
    if (state.clock !== null && !fired) {
      fired = true;
      const from = new THREE.Vector3(-1.75, first.object.position.y, first.object.position.z);
      addNeutron(from, first.object.position.clone().sub(from));
    }
    tag.visible = neutrons.length === 1 && state.splits === 0;
    if (tag.visible) tag.position.copy(neutrons[0].object.position).add(new THREE.Vector3(0, 0.05, 0));
    for (let i = neutrons.length - 1; i >= 0; i--) {
      const n = neutrons[i];
      n.object.position.addScaledVector(n.dir, SPEED * dt);
      const p = n.object.position;
      const hit = nuclei.find((q) => !q.split && q.object.position.distanceTo(p) < rU + nR);
      if (hit) {
        hit.split = true;
        state.splits++;
        const c = hit.object.position.clone();
        dispose(hit.object);
        const a = Math.random() * Math.PI * 2;
        const d = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
        for (const [A, speed] of [[141, -0.16], [92, 0.16 * (141 / 92)]]) {
          const f = body({ look, color: colors.nucleus, radius: radiusOf(A) * S, gain: g * 0.7 });
          f.position.copy(c);
          view.add(f);
          fragments.push({ object: f, v: d.clone().multiplyScalar(speed), age: 0 });
        }
        for (let k = 0; k < 3; k++) {
          const b = (k / 3) * Math.PI * 2 + Math.random() * 2;
          addNeutron(c.clone(), new THREE.Vector3(Math.cos(b), Math.sin(b), 0));
        }
        dispose(n.object);
        neutrons.splice(i, 1);
        report('chain');
        continue;
      }
      if (Math.abs(p.x) > 1.9 || Math.abs(p.y) > 1.2) {
        dispose(n.object);
        neutrons.splice(i, 1);
      }
    }
    // Bruchstücke fliegen auseinander und verblassen.
    for (let i = fragments.length - 1; i >= 0; i--) {
      const f = fragments[i];
      f.age += dt;
      f.object.position.addScaledVector(f.v, dt);
      f.object.setGain(g * 0.7 * Math.max(0, 1 - f.age / 3));
      if (f.age > 3) {
        dispose(f.object);
        fragments.splice(i, 1);
      }
    }
  });
}

function buildFusion({ look, colors, view, state, onFrame, report, stage }) {
  const S = 0.13;
  const d = nucleus({ look, colors, Z: 1, N: 1, scale: S, key: 'd' });
  const tr = nucleus({ look, colors, Z: 1, N: 2, scale: S, key: 't' });
  view.add(d, tr);
  const he = slots(2, 2, 'he4', S);
  const parts = [...d.nucleons.map((n) => ({ ...n, side: d })), ...tr.nucleons.map((n) => ({ ...n, side: tr }))];
  // Das Neutron, das herausfliegt: das rechte Neutron des Tritiums.
  const out = parts.filter((n) => n.side === tr && !n.proton).sort((a, b) => b.home.x - a.home.x)[0];
  const rest = parts.filter((n) => n !== out);
  const tagD = label({ text: 'Deuterium' });
  const tagT = label({ text: 'Tritium' });
  const tagHe = label({ text: 'Helium-4 · 3,5 MeV' });
  const tagN = label({ text: 'Neutron · 14,1 MeV' });
  view.add(tagD, tagT, tagHe, tagN);
  const X0 = 1.25;
  const CONTACT = (radiusOf(2) + radiusOf(3)) * S * 0.55;
  const T_MEET = 2.4;
  const T_MERGE = 2.9;
  const v = 0.18; // Helium; das Neutron fliegt viermal so schnell
  onFrame((t, dt) => {
    place(view, stage, [1.5, 0.6], Math.hypot(...CAMERA), 0.12);
    if (state.clock !== null) state.clock += Math.min(dt, 0.1);
    const c = state.clock ?? 0;
    // Annähern: erst schnell, dann gebremst von der Abstossung.
    const u = 1 - (1 - Math.min(1, c / T_MEET)) ** 2;
    const half = X0 - (X0 - CONTACT) * u;
    const m = ease((c - T_MEET) / (T_MERGE - T_MEET));
    const after = Math.min(1.6, Math.max(0, c - T_MERGE)); // danach bleibt das Bild stehen
    for (const n of parts) {
      const p = n.object.position;
      p.copy(n.home);
      p.x += n.side === d ? -half : half;
    }
    // Verschmelzen: die vier übrigen Nukleonen auf die Plätze von Helium-4
    if (m > 0) {
      const ps = rest.filter((n) => n.proton);
      const ns = rest.filter((n) => !n.proton);
      ps.forEach((n, i) => n.object.position.lerp(he.p[i].clone().add(new THREE.Vector3(-v * after, 0, 0)), m));
      ns.forEach((n, i) => n.object.position.lerp(he.n[i].clone().add(new THREE.Vector3(-v * after, 0, 0)), m));
      out.object.position.lerp(new THREE.Vector3(0.25 + 4 * v * after, 0, 0), m);
    }
    tagD.visible = tagT.visible = m === 0;
    tagD.position.set(-half, 0.16, 0);
    tagT.position.set(half, 0.18, 0);
    tagHe.visible = tagN.visible = m >= 1;
    tagHe.position.set(-v * after, 0.2, 0);
    tagN.position.copy(out.object.position).add(new THREE.Vector3(0, 0.1, 0));
    report(m >= 1 ? 'fused' : null);
    d.shade(stage.camera);
    tr.shade(stage.camera);
  });
}

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { mode: 'fission', chain: false, clock: null, splits: 0, done: null },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    if (state.chain && state.mode === 'fission') {
      // Zufälliger Ablauf: nach einem Look-Wechsel beginnt er von vorn.
      state.splits = 0;
      state.clock = state.clock === null ? null : 0;
    }
    const report = (done) => {
      if (done === state.done && done !== 'chain') return;
      state.done = done;
      state.refresh();
    };
    const args = { look, colors, view, state, onFrame, report, stage };
    if (state.mode === 'fusion') buildFusion(args);
    else if (state.chain) buildChain(args);
    else buildFission(args);
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"><div class="kit-row"></div></div>');
    const reset = () => {
      state.clock = null;
      state.splits = 0;
      state.done = null;
      state.refresh();
      rebuild();
    };
    const chain = button({
      label: 'Kettenreaktion',
      toggle: true,
      onClick: (on) => {
        state.chain = on;
        reset();
      },
    });
    ui.prepend(buttons({
      label: 'Vorgang',
      entries: [['fission', 'Spaltung'], ['fusion', 'Fusion']],
      value: state.mode,
      onPick: (m) => {
        state.mode = m;
        chain.style.display = m === 'fission' ? '' : 'none';
        reset();
      },
    }));
    ui.querySelector('.kit-row').append(
      button({
        label: 'Auslösen',
        onClick: () => {
          reset();
          state.clock = 0;
        },
      }),
      chain,
    );
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    const chem = ['chemische Reaktion', 'einige eV pro Atom'];
    state.refresh = () => {
      if (state.mode === 'fusion') {
        const done = state.done === 'fused';
        display.fill([
          ['Vorgang', 'Deuterium + Tritium'],
          ['freigesetzt', done ? `${de(E_FUSION, 1)} MeV` : '–'],
          ['Helium-4', done ? '3,5 MeV' : '–', 'physik'],
          ['Neutron', done ? '14,1 MeV' : '–', 'physik'],
          chem,
        ], 'Stark verlangsamt.');
      } else if (state.chain) {
        display.fill([
          ['Spaltungen', de(state.splits, 0)],
          ['freigesetzt', state.splits ? `${de(state.splits, 0)} × rund ${E_FISSION} MeV` : '–'],
          ['zusammen', state.splits ? `rund ${de(state.splits * E_FISSION, 0)} MeV` : '–', 'physik'],
          chem,
        ], 'Stark verlangsamt. Kerne kleiner und dichter als in Wirklichkeit.');
      } else {
        const done = state.done === 'split';
        display.fill([
          ['Vorgang', 'Uran-235 + Neutron'],
          ['freigesetzt', done ? `rund ${E_FISSION} MeV` : '–'],
          ['Bruchstücke', done ? 'Barium-141, Krypton-92' : '–', 'physik'],
          ['Neutronen', done ? '3' : '–', 'physik'],
          chem,
        ], 'Stark verlangsamt.');
      }
    };
    state.refresh();
    return display;
  },
});
