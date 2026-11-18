// Die vier Kräfte nach der Tabelle «Die vier Kräfte» in FAKTEN.md, für die Szenen «ueberblick»
// und «vereinheitlichung». exp: Zehnerpotenz der relativen Stärke. color: Schlüssel in
// look.colors (und gleichnamige CSS-Variable). Wer welche Kraft spürt: FAKTEN.md, Abschnitt
// «Elementarteilchen».

export const FORCES = [
  { id: 'strong', name: 'Stark', long: 'die starke Kraft', exp: 0, strength: '1', range: 'rund 10⁻¹⁵ m', carrier: 'Gluonen', acts: 'Farbladung', color: 'force-strong' },
  { id: 'em', name: 'Elektromagnetisch', long: 'die elektromagnetische Kraft', exp: -2, strength: '10⁻²', range: 'unbegrenzt', carrier: 'Photon', acts: 'elektrische Ladung', color: 'force-em' },
  { id: 'weak', name: 'Schwach', long: 'die schwache Kraft', exp: -6, strength: '10⁻⁶', range: 'rund 10⁻¹⁸ m', carrier: 'W und Z', acts: 'alle Quarks und Leptonen', color: 'force-weak' },
  { id: 'gravity', name: 'Gravitation', long: 'die Gravitation', exp: -38, strength: '10⁻³⁸', range: 'unbegrenzt', carrier: 'Graviton (vermutet)', acts: 'Masse und Energie', color: 'force-gravity' },
];

export const FEELERS = [
  { name: 'Quarks', feels: ['strong', 'em', 'weak', 'gravity'] },
  { name: 'geladene Leptonen', feels: ['em', 'weak', 'gravity'] },
  { name: 'Neutrinos', feels: ['weak', 'gravity'] },
  { name: 'Gluonen', feels: ['strong', 'gravity'] },
  { name: 'Photon', feels: ['gravity'] },
  { name: 'W-Boson', feels: ['em', 'weak', 'gravity'] },
  { name: 'Z-Boson', feels: ['weak', 'gravity'] },
  { name: 'Higgs-Boson', feels: ['weak', 'gravity'] },
];

// Hochgestellte Zehnerpotenz: pow10(-38) → '10⁻³⁸', pow10(0) → '1'
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const pow10 = (k) => (k === 0 ? '1' : `10${String(k).split('').map((c) => SUP[c]).join('')}`);
