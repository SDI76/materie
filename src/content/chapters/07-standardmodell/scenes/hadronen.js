import * as THREE from 'three';
import { defineScene, point, line, circle, button, hud } from '../../../../kit/index.js';
import { h } from '../../../../ui.js';
import { particles } from '../../../index.js';
import { v3 } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { tag as symbolTag } from './lib/tag.js';
import { fluxTube } from './lib/flux.js';

// Hadron-Baukasten. Man fügt Quarks (u, d, s, c) und Antiquarks hinzu. Erlaubt sind drei Quarks
// (Baryon), drei Antiquarks (Antibaryon) und ein Quark mit einem Antiquark (Meson); alles andere
// lässt sich nicht bauen, mit einem Satz zur Begründung. Ein fertiges Gebilde zeigt die Szene mit
// Farbladungen und Flussröhren; steht es in particles.json (Felder quarks und mixedWith), erscheint
// sein Name. Ladung in Dritteln der Elementarladung.

const CAMERA = [0, 0.2, 3.0];
const FLAVORS = ['up', 'down', 'strange', 'charm'];
const byId = Object.fromEntries(particles.map((p) => [p.id, p]));
const THIRDS = { up: 2, down: -1, strange: -1, charm: 2 };
const COLORS = ['red', 'green', 'blue'];
const NAMES = { red: 'rot', green: 'grün', blue: 'blau' };
const ANTI = { red: 'antirot', green: 'antigrün', blue: 'antiblau' };
const MSG = {
  empty: 'Wähle ein Quark oder ein Antiquark.',
  one: 'Ein einzelnes Quark trägt eine Farbladung und kommt nie allein vor. Füge weitere hinzu.',
  twoSame: 'Zwei Quarks allein sind nicht farbneutral: Zu zwei Farben fehlt die dritte. Füge ein drittes Quark hinzu.',
  twoAnti: 'Zwei Antiquarks allein sind nicht farbneutral: Es fehlt die dritte Antifarbe. Füge ein drittes Antiquark hinzu.',
  mixedThree: 'Nicht möglich: Zwei Quarks und ein Antiquark ergeben keine neutrale Farbe.',
  full: 'Nicht möglich: Das Gebilde ist schon farbneutral. Mit einem weiteren Quark oder Antiquark wäre es das nicht mehr.',
  known: (p) => `Erkannt: ${p.name}.`,
  unknown: 'Diese Kombination ist erlaubt. Ihr Name steht nicht in unserer Liste.',
};

const isAnti = (id) => id.startsWith('anti-');
const flavorOf = (id) => id.replace('anti-', '');
const symbol = (id) => byId[flavorOf(id)].symbol + (isAnti(id) ? '̄' : '');
const thirds = (id) => (isAnti(id) ? -1 : 1) * THIRDS[flavorOf(id)];
const charge = (n) => (n === 0 ? '0' : `${n > 0 ? '+' : '−'}${Math.abs(n) % 3 === 0 ? Math.abs(n) / 3 : `${Math.abs(n)}/3`}`);
const sameSet = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

