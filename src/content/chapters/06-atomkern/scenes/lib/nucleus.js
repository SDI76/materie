import * as THREE from 'three';
import { body } from '../../../../../kit/index.js';

// Atomkerne aus einzelnen Nukleonen, geteilt von den Szenen des Kapitels 6.
// Längen in Femtometern (fm); die Szene rechnet mit «scale» in Szeneneinheiten pro fm um.

export const R0 = 1.2; // fm, aus FAKTEN.md
export const radiusOf = (A) => R0 * Math.cbrt(A);

// Sichtbarer Radius eines Nukleons (Proton-Ladungsradius 0,84 fm, FAKTEN.md).
export const NUCLEON_RADIUS = 0.84;

// Mittlerer Abstand der Nukleonen bei der Dichte, die R = 1,2 fm · A^(1/3) ergibt: Jedes Nukleon
// hat das Volumen 4/3 π (1,2 fm)³ = 7,2 fm³, also rund 1,9 fm Abstand. Etwas weniger als Mindestabstand,
// damit die Packung in die Kugel passt.
const SPACING = 1.8;

const packs = new Map();

// Zufällige dichte Packung von A Punkten in der Kugel mit dem Radius nach der Formel, in fm.
// Erst zufällig verteilt, dann so lange auseinandergeschoben, bis kaum zwei Punkte näher als
// SPACING liegen. Das Ergebnis bleibt pro Schlüssel gespeichert, damit ein Kern bei einem
// Look-Wechsel gleich aussieht.
export function pack(A, key = `A${A}`) {
  if (packs.has(key)) return packs.get(key);
  const R = radiusOf(A);
  const bound = Math.max(0.01, R - 0.55); // Mittelpunkte bleiben etwas innerhalb des Radius
  const p = [];
  const v = new THREE.Vector3();
  for (let i = 0; i < A; i++) {
    v.randomDirection().multiplyScalar(bound * Math.cbrt(Math.random()));
    p.push(v.clone());
  }
  if (A === 1) p[0].set(0, 0, 0);
  const d = new THREE.Vector3();
  for (let it = 0; it < 90; it++) {
    for (let i = 0; i < A; i++) {
      for (let j = i + 1; j < A; j++) {
        d.subVectors(p[j], p[i]);
        const dist = d.length();
        if (dist >= SPACING) continue;
        if (dist < 1e-6) d.randomDirection();
        else d.divideScalar(dist);
        const push = (SPACING - dist) * 0.3;
        p[i].addScaledVector(d, -push);
        p[j].addScaledVector(d, push);
      }
    }
    for (const q of p) if (q.length() > bound) q.setLength(bound);
  }
  // Schwerpunkt in die Mitte
  const c = new THREE.Vector3();
  for (const q of p) c.add(q);
  c.divideScalar(A);
  for (const q of p) q.sub(c);
  packs.set(key, p);
  return p;
}

// Welche der A Plätze Protonen sind: zufällig gemischt, pro Schlüssel gespeichert.
const roles = new Map();
export function protonMask(Z, N, key = `Z${Z}N${N}`) {
  if (roles.has(key)) return roles.get(key);
  const mask = [...Array(Z).fill(true), ...Array(N).fill(false)];
  for (let i = mask.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mask[i], mask[j]] = [mask[j], mask[i]];
  }
  roles.set(key, mask);
  return mask;
}

// Färbt einen Baustein um: Alle Bausteine haben die Farbe als uColor in ihren Materialien.
export function tint(object, value) {
  object.traverse((o) => {
    for (const m of [o.material].flat()) m?.uniforms?.uColor?.value.set(value);
  });
}

// Grundhelligkeit eines Nukleons nach Look und Grösse des Kerns. Alle Bausteine leuchten additiv;
// in grossen Kernen liegen viele hintereinander und würden sonst zu einem hellen Fleck.
export function nucleonGain(look, A) {
  const k = { nebula: 1.45, stardust: 1, hologram: 1 }[look.id];
  return k * THREE.MathUtils.clamp(1.25 - 0.17 * Math.log10(A) * 2, 0.55, 1);
}

