import { createTable } from './lib/table.js';

// Flache Szene: die Tabelle aus «teilchenzoo», hell nur die Kraftteilchen und das Higgs-Boson.
export default function createScene() {
  const table = createTable({
    ariaLabel: 'Die Elementarteilchen, hervorgehoben die Kraftteilchen und das Higgs-Boson',
    highlight: (p) => p.class === 'boson' || p.class === 'higgs',
  });
  return {
    flat: true,
    element: table.element,
    setLook: table.setLook,
    update() { table.update(); },
    dispose: table.dispose,
  };
}
