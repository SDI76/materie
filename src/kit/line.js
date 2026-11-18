import * as THREE from 'three';
import { glow, color, withGain, POINT_SIZE } from './common.js';

// line: Bahn, Spur, Bindung, Feldlinie. points: Liste von THREE.Vector3.
// smooth: true (Standard) legt eine weiche Kurve durch alle Punkte; false verbindet sie gerade,
//   mit scharfen Ecken.
// width: Faktor auf die Breite (Standard 1). Nebula und Sternenstaub haben eine Breite; die
//   Hologramm-Linie ist immer ein Pixel breit (WebGL zeichnet Linien nicht breiter).
// gain: Helligkeit von 0 bis 1 (Standard 1).
// Am Objekt: setProgress(0…1) zeichnet nur den Anfang, für Spuren; setGain(wert).
export function line({ look, color: c, points, closed = false, smooth = true, width = 1, gain = 1 }) {
  const curve = new THREE.CatmullRomCurve3(smooth ? points : straight(points, closed), closed, 'centripetal');
  const object = BUILD[look.id](curve, c, width, smooth);
  object.setProgress = (p) => { object.userData.progress.value = p; };
  return withGain(object, gain);
}

// Punkte für einen Kreis um den Ursprung, für line({ closed: true }).
// plane: 'xz' (waagrecht, Standard) oder 'xy' (zur Kamera).
export function circle(radius, plane = 'xz', segments = 96) {
  const points = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const c = Math.cos(a) * radius;
    const s = Math.sin(a) * radius;
    points.push(plane === 'xz' ? new THREE.Vector3(c, 0, s) : new THREE.Vector3(c, s, 0));
  }
  return points;
}

// Gerade Kanten für smooth: false. Die Kurve bleibt eine Catmull-Rom-Kurve wie bei smooth: true,
// bekommt aber auf jeder Kante gleichmässig verteilte Zwischenpunkte (höchstens 0,05
// Szeneneinheiten auseinander, und mindestens 12, solange ein Stück dabei nicht kürzer als 0,004
// wird). Auf geraden Stücken bleibt sie damit gerade, die Ecke rundet sich nur innerhalb des
// letzten Zwischenstücks. Dichte Polygonzüge (Spuren mit Kanten unter 0,05) bleiben so schlank.
function straight(points, closed) {
  const out = [];
  const edges = closed ? points.length : points.length - 1;
  for (let i = 0; i < edges; i++) {
    const p = points[i];
    const q = points[(i + 1) % points.length];
    const d = p.distanceTo(q);
    const n = Math.max(1, Math.min(12, Math.ceil(d / 0.004)), Math.ceil(d / 0.05 - 1e-6));
    for (let k = 0; k < n; k++) out.push(p.clone().lerp(q, k / n));
  }
  if (!closed) out.push(points.at(-1).clone());
  return out;
}

// Nebula: weicher Leuchtschlauch aus zwei Röhren, einer dünnen hellen und einer weiten,
// schwachen. Der Rand blendet über den Winkel zur Blickrichtung aus, der Bloom macht den Schlauch.
const TUBE_VERT = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;
varying float vU;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = -mv.xyz;
  vU = uv.x;
  gl_Position = projectionMatrix * mv;
}
`;

const TUBE_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uProgress;
uniform float uPower;
uniform float uStrength;
varying vec3 vNormal;
varying vec3 vView;
varying float vU;
void main() {
  if (vU > uProgress) discard;
  float ndv = abs(dot(normalize(vNormal), normalize(vView)));
  float head = uProgress < 1.0 ? 1.0 + 1.5 * smoothstep(uProgress - 0.04, uProgress, vU) : 1.0;
  vec3 col = mix(uColor, vec3(1.0), 0.25 * ndv * ndv);
  gl_FragColor = vec4(col * pow(ndv, uPower) * uStrength * head, 1.0);
}
`;

// Gerade Linien (smooth: false) sind schon in kurze Stücke geteilt (straight). Die Röhre folgt
// dort dem Polygonzug selbst und hat ihre Ringe genau auf seinen Punkten: Die Ecken bleiben scharf,
// die Kanten gerade, und es braucht nur ein bis zwei Röhrenstücke pro Punkt. Sechs wie bei weichen
// Kurven machten den Neuaufbau vieler Spuren langsam.
function nebula(curve, c, width, smooth) {
  let segments = Math.min(1600, Math.max(64, curve.points.length * 6));
  if (!smooth) {
    curve = new Polyline(curve.points, curve.closed);
    segments = curve.edges * Math.max(1, Math.ceil(64 / curve.edges));
    if (segments > 1600) segments = Math.min(1600, curve.edges);
  }
  const progress = { value: 1 };
  const group = new THREE.Group();
  for (const [radius, power, strength] of [[0.006, 1.5, 0.9], [0.026, 3.0, 0.13]]) {
    const geo = new THREE.TubeGeometry(curve, segments, radius * width, 12, curve.closed);
    group.add(new THREE.Mesh(geo, glow(TUBE_VERT, TUBE_FRAG, {
      uColor: color(c), uProgress: progress, uPower: { value: power }, uStrength: { value: strength },
    })));
  }
  group.userData.progress = progress;
  return group;
}