// Gezeichneter Radius eines Nukleons relativ zu 0,84 fm. Nebula zeichnet um jede Kugel einen Hof bis
// zum dreifachen Radius. Mit 0,52 (Paket 19) wirkte der Kern dort wie ein lockerer Haufen kleiner
// Punkte; mit 0,92 ist er so dicht gefüllt wie in den anderen Looks. Einzeln erkennbar bleiben die
// Nukleonen, weil die hintere Hälfte stark abgedunkelt ist (DEPTH) und nucleonGain in Nebula
// niedriger liegt als vorher (1,45 statt 1,7).
const SIZE = { nebula: 0.92, stardust: 0.95, hologram: 0.85 };
// Helligkeit der hintersten Nukleonen und wie schnell sie nach hinten abfällt.
const DEPTH = { nebula: { floor: 0.015, steep: 2.0 }, stardust: { floor: 0.1, steep: 1.2 }, hologram: { floor: 0.12, steep: 1 } };

// Helligkeit der Neutronen relativ zu den Protonen. In Sternenstaub ist die Farbe neutral ein
// helles Graublau; gleich hell wie die Protonen wirkt sie fast weiss, und die Neutronen gehen
// zwischen den Protonen unter. Etwas dunkler bleiben sie als graue Kugeln erkennbar.
const NEUTRON = { nebula: 1, stardust: 0.6, hologram: 1 };

// Ein Kern aus Z Protonen und N Neutronen. scale: Szeneneinheiten pro fm.
// Am Objekt: nucleons (Liste mit { object, proton, home }), shade(camera) setzt die Helligkeit
// nach der Tiefe: vorn hell, hinten gedämpft, damit man die einzelnen Nukleonen erkennt.
export function nucleus({ look, colors, Z, N, scale, key, gain }) {
  const A = Z + N;
  const places = pack(A, key ? `${key}-pack` : undefined);
  const mask = protonMask(Z, N, key ? `${key}-mask` : undefined);
  const group = new THREE.Group();
  const base = gain ?? nucleonGain(look, A);
  group.nucleons = places.map((q, i) => {
    const proton = mask[i];
    const object = body({ look, color: proton ? colors.pos : colors.neutral, radius: NUCLEON_RADIUS * SIZE[look.id] * scale });
    object.position.copy(q).multiplyScalar(scale);
    group.add(object);
    return { object, proton, home: object.position.clone(), gain: proton ? base : base * NEUTRON[look.id] };
  });
  group.radius = radiusOf(A) * scale;
  // In kleinen Kernen liegen kaum Nukleonen hintereinander. Nebula dunkelt die hinteren sonst so
  // stark ab, dass von Helium-4 oder Kohlenstoff-12 nur zwei, drei Flecken bleiben.
  const depth = DEPTH[look.id];
  group.depth = look.id === 'nebula' ? { ...depth, floor: Math.max(depth.floor, Math.min(0.5, 3 / A)) } : depth;
  group.shade = (camera, factor = 1) => shade(group, camera, factor);
  return group;
}

const world = new THREE.Vector3();
const center = new THREE.Vector3();
// Helligkeit nach der Tiefe: vorderste Nukleonen voll, hinterste je nach Look auf 1,5 bis 12 Prozent.
// Gemessen wird die Tiefe längs der Blickrichtung, damit Nukleonen, die seitlich wegfliegen, nicht
// dunkler werden.
export function shade(group, camera, factor = 1) {
  const view = camera.matrixWorldInverse;
  group.getWorldPosition(center).applyMatrix4(view);
  const s = group.getWorldScale(world).x;
  const r = Math.max(group.radius * s, 1e-4);
  for (const n of group.nucleons) {
    n.object.getWorldPosition(world).applyMatrix4(view);
    const rel = THREE.MathUtils.clamp((center.z - world.z) / r, -1, 1); // −1 vorn, +1 hinten
    const t = Math.min(1, ((rel + 1) / 2) * group.depth.steep); // 0 vorn, 1 hinten
    n.object.setGain(n.gain * factor * (1 - (1 - group.depth.floor) * t * t * (3 - 2 * t)));
  }
}
