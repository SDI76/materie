import { buttons } from '../../../../kit/index.js';
import { h } from '../../../../ui.js';
import { createTable } from './lib/table.js';

// Flache Szene: die Tabelle mit einer hervorgehobenen Generation (Umschalter 1, 2, 3) und darunter
// eine logarithmische Massenachse von 0,1 eV bis 1000 GeV mit allen Teilchen als Marken.
// Kraftteilchen und Higgs gehören zu keiner Generation und bleiben gedämpft.
export default function createScene() {
  let gen = 1;
  const table = createTable({
    ariaLabel: 'Die Elementarteilchen mit einer hervorgehobenen Generation und ihren Massen',
    highlight: (p) => p.generation === gen,
    axis: true,
  });
  const ui = h('<div class="scene-ui kit-ui"></div>');
  ui.append(buttons({
    label: 'Generation',
    entries: [[1, '1'], [2, '2'], [3, '3']],
    value: gen,
    onPick: (g) => {
      gen = g;
      table.setHighlight((p) => p.generation === gen);
    },
  }));
  return {
    flat: true,
    element: table.element,
    ui,
    setLook: table.setLook,
    update() { table.update(); },
    dispose: table.dispose,
  };
}
