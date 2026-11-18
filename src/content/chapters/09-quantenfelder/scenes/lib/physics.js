// Rechenhilfen für die Szenen von Kapitel 9. Ohne three.js und ohne Vite, damit sie sich auch in
// Node prüfen lassen (Wellenpakete, Ablenkung, Geschwindigkeit nach einem Stoss, Higgs-Zerfälle).

// --- Wellenpakete ---

// Abstand in einem Ausschnitt mit Kantenlänge L, dessen Ränder verbunden sind: -L/2 bis L/2.
export const wrap = (d, L) => d - L * Math.round(d / L);

// Höhe eines Wellenpakets am Ort (x, z). p: { x, z, ux, uz } mit Mitte und Laufrichtung (Länge 1).
// Glocke der Breite sigma, darin Wellenberge im Abstand 2π/k quer zur Laufrichtung. Das Paket
// verschiebt sich als Ganzes (move), darum behält es Form und Geschwindigkeit.
export function packet(p, x, z, { L, amp, sigma, k }) {
  const dx = L ? wrap(x - p.x, L) : x - p.x;
  const dz = L ? wrap(z - p.z, L) : z - p.z;
  const r2 = dx * dx + dz * dz;
  if (r2 > 16 * sigma * sigma) return 0;
  return amp * Math.exp(-r2 / (2 * sigma * sigma)) * Math.cos(k * (dx * p.ux + dz * p.uz));
}

export function move(p, dt, speed, L) {
  p.x = wrap(p.x + p.ux * speed * dt, L);
  p.z = wrap(p.z + p.uz * speed * dt, L);
}

// --- Kopplung: zwei Anregungen laufen aneinander vorbei ---

// Die Mulden im Photon-Feld überlagern sich; je tiefer die gemeinsame Mulde, desto mehr Energie.
// Das ergibt zwischen den beiden eine abstossende Lageenergie U = g² K / √(r² + a²) (abgerundetes
// Coulomb-Gesetz). Bei g = 0 ist die Kraft genau null.
// Gerechnet mit gleichen Massen (1) und festem Zeitschritt (Geschwindigkeits-Verlet).
// Gibt die Bahnen beider Anregungen als Listen [x, z] im Abstand dt zurück und den Ablenkwinkel
// in Grad.
export function encounter({ g, b, x0, v, K, a, dt = 1 / 240 }) {
  const A = { x: -x0, z: b / 2, vx: v, vz: 0 };
  const B = { x: x0, z: -b / 2, vx: -v, vz: 0 };
  const force = () => {
    const dx = A.x - B.x;
    const dz = A.z - B.z;
    const s = dx * dx + dz * dz + a * a;
    const f = (g * g * K) / (s * Math.sqrt(s));
    return [f * dx, f * dz];
  };
  const pathA = [[A.x, A.z]];
  const pathB = [[B.x, B.z]];
  let [fx, fz] = force();
  for (let i = 0; i < 20000; i++) {
    A.vx += 0.5 * fx * dt; A.vz += 0.5 * fz * dt;
    B.vx -= 0.5 * fx * dt; B.vz -= 0.5 * fz * dt;
    A.x += A.vx * dt; A.z += A.vz * dt;
    B.x += B.vx * dt; B.z += B.vz * dt;
    [fx, fz] = force();
    A.vx += 0.5 * fx * dt; A.vz += 0.5 * fz * dt;
    B.vx -= 0.5 * fx * dt; B.vz -= 0.5 * fz * dt;
    pathA.push([A.x, A.z]);
    pathB.push([B.x, B.z]);
    if (Math.hypot(A.x, A.z) > x0 * 1.02 && A.x * A.vx + A.z * A.vz > 0) break;
  }
  const angle = (Math.atan2(Math.abs(A.vz), A.vx) * 180) / Math.PI;
  return { pathA, pathB, angle, speed: Math.hypot(A.vx, A.vz) };
}

// --- Higgs: Geschwindigkeit nach einem Stoss ---

// Geschwindigkeit in Einheiten von c für den Impuls p (MeV/c) und die Masse m (MeV/c²), nach der
// Relativitätstheorie: v/c = p / √(p² + m²). Masselos: immer c.
export const speedOf = (p, m) => (m === 0 ? 1 : p / Math.sqrt(p * p + m * m));

// --- Higgs-Zerfälle ---

// Anteile aus FAKTEN.md («Higgs-Boson: Zerfälle»). Sie ergeben zusammen 95,83 %; der Rest von
// 4,17 % steht als «übrige Zerfälle», ohne bestimmte Teilchen.
// kind: welche Teilchen entstehen; color: Schlüssel in look.colors; jet: zeigt sich als Bündel.
export const DECAYS = [
  { id: 'bb', share: 0.58, name: 'zwei Bottom-Quarks', tags: ['b', 'b̄'], color: 'quark', jet: true },
  { id: 'ww', share: 0.21, name: 'zwei W-Bosonen', tags: ['W⁺', 'W⁻'], color: 'boson' },
  { id: 'gg', share: 0.08, name: 'zwei Gluonen', tags: ['g', 'g'], color: 'boson', jet: true },
  { id: 'tautau', share: 0.06, name: 'zwei Tauonen', tags: ['τ⁺', 'τ⁻'], color: 'lepton' },
  { id: 'zz', share: 0.026, name: 'zwei Z-Bosonen', tags: ['Z⁰', 'Z⁰'], color: 'boson' },
  { id: 'yy', share: 0.0023, name: 'zwei Photonen', tags: ['γ', 'γ'], color: 'boson', light: true },
];
const LISTED = DECAYS.reduce((s, d) => s + d.share, 0);
export const OTHER = { id: 'other', share: 1 - LISTED, name: 'übrige Zerfälle', tags: [], color: 'neutral' };

// Würfelt eine Zerfallsart nach den Anteilen. r: Zufallszahl 0 bis 1.
export function pickDecay(r = Math.random()) {
  let sum = 0;
  for (const d of DECAYS) {
    sum += d.share;
    if (r < sum) return d;
  }
  return OTHER;
}
