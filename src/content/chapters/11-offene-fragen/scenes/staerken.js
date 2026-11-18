import * as THREE from 'three';
import { defineScene, point, label, hud } from '../../../../kit/index.js';
import { particles } from '../../../index.js';
import { reducedMotion } from '../../../../ui.js';
import { at } from '../../02-stoffe/scenes/lib/parts.js';
import { place } from '../../05-quantenmechanik/scenes/lib/place.js';
import { tag } from '../../07-standardmodell/scenes/lib/tag.js';

// Die 17 Elementarteilchen als Lichtpunkte in den Farben ihrer Klassen, geordnet wie in der
// Teilchentabelle aus Kapitel 7: drei Spalten für die Generationen, zwei Zeilen Quarks, zwei Zeilen
// Leptonen, daneben die vier Kraftteilchen und das Higgs-Boson. Die Gruppe wiegt sich langsam hin
// und her, damit man die Tiefe sieht. Die Abstände haben keine physikalische Bedeutung.

const CAMERA = [0, 0.1, 3.2];
const GRID = [
  ['up', 'charm', 'top', 'gluon'],
  ['down', 'strange', 'bottom', 'photon'],
  ['electron', 'muon', 'tau', 'z'],
  ['nu-e', 'nu-mu', 'nu-tau', 'w'],
];
const DX = 0.62;
const DY = 0.5;
const byId = Object.fromEntries(particles.map((p) => [p.id, p]));

function spot(col, row) {
  return [(col - 1.5) * DX + (col === 4 ? 0.12 : 0), (1.5 - row) * DY, (col - 2) * 0.1];
}

export default defineScene({
  camera: { position: CAMERA, autoRotate: false },

  build({ look, colors, group, stage, onFrame }) {
    const view = new THREE.Group();
    group.add(view);
    const distance = Math.hypot(...CAMERA);
    const g = (v) => v[look.id];
    const size = g({ nebula: 0.22, stardust: 0.3, hologram: 0.14 });
    const gain = g({ nebula: 1, stardust: 1.3, hologram: 1 });

    const add = (p, col, row) => {
      const [x, y, z] = spot(col, row);
      view.add(at(point({ look, color: colors[p.class], size, gain }), x, y, z));
      const t = tag({ text: p.symbol.replace('_', '') });
      t.center.set(0.5, 1);
      view.add(at(t, x, y - 0.13, z));
    };
    GRID.forEach((rowIds, row) => rowIds.forEach((id, col) => add(byId[id], col, row)));
    add(byId.higgs, 4, 1.5);

    // Gruppenbeschriftung: links die Zeilen, oben die Spalten der Kraftteilchen und des Higgs-Bosons.
    // Unter 900 px ist die Bühne ein flacher Streifen, die Gruppenbeschriftungen würden die Symbole
    // decken; sie entfallen dann.
    const notes = [];
    const note = (text, x, y, cx, cy) => {
      const l = at(label({ text, gain: 0.85 }), x, y, 0);
      l.center.set(cx, cy);
      view.add(l);
      notes.push(l);
    };
    note('Quarks', spot(0, 0)[0] - 0.42, DY, 1, 0.5);
    note('Leptonen', spot(0, 0)[0] - 0.42, -DY, 1, 0.5);
    note('Kraftteilchen', spot(3, 0)[0], DY * 1.5 + 0.3, 0.5, 0);
    note('Higgs', spot(4, 0)[0], 0.3, 0.5, 0);

    onFrame((t, dt, s) => {
      place(view, s, [1.95, 1.15], distance, 0.12);
      view.rotation.y = reducedMotion.matches ? 0 : 0.3 * Math.sin(t * 0.35);
      for (const l of notes) l.visible = window.innerWidth > 900;
    });
  },

  hud() {
    const display = hud([
      ['Quarks', '6'],
      ['Leptonen', '6'],
      ['Kraftteilchen', '4'],
      ['Higgs-Boson', '1'],
      ['Zusammen', '17'],
      ['Gefunden', 'W, Z 1983 · Top 1995 · Higgs 2012', 'physik'],
    ], 'Anordnung wie in der Teilchentabelle. Abstände ohne Bedeutung.');
    display.classList.add('k4-hud');
    return display;
  },
});
