// Rutherford-Streuung: Bahn eines Alphateilchens im Coulomb-Feld eines festen Kerns.
// Längen in Femtometern (fm), Energien in MeV. Werte aus docs/FAKTEN.md und Paket 04.

export const COUPLING = 1.44; // e²/(4π ε0) in MeV fm
export const ALPHA_CHARGE = 2;
export const THOMSON_RADIUS = 144000; // Atomradius im Thomson-Modell: 144 pm in fm
export const BEAM_RADIUS = 300; // Strahl: gleichmässig über eine Kreisscheibe mit diesem Radius
export const VIEW_RADIUS = 480; // Bahnpunkte werden innerhalb dieses Abstands aufgezeichnet …
export const VIEW_LEFT = -340; // … und rechts von dieser Linie (links davon liegt das Textpanel)

const START = 3000; // Start und Ende der Rechnung, weit ausserhalb des Bildausschnitts
const STEP = 0.2; // fester Zeitschritt, gemessen als Weg bei Anfangsgeschwindigkeit (fm)
const SAMPLE = 10; // jeder zehnte Schritt wird aufgezeichnet (rund 2 fm)
const MAX_STEPS = 200000;

// Abstand beim zentralen Stoss: dort ist die ganze Bewegungsenergie in Lageenergie umgewandelt.
export const contactDistance = (Z, E) => (COUPLING * Z * ALPHA_CHARGE) / E;

// Kleinster Winkel, den ein Teilchen am Rand des Strahls erfährt (Kernmodell).
export const minAngle = (Z, E) => 2 * Math.atan(contactDistance(Z, E) / (2 * BEAM_RADIUS));

// Zufälliger Stossparameter für einen gleichmässig breiten Strahl. Jede Bahn liegt in einer Ebene
// durch die Strahlachse; das Vorzeichen dreht sie in die Bildebene nach oben oder unten.
export function randomImpact() {
  const b = BEAM_RADIUS * Math.sqrt(Math.random());
  return Math.random() < 0.5 ? -b : b;
}

// Rechnet eine Bahn mit dem Verlet-Verfahren (Geschwindigkeits-Variante) und festem Zeitschritt.
// Die Zeit ist so gewählt, dass das Teilchen weit weg die Geschwindigkeit 1 hat (fm pro Zeiteinheit).
// Dann hängt die Bahn nur vom Abstand d beim zentralen Stoss ab, nicht von der Masse:
//   Kern (Punktladung):         a = (d/2) · r / |r|³
//   Thomson (Ladung über eine Kugel mit Radius R verteilt, innen): a = (d/2) · r / R³
// Rückgabe: Bahnpunkte im Bildausschnitt (x, y abwechselnd, gleiche Zeitabstände), Zeit pro Punkt
// in Zeiteinheiten, Ablenkwinkel (rad) und kleinster Abstand zum Kern (fm).
export function trajectory({ Z, E, model, b }) {
  const half = contactDistance(Z, E) / 2;
  const R3 = THOMSON_RADIUS ** 3;
  const accel = (x, y, out) => {
    const r2 = x * x + y * y;
    const k = model === 'thomson' ? half / R3 : half / (r2 * Math.sqrt(r2));
    out[0] = k * x;
    out[1] = k * y;
  };

  let x = -Math.sqrt(START * START - b * b);
  let y = b;
  // Energieerhaltung: Am Startpunkt ist ein kleiner Teil der Energie schon Lageenergie.
  const r0 = START;
  let vx = model === 'thomson' ? 1 : Math.sqrt(Math.max(0, 1 - (2 * half) / r0));
  let vy = 0;
  const a = [0, 0];
  const an = [0, 0];
  accel(x, y, a);

  const points = [];
  let rMin = Infinity;
  const h = STEP;
  for (let i = 0; i < MAX_STEPS; i++) {
    x += vx * h + 0.5 * a[0] * h * h;
    y += vy * h + 0.5 * a[1] * h * h;
    accel(x, y, an);
    vx += 0.5 * (a[0] + an[0]) * h;
    vy += 0.5 * (a[1] + an[1]) * h;
    a[0] = an[0];
    a[1] = an[1];
    const r = Math.hypot(x, y);
    if (r < rMin) rMin = r;
    if (r < VIEW_RADIUS && x > VIEW_LEFT && i % SAMPLE === 0) points.push(x, y);
    if (r > START && x * vx + y * vy > 0) break;
  }
  const angle = Math.acos(Math.max(-1, Math.min(1, vx / Math.hypot(vx, vy))));
  return { points, dt: STEP * SAMPLE, angle, rMin };
}

// Erwartete Häufigkeit pro Raumwinkel und pro Teilchen nach Rutherford für den Strahl oben:
//   dN/dΩ / N = (d/4)² / (π R² · sin⁴(θ/2))   für θ grösser als der kleinste Winkel.
export function rutherfordDensity(theta, Z, E) {
  const d = contactDistance(Z, E);
  return (d / 4) ** 2 / (Math.PI * BEAM_RADIUS ** 2 * Math.sin(theta / 2) ** 4);
}

// Raumwinkel eines Winkelbereichs von t0 bis t1 (rad).
export const solidAngle = (t0, t1) => 2 * Math.PI * (Math.cos(t0) - Math.cos(t1));
