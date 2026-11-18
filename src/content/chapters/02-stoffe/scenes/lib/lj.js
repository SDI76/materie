// Teilchen in einer Ebene mit Lennard-Jones-Wechselwirkung, Verlet-Verfahren (Geschwindigkeits-
// Variante) und periodischen Rändern. Reine Rechnung ohne Three.js, damit sie sich auch in Node
// prüfen lässt.
//
// Einheiten: Länge sigma, Energie epsilon (Tiefe des Potentials), Masse 1. Für Argon gilt nach
// FAKTEN.md epsilon = 0,0104 eV und sigma = 340 pm; das Minimum liegt bei 2^(1/6) sigma = 382 pm.
// Die Temperatur T steht für k_B T in Einheiten von epsilon. In zwei Dimensionen ist die mittlere
// Bewegungsenergie pro Teilchen k_B T.

const CUT = 2.5; // Abstand, ab dem die Kraft wegfällt
const CUT2 = CUT * CUT;
const SHIFT = 4 * (CUT ** -12 - CUT ** -6); // Potential bei CUT, damit es dort stetig auf null geht
export const NEAR = 1.3; // naher Nachbar: Abstand unter 1,3 sigma
export const SPACING = 2 ** (1 / 6); // Abstand im Gitter bei tiefer Temperatur
export const RATE = 3; // Zeiteinheiten der Rechnung pro Sekunde Bildschirmzeit
export const H = 0.004; // Zeitschritt
export const TAU = 0.5; // Zeitkonstante des Thermostats

// Rechnet so viele Zeitschritte, wie in dt Sekunden Bildschirmzeit fallen (höchstens 0,1 s).
// Der Thermostat führt die Temperatur sanft auf sys.target.
export function advance(sys, dt) {
  sys.debt = (sys.debt ?? 0) + Math.min(dt, 0.1) * RATE;
  while (sys.debt >= H) {
    step(sys, H, TAU);
    sys.debt -= H;
  }
}

// n Teilchen in einem Kasten mit den Seiten lx, ly. Anfangs ein Dreiecksgitter in der Mitte.
export function createSystem({ n, lx, ly, T }) {
  const x = new Float64Array(n);
  const y = new Float64Array(n);
  const vx = new Float64Array(n);
  const vy = new Float64Array(n);
  const ax = new Float64Array(n);
  const ay = new Float64Array(n);
  const sys = { n, lx, ly, x, y, vx, vy, ax, ay, potential: 0, target: T };

  // Dreiecksgitter, Reihe um Reihe, möglichst rund um die Mitte.
  const sites = [];
  const rows = Math.ceil(Math.sqrt(n)) + 4;
  for (let j = -rows; j <= rows; j++) {
    for (let i = -rows; i <= rows; i++) {
      const px = (i + (j % 2 ? 0.5 : 0)) * SPACING;
      const py = j * SPACING * Math.sqrt(3) / 2;
      sites.push([px, py, px * px + py * py]);
    }
  }
  sites.sort((a, b) => a[2] - b[2]);
  for (let i = 0; i < n; i++) {
    x[i] = wrap(sites[i][0] + lx / 2, lx);
    y[i] = wrap(sites[i][1] + ly / 2, ly);
  }
  // Zufällige Geschwindigkeiten, Schwerpunkt in Ruhe, auf die Temperatur T skaliert.
  for (let i = 0; i < n; i++) {
    vx[i] = gauss();
    vy[i] = gauss();
  }
  removeDrift(sys);
  scaleTo(sys, T);
  forces(sys);
  return sys;
}

// Ein Zeitschritt h. tau: Zeitkonstante des Thermostats (Berendsen), 0 schaltet es aus.
export function step(sys, h, tau) {
  const { n, lx, ly, x, y, vx, vy, ax, ay } = sys;
  for (let i = 0; i < n; i++) {
    vx[i] += 0.5 * h * ax[i];
    vy[i] += 0.5 * h * ay[i];
    x[i] = wrap(x[i] + h * vx[i], lx);
    y[i] = wrap(y[i] + h * vy[i], ly);
  }
  forces(sys);
  for (let i = 0; i < n; i++) {
    vx[i] += 0.5 * h * ax[i];
    vy[i] += 0.5 * h * ay[i];
  }
  if (tau > 0) {
    const T = temperature(sys);
    if (T > 0) {
      const k = Math.sqrt(Math.max(0.5, Math.min(2, 1 + (h / tau) * (sys.target / T - 1))));
      for (let i = 0; i < n; i++) {
        vx[i] *= k;
        vy[i] *= k;
      }
    }
  }
}

function forces(sys) {
  const { n, lx, ly, x, y, ax, ay } = sys;
  ax.fill(0);
  ay.fill(0);
  let u = 0;
  const hx = lx / 2;
  const hy = ly / 2;
  for (let i = 0; i < n - 1; i++) {
    const xi = x[i];
    const yi = y[i];
    let fx = 0;
    let fy = 0;
    for (let j = i + 1; j < n; j++) {
      let dx = xi - x[j];
      let dy = yi - y[j];
      if (dx > hx) dx -= lx; else if (dx < -hx) dx += lx;
      if (dy > hy) dy -= ly; else if (dy < -hy) dy += ly;
      const r2 = dx * dx + dy * dy;
      if (r2 >= CUT2) continue;
      const s2 = 1 / r2;
      const s6 = s2 * s2 * s2;
      const f = 24 * s6 * (2 * s6 - 1) * s2; // Kraft durch Abstand
      fx += f * dx;
      fy += f * dy;
      ax[j] -= f * dx;
      ay[j] -= f * dy;
      u += 4 * s6 * (s6 - 1) - SHIFT;
    }
    ax[i] += fx;
    ay[i] += fy;
  }
  sys.potential = u;
}

export function kinetic(sys) {
  let k = 0;
  for (let i = 0; i < sys.n; i++) k += sys.vx[i] ** 2 + sys.vy[i] ** 2;
  return 0.5 * k;
}

// Zwei Freiheitsgrade pro Teilchen: Bewegungsenergie = n k_B T.
export const temperature = (sys) => kinetic(sys) / sys.n;

// Mittlere Zahl naher Nachbarn (Abstand unter NEAR).
export function neighbours(sys) {
  const { n, lx, ly, x, y } = sys;
  const hx = lx / 2;
  const hy = ly / 2;
  const near2 = NEAR * NEAR;
  let pairs = 0;
  for (let i = 0; i < n - 1; i++) {
    for (let j = i + 1; j < n; j++) {
      let dx = x[i] - x[j];
      let dy = y[i] - y[j];
      if (dx > hx) dx -= lx; else if (dx < -hx) dx += lx;
      if (dy > hy) dy -= ly; else if (dy < -hy) dy += ly;
      if (dx * dx + dy * dy < near2) pairs++;
    }
  }
  return (2 * pairs) / n;
}

function removeDrift(sys) {
  let mx = 0;
  let my = 0;
  for (let i = 0; i < sys.n; i++) {
    mx += sys.vx[i];
    my += sys.vy[i];
  }
  for (let i = 0; i < sys.n; i++) {
    sys.vx[i] -= mx / sys.n;
    sys.vy[i] -= my / sys.n;
  }
}

function scaleTo(sys, T) {
  const k = Math.sqrt(T / Math.max(temperature(sys), 1e-12));
  for (let i = 0; i < sys.n; i++) {
    sys.vx[i] *= k;
    sys.vy[i] *= k;
  }
}

const wrap = (v, l) => v - Math.floor(v / l) * l;

function gauss() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}
