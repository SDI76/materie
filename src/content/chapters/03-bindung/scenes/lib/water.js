// Wassermoleküle in einer Ebene mit Wasserstoffbrücken. Reine Rechnung ohne Three.js, damit sie
// sich in Node prüfen lässt.
//
// Spielzeugmodell: Jedes Molekül ist starr und hat eine Lage (x, y) und einen Winkel phi. Es gibt
// zwei Sorten, wie in einer Lage aus Eis von oben gesehen: Sorte A hat beide Wasserstoffatome in
// der Ebene (Winkel 104,5°) und nimmt eine Brücke von hinten an. Sorte B hat ein Wasserstoffatom
// in der Ebene, das zweite zeigt aus der Ebene heraus; sie nimmt zwei Brücken an (bei ±120°).
// So passt jedes Molekül in ein ebenes Sechseckgitter mit drei Nachbarn.
//
// Eine Brücke bindet, wenn ein Wasserstoff von i zum Sauerstoff von j zeigt, j mit einer
// Annahmerichtung zurückzeigt und der Abstand der Sauerstoffatome stimmt. Energie in Einheiten der
// Brückenenergie (0,2 eV nach FAKTEN.md), Längen in Einheiten des O-O-Abstands R0 einer Brücke.
// Bewegung: überdämpfte Langevin-Dynamik (Brownsche Bewegung), Temperatur T = k_B T in Einheiten
// der Brückenenergie.

const HALF = (104.5 / 2) * (Math.PI / 180);
export const TYPES = {
  A: { donors: [HALF, -HALF], acceptors: [Math.PI] },
  B: { donors: [0], acceptors: [(2 * Math.PI) / 3, (-2 * Math.PI) / 3] },
};

const SIGMA_R = 0.12; // Breite im Abstand
const SIGMA_A = 0.4; // Breite im Winkel (rad)
const CUT = 1.6; // Abstand, ab dem nichts mehr wirkt
const CORE = 0.88; // Abstossung der Sauerstoffatome darunter
const K_CORE = 60;
const STICK = 0.12; // schwache Anziehung ohne Richtung (Van-der-Waals), Tiefe
const MU = 0.5; // Beweglichkeit der Lage
const MU_ROT = 2.5; // Beweglichkeit des Winkels
const FLIP = 4; // Versuche pro Molekül und Zeiteinheit, die Sorte zu wechseln

// Hilfe beim Gefrieren. Eine so kleine Probe fände das Sechseckmuster von allein nur nach langer
// Zeit; die Moleküle blieben in einem ungeordneten Netz stecken. Unter FREEZE zieht darum eine
// sanfte Kraft jedes Molekül zu einem freien Platz des Eisgitters, stärker je kälter. Der
// Modell-Hinweis im Text nennt das.
export const FREEZE = 0.1;
const K_GUIDE = 3;
const K_TURN = 1.5;
const K_TYPE = 1.5;
export const BOND = 0.5; // ab diesem Anteil der vollen Brückenenergie zählt eine Brücke

const g2 = (x, s) => Math.exp(-(x * x) / (2 * s * s));
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// Energie zwischen i und j, dazu die stärkste Brücke (für die Anzeige): [Energie, Brücken].
function pair(sys, i, j, bonds) {
  const dx = sys.x[j] - sys.x[i];
  const dy = sys.y[j] - sys.y[i];
  const r = Math.hypot(dx, dy);
  if (r > CUT) return 0;
  let u = 0;
  if (r < CORE) u += K_CORE * (CORE - r) ** 2;
  u -= STICK * g2(r - 1.05, 0.25);
  const radial = g2(r - 1, SIGMA_R);
  const ang = Math.atan2(dy, dx);
  for (const [a, b, s] of [[i, j, 1], [j, i, -1]]) {
    const dir = s > 0 ? ang : ang + Math.PI; // von a nach b
    const ta = TYPES[sys.type[a]];
    const tb = TYPES[sys.type[b]];
    for (let d = 0; d < ta.donors.length; d++) {
      const fd = g2(wrapAngle(sys.phi[a] + ta.donors[d] - dir), SIGMA_A);
      if (fd < 1e-3) continue;
      for (const acc of tb.acceptors) {
        const fa = g2(wrapAngle(sys.phi[b] + acc - dir - Math.PI), SIGMA_A);
        const e = radial * fd * fa;
        u -= e;
        if (bonds && e > BOND) bonds.push([a, d, b, e]);
      }
    }
  }
  return u;
}

