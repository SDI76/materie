import { createTable } from './lib/table.js';

// Flache Szene: die 17 Elementarteilchen, alle gleich hell. Ein Klick auf eine Kachel öffnet eine
// Karte mit Ladung, Spin und Entdeckung.
export default function createScene() {
  const table = createTable({ ariaLabel: 'Die 17 Elementarteilchen des Standardmodells' });
  return {
    flat: true,
    element: table.element,
    setLook: table.setLook,
    update() { table.update(); },
    dispose: table.dispose,
  };
}
