import * as THREE from 'three';

// Gestalt der Moleküle aus docs/FAKTEN.md («Moleküle und Bindungen»). Längen in Pikometern.
// Jedes Molekül: Atome mit Sorte und Lage (Mitte der Atome im Ursprung), Bindungen mit der Zahl
// der geteilten Elektronenpaare, dazu die Angaben für die Messwerte.

const DEG = Math.PI / 180;

// Radien in pm (Paket 06): «Kugel und Stab» und «raumfüllend».
export const COVALENT = { H: 31, C: 76, N: 71, O: 66 };
export const VDW = { H: 120, C: 170, N: 155, O: 152 };

function diatomic(el, d, order) {
  return { atoms: [[el, -d / 2, 0, 0], [el, d / 2, 0, 0]], bonds: [[0, 1, order]] };
}

// Mittleres Atom im Ursprung, n Partner auf einem Kegel um die Achse nach unten, so dass je zwei
// Bindungen den Winkel theta einschliessen. Für drei Partner im Abstand von 120 Grad gilt
// cos(theta) = 1,5 cos²(alpha) − 0,5, alpha ist der Winkel zur Achse.
function cone(center, partner, d, theta, n, top) {
  const atoms = [[center, 0, 0, 0]];
  const bonds = [];
  let alpha;
  if (n === 2) alpha = theta / 2;
  else alpha = Math.acos(Math.sqrt((Math.cos(theta) + 0.5) / 1.5));
  for (let k = 0; k < n; k++) {
    const phi = n === 2 ? (k ? 0 : Math.PI) : Math.PI / 2 + (k * 2 * Math.PI) / 3;
    atoms.push([partner, d * Math.sin(alpha) * Math.cos(phi), -d * Math.cos(alpha), d * Math.sin(alpha) * Math.sin(phi)]);
    bonds.push([0, k + 1, 1]);
  }
  if (top) {
    atoms.push([partner, 0, d, 0]);
    bonds.push([0, n + 1, 1]);
  }
  return { atoms, bonds };
}

export const MOLECULES = {
  h2: { formula: 'H₂', name: 'Wasserstoff', shape: 'linear', bond: 'H–H', length: 74, angle: null, lone: null, ...diatomic('H', 74, 1) },
  o2: { formula: 'O₂', name: 'Sauerstoff', shape: 'linear', bond: 'O=O', length: 121, angle: null, lone: null, ...diatomic('O', 121, 2) },
  n2: { formula: 'N₂', name: 'Stickstoff', shape: 'linear', bond: 'N≡N', length: 110, angle: null, lone: null, ...diatomic('N', 110, 3) },
  h2o: { formula: 'H₂O', name: 'Wasser', shape: 'gewinkelt', bond: 'O–H', length: 96, angle: 104.5, lone: 2, ...cone('O', 'H', 96, 104.5 * DEG, 2, false) },
  co2: {
    formula: 'CO₂', name: 'Kohlendioxid', shape: 'linear', bond: 'C=O', length: 116, angle: 180, lone: 0,
    atoms: [['C', 0, 0, 0], ['O', -116, 0, 0], ['O', 116, 0, 0]],
    bonds: [[0, 1, 2], [0, 2, 2]],
  },
  nh3: { formula: 'NH₃', name: 'Ammoniak', shape: 'Pyramide', bond: 'N–H', length: 101, angle: 107, lone: 1, ...cone('N', 'H', 101, 107 * DEG, 3, false) },
  ch4: { formula: 'CH₄', name: 'Methan', shape: 'Tetraeder', bond: 'C–H', length: 109, angle: 109.5, lone: 0, ...cone('C', 'H', 109, Math.acos(-1 / 3), 3, true) },
};

// Atome als Vektoren in Szeneneinheiten (scale: Einheiten pro pm), Mitte der Atome im Ursprung.
export function placed(molecule, scale) {
  const pts = molecule.atoms.map(([, x, y, z]) => new THREE.Vector3(x, y, z).multiplyScalar(scale));
  const mid = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(pts.length);
  return pts.map((p, i) => ({ el: molecule.atoms[i][0], p: p.sub(mid) }));
}

// Grösster Abstand eines Atomrands von der Mitte, für den Bildausschnitt.
export function extent(molecule, scale, radii) {
  return Math.max(...placed(molecule, scale).map((a) => a.p.length() + radii[a.el] * scale));
}
