import { de } from '../../../../../ui.js';

// Länge in Nanometern als Text mit passender Einheit: µm ab 1000 nm, nm ab 0,01 nm, pm ab 1 pm,
// sonst fm. Ab 10 ohne Nachkommastelle, ab 1 mit einer, darunter mit zwei.
export function lengthText(nm) {
  const units = [[1000, 1000, 'µm'], [0.00995, 1, 'nm'], [0.000995, 1e-3, 'pm'], [0, 1e-6, 'fm']];
  const [, f, unit] = units.find(([min]) => nm >= min);
  const v = nm / f;
  const digits = v >= 9.95 ? 0 : v >= 0.995 ? 1 : 2;
  return `${de(v, digits)} ${unit}`;
}

// Farbe als 'r, g, b' (für rgba() in Canvas und CSS) aus '#rrggbb'.
export function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return `${n >> 16}, ${(n >> 8) & 255}, ${n & 255}`;
}
