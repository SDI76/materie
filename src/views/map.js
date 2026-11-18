import { h } from '../ui.js';
import path from './path.js';

// Skalenkarte. Bis Paket 05 sie baut, zeigt die Startseite den Pfad mit einem Hinweis.
export default function map(root) {
  path(root);
  root.querySelector('h1').after(
    h('<p class="lead">Hier entsteht die Skalenkarte vom Wassertropfen bis zum Quark. Bis dahin führt der Pfad durch alle Kapitel.</p>'),
  );
}