// Energie eines Moleküls mit allen anderen.
function energyOf(sys, i) {
  let u = 0;
  for (let j = 0; j < sys.n; j++) if (j !== i) u += pair(sys, i, j, null);
  // Hilfe beim Gefrieren (siehe guide): Zug zum zugeteilten Platz im Eisgitter.
  if (sys.guide > 0 && sys.assign) {
    const site = sys.sites[sys.assign[i]];
    const d2 = (sys.x[i] - site.x) ** 2 + (sys.y[i] - site.y) ** 2;
    const d = Math.sqrt(d2);
    u += sys.guide * (K_GUIDE * (d < 1 ? d2 : 2 * d - 1) + K_TURN * sys.phi[i] ** 2 + (sys.type[i] === site.type ? 0 : K_TYPE));
  }
  // Wände: weiche Abstossung am Rand des Kastens.
  const w = sys.box;
  for (const c of [sys.x[i], sys.y[i]]) {
    if (c < -w) u += 20 * (c + w) ** 2;
    if (c > w) u += 20 * (c - w) ** 2;
  }
  return u;
}

// Honigwabengitter mit n Molekülen um die Mitte, alle mit phi = 0 (siehe oben).
export function createIce(n, box) {
  const s3 = Math.sqrt(3) / 2;
  const cells = [];
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
    const ax = 1.5 * (i + j);
    const ay = s3 * (i - j);
    cells.push([ax, ay, Math.hypot(ax - 0.5, ay)]);
  }
  cells.sort((a, b) => a[2] - b[2]);
  const x = new Float64Array(n);
  const y = new Float64Array(n);
  const phi = new Float64Array(n);
  const type = [];
  for (let k = 0; k < n / 2; k++) {
    const [ax, ay] = cells[k];
    x[2 * k] = ax - 0.5; y[2 * k] = ay; type.push('A');
    x[2 * k + 1] = ax - 1.5; y[2 * k + 1] = ay; type.push('B');
  }
  for (let i = 0; i < n; i++) { x[i] += 0.5; }
  const sites = Array.from({ length: n }, (_, i) => ({ x: x[i], y: y[i], type: type[i] }));
  return { n, x, y, phi, type, box, sites, assign: null, guide: 0, since: 0, T: 0.05, debt: 0 };
}

