import * as THREE from 'three';
import { de } from '../../../../../ui.js';

// Kleine Helfer, die mehrere Szenen von Kapitel 4 teilen. Alles Übrige steht seit Paket 18 im
// Baukasten (src/kit/).

export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function at(object, x, y, z) {
  object.position.set(x, y, z);
  return object;
}

// Vorzeichen immer zeigen: +300, −300, 0.
export const signed = (x, digits) => (x > 0 ? '+' : '') + de(x, digits);
