import { de } from '../../../../../ui.js';

// Kleine Helfer, die mehrere Szenen von Kapitel 4 teilen. Alles Übrige steht im Baukasten
// (src/kit/).

// Vorzeichen immer zeigen: +300, −300, 0.
export const signed = (x, digits) => (x > 0 ? '+' : '') + de(x, digits);
