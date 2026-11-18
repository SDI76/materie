// Reelle Wasserstoff-Orbitale in atomaren Einheiten (Längen in Bohr-Radien a0).
// Unnormiert; `norm` skaliert das Maximum von |psi| auf 1. Die y-Achse ist die Symmetrieachse.

export const A0_PM = 52.9177; // Bohr-Radius in Pikometern

export const ORBITALS = [
  { id: '1s', n: 1, l: 0, m: 0, extent: 7, desc: 'Grundzustand: eine Kugelwolke, am dichtesten direkt am Kern.' },
  { id: '2p', n: 2, l: 1, m: 0, extent: 15, desc: 'Zwei Keulen. Dazwischen liegt eine Knotenebene, in der das Elektron nie gefunden wird.' },
  { id: '3p', n: 3, l: 1, m: 0, extent: 29, desc: 'Wie 2p, aber mit einer zusätzlichen Knotenkugel: innere und äussere Keulen.' },
  { id: '3d', n: 3, l: 2, m: 0, extent: 28, desc: 'Zwei Keulen entlang der Achse und ein Ring um die Mitte.' },
  { id: '4f', n: 4, l: 3, m: 0, extent: 44, desc: 'Zwei Keulen und zwei Ringe, getrennt durch drei Knotenflächen.' },
];

export function psi(i, x, y, z) {
  const r = Math.hypot(x, y, z);
  switch (i) {
    case 0: return Math.exp(-r);
    case 1: return y * Math.exp(-r / 2);
    case 2: return y * (6 - r) * Math.exp(-r / 3);
    case 3: return (3 * y * y - r * r) * Math.exp(-r / 3);
    default: return y * (5 * y * y - 3 * r * r) * Math.exp(-r / 4);
  }
}

// Dieselben Funktionen für die Shader.
export const PSI_GLSL = /* glsl */ `
float psi(int o, vec3 p) {
  float r = length(p);
  float y = p.y;
  if (o == 0) return exp(-r);
  if (o == 1) return y * exp(-r * 0.5);
  if (o == 2) return y * (6.0 - r) * exp(-r / 3.0);
  if (o == 3) return (3.0 * y * y - r * r) * exp(-r / 3.0);
  return y * (5.0 * y * y - 3.0 * r * r) * exp(-r * 0.25);
}
`;

// Maximum von |psi| numerisch bestimmen (alle Orbitale hier sind rotationssymmetrisch um y).
ORBITALS.forEach((orb, i) => {
  let max = 0;
  let maxRadial = 0; // Maximum von |psi|^2 * r^2, für das Ziehen von Messpunkten
  const steps = 600;
  for (let a = 0; a <= steps; a++) {
    const rho = (a / steps) * orb.extent;
    for (let b = -steps; b <= steps; b++) {
      const y = (b / steps) * orb.extent;
      const v = Math.abs(psi(i, rho, y, 0));
      if (v > max) max = v;
      const w = v * v * (rho * rho + y * y);
      if (w > maxRadial) maxRadial = w;
    }
  }
  orb.norm = 1 / max;
  orb.maxRadial = maxRadial;
});
