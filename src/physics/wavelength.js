// Wellenlänge zu Bildschirmfarbe: stückweise lineare Näherung des sichtbaren Spektrums von 380 bis
// 750 nm. An den Rändern wird das Licht dunkler, weil das Auge dort kaum noch empfindlich ist.
// Ausserhalb des sichtbaren Bereichs (ultraviolett, infrarot) gibt es Grau.
// Gebraucht in Kapitel 4 (Wasserstoff-Spektrum) und Kapitel 10 (Spektren).

export const VISIBLE_MIN = 380;
export const VISIBLE_MAX = 750;

const GREY = '#8a8a8a';

// Stützstellen: Wellenlänge in nm und Farbanteile Rot, Grün, Blau (0 bis 1).
const STOPS = [
  [380, 1, 0, 1],
  [440, 0, 0, 1],
  [490, 0, 1, 1],
  [510, 0, 1, 0],
  [580, 1, 1, 0],
  [645, 1, 0, 0],
  [750, 1, 0, 0],
];

const hex = (x) => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, '0');

// Liefert die Farbe als '#rrggbb' (für THREE.Color und CSS).
export function wavelengthToColor(nm) {
  if (!(nm >= VISIBLE_MIN && nm <= VISIBLE_MAX)) return GREY;
  let i = 0;
  while (STOPS[i + 1][0] < nm) i++;
  const [l0, r0, g0, b0] = STOPS[i];
  const [l1, r1, g1, b1] = STOPS[i + 1];
  const u = (nm - l0) / (l1 - l0);
  // Helligkeit fällt an den Rändern ab.
  let gain = 1;
  if (nm < 420) gain = 0.3 + (0.7 * (nm - 380)) / 40;
  else if (nm > 700) gain = 0.3 + (0.7 * (750 - nm)) / 50;
  const c = (a, b) => (gain * (a + (b - a) * u)) ** 0.8;
  return `#${hex(c(r0, r1))}${hex(c(g0, g1))}${hex(c(b0, b1))}`;
}
