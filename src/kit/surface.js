import * as THREE from 'three';
import { glow, color, withGain, POINT_SIZE } from './common.js';

// surface: Feld, Potential, Membran. Ein quadratisches Gitter in der x-z-Ebene mit Kantenlänge
// size und resolution × resolution Punkten. height(x, z, t) liefert die Höhe, gerechnet auf der CPU.
// gain: Helligkeit von 0 bis 1 (Standard 1).
// Am Objekt: update(t), in jedem Bild aufrufen, wenn sich die Fläche bewegt; setGain(wert).
// Der Rand blendet kreisförmig aus, damit die Fläche nicht wie ein abgeschnittenes Blatt wirkt.
export function surface({ look, color: c, size, resolution, height, gain = 1 }) {
  const geometry = new THREE.PlaneGeometry(size, size, resolution - 1, resolution - 1);
  geometry.rotateX(-Math.PI / 2);
  geometry.deleteAttribute('uv');
  const position = geometry.attributes.position;
  position.setUsage(THREE.DynamicDrawUsage);
  const xz = Float32Array.from({ length: position.count * 2 }, (_, k) => position.array[(k >> 1) * 3 + (k & 1 ? 2 : 0)]);

  const range = { value: 1e-3 };
  const uniforms = { uColor: color(c), uRange: range, uHalf: { value: size / 2 } };
  const object = BUILD[look.id](geometry, uniforms, resolution);
  object.frustumCulled = false;

  object.update = (t) => {
    const a = position.array;
    let max = 1e-3;
    for (let i = 0; i < position.count; i++) {
      const y = height(xz[i * 2], xz[i * 2 + 1], t);
      a[i * 3 + 1] = y;
      if (Math.abs(y) > max) max = Math.abs(y);
    }
    position.needsUpdate = true;
    // Der Farbbereich folgt der grössten Auslenkung, aber träge, damit nichts flackert.
    range.value = Math.max(max, range.value * 0.98);
    if (object.isMesh) gridNormals(a, geometry.attributes.normal, resolution, size / (resolution - 1));
  };
  object.update(0);
  return withGain(object, gain);
}

// Normalen aus den Höhenunterschieden zu den Nachbarpunkten. Viel schneller als
// computeVertexNormals, das bei resolution 96 länger als 8 ms braucht.
// Gitterpunkt (i, j) liegt bei Index j * n + i; x wächst mit i, z wächst mit j.
function gridNormals(pos, normal, n, step) {
  const out = normal.array;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      const l = i > 0 ? k - 1 : k;
      const r = i < n - 1 ? k + 1 : k;
      const d = j > 0 ? k - n : k;
      const u = j < n - 1 ? k + n : k;
      const dx = (pos[r * 3 + 1] - pos[l * 3 + 1]) / ((r - l) * step);
      const dz = (pos[u * 3 + 1] - pos[d * 3 + 1]) / (((u - d) / n) * step);
      const len = Math.hypot(dx, 1, dz);
      out[k * 3] = -dx / len;
      out[k * 3 + 1] = 1 / len;
      out[k * 3 + 2] = -dz / len;
    }
  }
  normal.needsUpdate = true;
}

// Höhe relativ zur grössten Auslenkung und kreisförmige Randblende, für alle Looks gleich.
const VERT_HEAD = /* glsl */ `
uniform float uRange;
uniform float uHalf;
varying float vH;
varying float vFade;
void surfaceVaryings() {
  vH = position.y / uRange;
  vFade = smoothstep(1.0, 0.72, length(position.xz) / uHalf);
}
`;

// Nebula: glatte, leuchtende Fläche. Berge leuchten heller und heisser, flache Stellen
// bleiben ein schwacher Schleier, schräg gesehene Flanken glänzen.
const NEBULA_VERT = /* glsl */ `
${VERT_HEAD}
varying vec3 vNormal;
varying vec3 vView;
void main() {
  surfaceVaryings();
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

const NEBULA_FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vH;
varying float vFade;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  float ndv = abs(dot(normalize(vNormal), normalize(vView)));
  float rim = pow(1.0 - ndv, 3.0);
  float up = max(vH, 0.0);
  float down = max(-vH, 0.0);
  vec3 deep = uColor * vec3(0.45, 0.4, 0.9);
  vec3 col = mix(uColor, mix(uColor, vec3(1.0), 0.35), up * up);
  float a = 0.06 + 0.4 * up * up + 0.1 * up + 0.04 * down + 0.22 * rim;
  vec3 c = mix(deep, col, smoothstep(-0.2, 0.3, vH));
  gl_FragColor = vec4(c * a * vFade, 1.0);
}
`;

function nebula(geometry, uniforms) {
  return new THREE.Mesh(geometry, glow(NEBULA_VERT, NEBULA_FRAG, uniforms, { side: THREE.DoubleSide }));
}

// Sternenstaub: Punktraster auf den Gitterpunkten.
const DUST_VERT = /* glsl */ `
${VERT_HEAD}
uniform float uScale;
${POINT_SIZE}
void main() {
  surfaceVaryings();
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = pointSize(0.0075 * (1.0 + 0.6 * abs(vH)), mv);
}
`;

const DUST_FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vH;
varying float vFade;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.4, r);
  float b = 0.22 + 0.9 * abs(vH);
  gl_FragColor = vec4(uColor * a * b * vFade, 1.0);
}
`;

function stardust(geometry, uniforms) {
  geometry.setIndex(null); // sonst zeichnet jedes Dreieck seine Ecken erneut
  return new THREE.Points(geometry, glow(DUST_VERT, DUST_FRAG, uniforms));
}

// Hologramm: Drahtgitter. Bei feinen Gittern nur jede zweite oder dritte Linie, damit es nicht
// zu einer Fläche verschwimmt; entlang der Linien bleibt die volle Auflösung. Eine helle Linie
// tastet die Fläche langsam ab.
const WIRE_VERT = /* glsl */ `
${VERT_HEAD}
varying float vX;
void main() {
  surfaceVaryings();
  vX = position.x / uHalf;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const WIRE_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uTime;
varying float vH;
varying float vFade;
varying float vX;
void main() {
  // Die Abtastlinie hebt das Gitter nur leicht an; auf einer flachen Fläche (vH = 0) wäre sie
  // sonst das hellste im Bild.
  float sweep = exp(-abs(vX - (fract(uTime * 0.12) * 2.6 - 1.3)) * 12.0);
  float b = 0.22 + 0.75 * abs(vH) + 0.2 * sweep;
  gl_FragColor = vec4(uColor * b * vFade, 1.0);
}
`;

function hologram(geometry, uniforms, resolution) {
  const step = Math.max(1, Math.ceil(resolution / 40));
  const index = [];
  const at = (i, j) => j * resolution + i;
  for (let j = 0; j < resolution; j += step) {
    for (let i = 0; i < resolution - 1; i++) index.push(at(i, j), at(i + 1, j), at(j, i), at(j, i + 1));
  }
  geometry.setIndex(index);
  return new THREE.LineSegments(geometry, glow(WIRE_VERT, WIRE_FRAG, uniforms));
}

const BUILD = { nebula, stardust, hologram };
