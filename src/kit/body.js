import * as THREE from 'three';
import { glow, color, billboard, withGain, POINT_SIZE } from './common.js';

// body: ausgedehnte Dinge wie Atom, Kern, Nukleon. radius in Szeneneinheiten.
// gain: Helligkeit von 0 bis 1 (Standard 1). Am Objekt: setGain(wert).
export function body({ look, color: c, radius, gain = 1 }) {
  return withGain(BUILD[look.id](c, radius), gain);
}

// Nebula: weiche Leuchtkugel mit Hof. Ein Quadrat zur Kamera; die Helligkeit folgt der Weglänge
// durch eine Kugel mit weichem Rand, dazu ein Hof bis zum Dreifachen des Radius.
const NEBULA_FRAG = /* glsl */ `
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  float r = length(vUv) * 3.0;               // in Radien
  float depth = sqrt(max(1.0 - r * r, 0.0)); // Weglänge durch die Kugel
  float limb = smoothstep(1.08, 0.7, r);
  float body = (0.06 + 0.2 * depth * depth) * limb;
  float halo = 0.07 * exp(-1.8 * (r - 0.8)) * smoothstep(0.7, 1.05, r);
  halo *= smoothstep(3.0, 1.5, r);
  vec3 hot = mix(uColor, vec3(1.0), 0.3);
  vec3 col = mix(uColor * 0.8, hot, depth * depth) * body + uColor * halo;
  gl_FragColor = vec4(col, 1.0);
}
`;

function nebula(c, radius) {
  return billboard(NEBULA_FRAG, { uSize: { value: radius * 3 }, uColor: color(c) });
}

// Sternenstaub: Kugel aus Punkten. Die Oberfläche liegt als gleichmässiges Fibonacci-Gitter,
// das Innere wird zur Mitte hin dichter, in der Mitte sitzt ein heller Kern.
const DUST_VERT = /* glsl */ `
uniform float uScale;
uniform float uSize;
attribute float aBright;
varying float vBright;
${POINT_SIZE}
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vBright = aBright;
  gl_PointSize = pointSize(uSize * (0.7 + 0.6 * aBright), mv);
}
`;

const DUST_FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vBright;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.25, r);
  gl_FragColor = vec4(uColor * a * vBright * 0.8, 1.0);
}
`;

const CORE_FRAG = /* glsl */ `
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  float r = length(vUv);
  float a = exp(-r * r * 60.0) * 0.9 + exp(-r * 9.0) * 0.18;
  a *= smoothstep(1.0, 0.6, r);
  gl_FragColor = vec4(mix(uColor, vec3(1.0), 0.25) * a, 1.0);
}
`;

function stardust(c, radius) {
  const n = Math.round(THREE.MathUtils.clamp(radius * 6000, 400, 2000));
  const shell = Math.round(n * 0.55);
  const pos = new Float32Array(n * 3);
  const bright = new Float32Array(n);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < shell; i++) {
    const y = 1 - (2 * (i + 0.5)) / shell;
    const s = Math.sqrt(1 - y * y);
    const phi = i * golden;
    pos.set([Math.cos(phi) * s * radius, y * radius, Math.sin(phi) * s * radius], i * 3);
    bright[i] = 0.55 + 0.25 * Math.random();
  }
  const v = new THREE.Vector3();
  for (let i = shell; i < n; i++) {
    // Abstand ~ u^2: zur Mitte hin dichter.
    const r = Math.random() ** 1.6 * radius * 0.95;
    v.randomDirection().multiplyScalar(r);
    pos.set([v.x, v.y, v.z], i * 3);
    bright[i] = 0.35 + 0.65 * (1 - r / radius);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aBright', new THREE.BufferAttribute(bright, 1));
  const points = new THREE.Points(geo, glow(DUST_VERT, DUST_FRAG, {
    uSize: { value: THREE.MathUtils.clamp(radius * 0.06, 0.004, 0.009) },
    uColor: color(c),
  }));
  const group = new THREE.Group();
  group.add(points, billboard(CORE_FRAG, { uSize: { value: radius * 0.9 }, uColor: color(c) }));
  return group;
}

// Hologramm: Glasschale mit Fresnel-Rand und Scanlinien über die Höhe. Die Rückseite leuchtet
// schwächer, so wirkt die Schale durchsichtig.
const HOLO_VERT = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;
varying float vY;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = -mv.xyz;
  vY = position.y;
  gl_Position = projectionMatrix * mv;
}
`;

const HOLO_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uTime;
uniform float uRadius;
varying vec3 vNormal;
varying vec3 vView;
varying float vY;
void main() {
  vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  float ndv = abs(dot(n, normalize(vView)));
  float rim = pow(1.0 - ndv, 2.6);
  float h = vY / uRadius;                     // -1 bis 1
  float k = h * 9.0 - uTime * 0.15;
  float scan = abs(fract(k) - 0.5);
  float lines = 1.0 - smoothstep(0.0, fwidth(k) * 1.3, scan);
  float sweep = exp(-abs(h - (fract(uTime * 0.12) * 2.6 - 1.3)) * 14.0);
  float side = gl_FrontFacing ? 1.0 : 0.3;
  float a = (0.008 + rim * 0.5 + lines * (0.1 + rim * 0.2) + sweep * (0.03 + rim * 0.3)) * side;
  gl_FragColor = vec4(uColor * a, 1.0);
}
`;

function hologram(c, radius) {
  const material = glow(HOLO_VERT, HOLO_FRAG, { uColor: color(c), uRadius: { value: radius } }, { side: THREE.DoubleSide });
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 40), material);
}

const BUILD = { nebula, stardust, hologram };