// Art des Gebildes: 'baryon', 'antibaryon', 'meson' oder null (noch nicht fertig)
export function kindOf(list) {
  const anti = list.filter(isAnti).length;
  if (list.length === 3 && anti === 0) return 'baryon';
  if (list.length === 3 && anti === 3) return 'antibaryon';
  if (list.length === 2 && anti === 1) return 'meson';
  return null;
}
// Darf das nächste Teilchen dazu? Gibt null (ja) oder den Grund zurück.
export function refusal(list, next) {
  if (kindOf(list)) return MSG.full;
  const all = [...list, next];
  const anti = all.filter(isAnti).length;
  if (all.length === 3 && anti !== 0 && anti !== 3) return MSG.mixedThree;
  return null;
}
// Hadron aus particles.json, das genau aus diesen Quarks besteht (auch über mixedWith)
export function match(list) {
  return particles.find((p) => p.quarks && (sameSet(p.quarks, list) || (p.mixedWith && sameSet(p.mixedWith, list)))) ?? null;
}

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },
  state: { list: ['up', 'up', 'down'], message: '' },

  build({ look, colors, group, state, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];
    const list = state.list;
    const kind = kindOf(list);
    const size = g({ nebula: 0.26, stardust: 0.26, hologram: 0.14 });
    const gain = g({ nebula: 1.25, stardust: 1.5, hologram: 1.1 });

    // Lage: drei im Dreieck, zwei nebeneinander, eines in der Mitte
    const spots = list.length === 3
      ? [0, 1, 2].map((i) => v3(Math.cos(Math.PI / 2 + (i * 2 * Math.PI) / 3) * 0.45, Math.sin(Math.PI / 2 + (i * 2 * Math.PI) / 3) * 0.45, 0))
      : list.length === 2 ? [v3(-0.42, 0, 0), v3(0.42, 0, 0)] : [v3(0, 0, 0)];

    // Farben: Baryon rot, grün, blau; Meson eine Farbe und ihre Antifarbe. Unfertige Gebilde zeigen
    // ihre Farben ohne Röhre.
    const pieces = list.map((id, i) => {
      // Meson: Quark und Antiquark tragen eine Farbe und dieselbe Antifarbe
      const c = kind === 'meson' ? COLORS[0] : COLORS[i % 3];
      const p = point({ look, color: colors[c], size, gain: isAnti(id) ? gain * 0.85 : gain });
      view.add(p);
      let ring = null;
      if (isAnti(id)) {
        // Antiquark: zusätzlicher Ring um den Lichtpunkt, immer zur Kamera
        ring = line({ look, color: colors[c], points: circle(size * 0.75, 'xy', 64), closed: true, gain: 0.8 });
        view.add(ring);
      }
      const tag = symbolTag({ text: `${symbol(id)} · ${isAnti(id) ? ANTI[c] : NAMES[c]}` });
      view.add(tag);
      return { id, p, ring, tag, base: spots[i].clone(), phase: Math.random() * Math.PI * 2 };
    });

    const tubes = [];
    const junction = v3(0, 0, 0);
    if (kind) {
      const n = pieces.length === 3 ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const t = fluxTube({
          look, color: colors.boson, width: g({ nebula: 1.6, stardust: 1.4, hologram: 1 }), gain: g({ nebula: 0.25, stardust: 0.45, hologram: 0.7 }),
          field: g({ nebula: 400, stardust: 500, hologram: 600 }), fieldGain: g({ nebula: 0.9, stardust: 0.7, hologram: 0.9 }),
        });
        view.add(t);
        tubes.push(t);
      }
    }

    onFrame((t, dt, s) => {
      place(view, s, [0.8, 0.7], distance, 0.08);
      // leichte Unruhe, damit das Gebilde nicht starr wirkt
      for (const q of pieces) {
        q.p.position.copy(q.base).add(v3(Math.sin(t * 1.3 + q.phase) * 0.03, Math.cos(t * 1.1 + q.phase * 2) * 0.03, Math.sin(t * 0.9 + q.phase) * 0.03));
        q.tag.position.copy(q.p.position).add(v3(0, 0.12, 0));
        if (q.ring) {
          q.ring.position.copy(q.p.position);
          q.ring.quaternion.copy(s.camera.quaternion);
        }
      }
      if (kind === 'meson') tubes[0].set(pieces[0].p.position, pieces[1].p.position).update(t, dt);
      else if (kind) {
        junction.set(0, 0, 0);
        for (const q of pieces) junction.addScaledVector(q.p.position, 1 / 3);
        pieces.forEach((q, i) => tubes[i].set(q.p.position, junction).update(t, dt));
      }
    });
  },

  ui({ state, rebuild }) {
    const ui = h('<div class="scene-ui kit-ui"></div>');
    const add = (id) => {
      const why = refusal(state.list, id);
      if (why) {
        state.message = why;
      } else {
        state.list = [...state.list, id];
        state.message = '';
        rebuild();
      }
      state.refresh();
    };
    for (const [title, anti] of [['Quarks', false], ['Antiquarks', true]]) {
      const box = h('<div class="kit-buttons"><p class="kit-caption"></p><div class="kit-row" role="group"></div></div>');
      box.querySelector('.kit-caption').textContent = title;
      box.querySelector('.kit-row').setAttribute('aria-label', title);
      for (const f of FLAVORS) {
        const id = anti ? `anti-${f}` : f;
        const b = button({ label: symbol(id), onClick: () => add(id) });
        b.style.textTransform = 'none';
        b.setAttribute('aria-label', `${anti ? 'Anti-' : ''}${byId[f].name} hinzufügen`);
        box.querySelector('.kit-row').append(b);
      }
      ui.append(box);
    }
    const clear = button({
      label: 'Leeren',
      onClick: () => {
        state.list = [];
        state.message = '';
        rebuild();
        state.refresh();
      },
    });
    const row = h('<div class="kit-row"></div>');
    row.append(clear);
    ui.append(row);
    const msg = h('<p class="k7-msg" aria-live="polite" style="margin: 10px 0 0; font-size: 13.5px; line-height: 1.45; color: var(--text)"></p>');
    ui.append(msg);
    state.showMessage = (text) => { msg.textContent = text; };
    return ui;
  },

  hud({ state }) {
    const display = hud([]);
    display.classList.add('k4-hud');
    state.refresh = () => {
      const list = state.list;
      const kind = kindOf(list);
      const known = kind ? match(list) : null;
      const sum = list.reduce((s, id) => s + thirds(id), 0);
      display.fill([
        ['Bestandteile', list.length ? list.map(symbol).join(' ') : '–'],
        ['Art', { baryon: 'Baryon', antibaryon: 'Antibaryon', meson: 'Meson' }[kind] ?? 'nicht farbneutral'],
        ['Ladung', list.length ? charge(sum) : '–'],
        ['Name', known ? known.name : '–'],
        ['Masse', known ? known.mass.text : '–'],
      ]);
      let text = state.message;
      if (!text) {
        if (!list.length) text = MSG.empty;
        else if (kind) text = known ? MSG.known(known) : MSG.unknown;
        else if (list.length === 1) text = MSG.one;
        else text = isAnti(list[0]) ? MSG.twoAnti : MSG.twoSame;
      }
      state.showMessage?.(text);
    };
    // ui entsteht vor hud: Die Meldung kann gleich gesetzt werden.
    state.refresh();
    return display;
  },
});