// Polygonzug als Kurve für TubeGeometry: t läuft gleichmässig über die Punkte, nicht über die
// Länge, damit jeder Ring der Röhre auf einem Punkt liegt (die Punkte aus straight liegen auf
// jeder Kante ohnehin gleichmässig).
class Polyline extends THREE.Curve {
  constructor(points, closed) {
    super();
    this.points = points;
    this.closed = closed;
    this.edges = closed ? points.length : points.length - 1;
  }

  getPoint(t, target = new THREE.Vector3()) {
    const x = Math.min(Math.max(t, 0), 1) * this.edges;
    const i = Math.min(Math.floor(x), this.edges - 1);
    return target.copy(this.points[i]).lerp(this.points[(i + 1) % this.points.length], x - i);
  }

  getPointAt(u, target) { return this.getPoint(u, target); }

  getTangentAt(u, target) { return this.getTangent(u, target); }
}

// Sternenstaub: Perlenkette aus Punkten in gleichen Abständen entlang der Kurve.
const PEARL_VERT = /* glsl */ `
uniform float uScale;
uniform float uSize;
uniform float uProgress;
attribute float aU;
attribute float aBig;
varying float vA;
${POINT_SIZE}
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = pointSize(uSize * (1.0 + 0.5 * aBig), mv);
  float head = uProgress < 1.0 ? 1.0 + 2.0 * smoothstep(uProgress - 0.03, uProgress, aU) : 1.0;
  vA = aU > uProgress ? 0.0 : (0.55 + 0.45 * aBig) * head;
}
`;

const PEARL_FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vA;
void main() {
  if (vA <= 0.0) discard;
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.45, r);
  gl_FragColor = vec4(uColor * a * vA * 0.85, 1.0);
}
`;

function stardust(curve, c, width) {
  const n = Math.max(8, Math.round(curve.getLength() / 0.022));
  const pts = curve.getSpacedPoints(curve.closed ? n : n - 1).slice(0, n);
  const pos = new Float32Array(n * 3);
  const u = new Float32Array(n);
  const big = new Float32Array(n);
  pts.forEach((p, i) => {
    pos.set([p.x, p.y, p.z], i * 3);
    u[i] = i / (curve.closed ? n : n - 1);
    big[i] = i % 5 === 0 ? 1 : 0;
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aU', new THREE.BufferAttribute(u, 1));
  geo.setAttribute('aBig', new THREE.BufferAttribute(big, 1));
  const progress = { value: 1 };
  const object = new THREE.Points(geo, glow(PEARL_VERT, PEARL_FRAG, {
    uColor: color(c), uSize: { value: 0.011 * width }, uProgress: progress,
  }));
  object.userData.progress = progress;
  return object;
}

// Hologramm: dünne scharfe Linie, auf der ein heller Strich läuft.
const DASH_VERT = /* glsl */ `
attribute float aU;
attribute float aS;
varying float vU;
varying float vS;
void main() {
  vU = aU;
  vS = aS;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const DASH_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uProgress;
uniform float uTime;
varying float vU;
varying float vS;
void main() {
  if (vU > uProgress) discard;
  float dash = smoothstep(0.75, 0.97, fract(vS * 1.6 - uTime * 0.45));
  float head = uProgress < 1.0 ? smoothstep(uProgress - 0.02, uProgress, vU) : 0.0;
  gl_FragColor = vec4(uColor * (0.45 + 0.9 * dash + head), 1.0);
}
`;

function hologram(curve, c) {
  const n = Math.min(4000, Math.max(64, curve.points.length * 8));
  const pts = curve.getSpacedPoints(n);
  const length = curve.getLength();
  const u = new Float32Array(n + 1);
  const s = new Float32Array(n + 1);
  for (let i = 0; i <= n; i++) {
    u[i] = i / n;
    s[i] = u[i] * length;
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  geo.setAttribute('aU', new THREE.BufferAttribute(u, 1));
  geo.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const progress = { value: 1 };
  const object = new THREE.Line(geo, glow(DASH_VERT, DASH_FRAG, { uColor: color(c), uProgress: progress }));
  object.userData.progress = progress;
  return object;
}

const BUILD = { nebula, stardust, hologram };
