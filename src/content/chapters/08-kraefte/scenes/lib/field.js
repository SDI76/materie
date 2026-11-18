import * as THREE from 'three';
import { line, dispose } from '../../../../../kit/index.js';

// Feldlinien von Punktladungen in der Ebene z = 0, für die Szenen «elektromagnetismus» und
// «starke-kraft» (elektrischer Vergleich). charges: [{ x, y, q }], q = +1 oder −1.
// Die Linien starten an den positiven Ladungen und laufen in Feldrichtung; gibt es keine
// positive, starten sie an den negativen und laufen gegen die Feldrichtung. Eine Linie endet an
// einer anderen Ladung oder am Rand des Bereichs box = [halbe Breite, halbe Höhe].

const STEP = 0.012;
const MAX_STEPS = 600;
const NEAR = 0.05; // so nah an einer Ladung endet die Linie

function field(charges, x, y) {
  let ex = 0;
  let ey = 0;
  for (const c of charges) {
    const dx = x - c.x;
    const dy = y - c.y;
    const r2 = dx * dx + dy * dy + 1e-6;
    const k = c.q / (r2 * Math.sqrt(r2));
    ex += k * dx;
    ey += k * dy;
  }
  return [ex, ey];
}

// Eine Linie ab (x, y), sign = +1 in Feldrichtung, −1 dagegen. Gibt Punkte zurück.
function trace(charges, x, y, sign, box, from) {
  const pts = [new THREE.Vector3(x, y, 0)];
  for (let i = 0; i < MAX_STEPS; i++) {
    // Mittelpunktregel mit fester Schrittlänge
    let [ex, ey] = field(charges, x, y);
    let n = Math.hypot(ex, ey) || 1;
    const mx = x + (sign * ex / n) * STEP * 0.5;
    const my = y + (sign * ey / n) * STEP * 0.5;
    [ex, ey] = field(charges, mx, my);
    n = Math.hypot(ex, ey) || 1;
    x += (sign * ex / n) * STEP;
    y += (sign * ey / n) * STEP;
    if (Math.abs(x) > box[0] || Math.abs(y) > box[1]) break;
    if (i % 3 === 2) pts.push(new THREE.Vector3(x, y, 0));
    const hit = charges.find((c) => c !== from && Math.hypot(x - c.x, y - c.y) < NEAR);
    if (hit) {
      pts.push(new THREE.Vector3(hit.x, hit.y, 0));
      break;
    }
  }
  return pts;
}

// Alle Linien als Punktlisten. perCharge: Zahl der Linien pro Startladung.
export function fieldLines(charges, box, perCharge = 14) {
  const plus = charges.filter((c) => c.q > 0);
  const starts = plus.length ? plus : charges;
  const sign = plus.length ? 1 : -1;
  const lines = [];
  for (const c of starts) {
    for (let i = 0; i < perCharge; i++) {
      const a = ((i + 0.5) / perCharge) * Math.PI * 2;
      const pts = trace(charges, c.x + Math.cos(a) * NEAR, c.y + Math.sin(a) * NEAR, sign, box, c);
      if (pts.length > 3) lines.push(pts);
    }
  }
  return lines;
}

// Gruppe mit Feldlinien, die sich neu zeichnen lässt. set(charges) merkt sich einen neuen Stand;
// update() in jedem Bild baut die Linien neu, höchstens alle 70 ms (beim Ziehen). Der erste Stand
// wird sofort gebaut.
export function fieldGroup({ look, color, box, perCharge, gain, width = 0.7 }) {
  const group = new THREE.Group();
  let pending = null;
  let last = -Infinity;
  function build() {
    for (const child of [...group.children]) dispose(child);
    for (const points of fieldLines(pending, box, perCharge)) {
      group.add(line({ look, color, points, width, gain }));
    }
    pending = null;
    last = performance.now();
  }
  group.set = (charges) => {
    pending = charges.map((c) => ({ ...c }));
    if (last === -Infinity) build();
    return group;
  };
  group.update = () => {
    if (pending && performance.now() - last >= 70) build();
  };
  return group;
}