// Ein Zeitschritt h: Kräfte und Drehmomente aus Differenzen der Energie, dazu Zufallsstösse.
export function step(sys, h) {
  const { n, x, y, phi } = sys;
  const fx = new Float64Array(n);
  const fy = new Float64Array(n);
  const tq = new Float64Array(n);
  const e = 1e-3;
  for (let i = 0; i < n; i++) {
    const keep = [x[i], y[i], phi[i]];
    x[i] = keep[0] + e; const xp = energyOf(sys, i);
    x[i] = keep[0] - e; const xm = energyOf(sys, i);
    x[i] = keep[0];
    y[i] = keep[1] + e; const yp = energyOf(sys, i);
    y[i] = keep[1] - e; const ym = energyOf(sys, i);
    y[i] = keep[1];
    phi[i] = keep[2] + e; const pp = energyOf(sys, i);
    phi[i] = keep[2] - e; const pm = energyOf(sys, i);
    phi[i] = keep[2];
    fx[i] = -(xp - xm) / (2 * e);
    fy[i] = -(yp - ym) / (2 * e);
    tq[i] = -(pp - pm) / (2 * e);
  }
  // Sortenwechsel: Ein Molekül dreht ein Wasserstoffatom aus der Ebene heraus oder hinein
  // (Metropolis-Schritt). Das Wasserstoffatom in der Ebene bleibt, wo es ist.
  for (let k = 0; k < n * FLIP * h; k++) {
    const i = Math.floor(Math.random() * n);
    const before = energyOf(sys, i);
    const keep = [sys.type[i], phi[i]];
    const side = Math.random() < 0.5 ? 1 : -1;
    if (keep[0] === 'A') { sys.type[i] = 'B'; phi[i] = keep[1] + side * HALF; }
    else { sys.type[i] = 'A'; phi[i] = keep[1] - side * HALF; }
    const du = energyOf(sys, i) - before;
    if (du > 0 && Math.random() > Math.exp(-du / Math.max(sys.T, 1e-6))) {
      sys.type[i] = keep[0];
      phi[i] = keep[1];
    }
  }
  const kick = Math.sqrt(2 * MU * sys.T * h);
  const kickRot = Math.sqrt(2 * MU_ROT * sys.T * h);
  for (let i = 0; i < n; i++) {
    x[i] += MU * fx[i] * h + kick * gauss();
    y[i] += MU * fy[i] * h + kick * gauss();
    phi[i] = wrapAngle(phi[i] + MU_ROT * tq[i] * h + kickRot * gauss());
  }
}

export const H = 0.01;
export const RATE = 0.5; // Zeiteinheiten der Rechnung pro Sekunde Bildschirmzeit

export function advance(sys, dt) {
  sys.guide = Math.max(0, Math.min(1, (FREEZE - sys.T) / (FREEZE * 0.6)));
  sys.since -= dt;
  if (sys.guide > 0 && (!sys.assign || sys.since <= 0)) {
    assignSites(sys);
    sys.since = 0.5;
  }
  sys.debt += Math.min(dt, 0.1) * RATE;
  let steps = 0;
  while (sys.debt >= H && steps < 12) {
    step(sys, H);
    sys.debt -= H;
    steps++;
  }
  if (sys.debt > H) sys.debt = 0;
}

// Jedem Molekül einen Platz im Eisgitter zuteilen, so dass die Summe der Wege im Quadrat am
// kleinsten ist (ungarische Methode). Solche Wege kreuzen sich kaum, die Moleküle verkeilen sich
// nicht. Das Gitter liegt in der Mitte des Kastens.
function assignSites(sys) {
  const { n, x, y, sites } = sys;
  const cost = (i, k) => (x[i] - sites[k].x) ** 2 + (y[i] - sites[k].y) ** 2;
  // Kuhn-Munkres mit Potentialen, Zeilen = Moleküle, Spalten = Plätze, Zählung ab 1.
  const u = new Float64Array(n + 1);
  const v = new Float64Array(n + 1);
  const p = new Int32Array(n + 1);
  const way = new Int32Array(n + 1);
  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = new Float64Array(n + 1).fill(Infinity);
    const used = new Uint8Array(n + 1);
    do {
      used[j0] = 1;
      const i0 = p[j0];
      let delta = Infinity;
      let j1 = 0;
      for (let j = 1; j <= n; j++) {
        if (used[j]) continue;
        const cur = cost(i0 - 1, j - 1) - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (let j = 0; j <= n; j++) {
        if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
      }
      j0 = j1;
    } while (p[j0] !== 0);
    do {
      const j1 = way[j0];
      p[j0] = p[j1];
      j0 = j1;
    } while (j0);
  }
  const assign = new Int32Array(n);
  for (let j = 1; j <= n; j++) assign[p[j] - 1] = j - 1;
  sys.assign = assign;
}

// Alle Brücken: [Spender, Nummer des Wasserstoffs, Empfänger, Stärke 0…1].
export function bonds(sys) {
  const list = [];
  for (let i = 0; i < sys.n - 1; i++) for (let j = i + 1; j < sys.n; j++) pair(sys, i, j, list);
  return list;
}

function gauss() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}
