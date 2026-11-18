import * as THREE from 'three';
import { reducedMotion } from '../../ui.js';
import { psi } from '../../physics/orbitals.js';
import { makeNucleus, disposeGroup } from './shared.js';

// Look B: jeder Punkt ist eine gedachte Ortsmessung des Elektrons, gezogen aus |psi|^2.
// Die Punkte entstehen nach und nach, so baut sich die Wolke aus Einzelmessungen auf.
const COUNT = 170000;

const VERT = /* glsl */ `
attribute float aSign;
attribute float aSeed;
uniform float uTime;
uniform float uSize;
uniform float uScale;
varying float vSign;
varying float vGlow;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vSign = aSign;
  vGlow = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed * 1.8) + aSeed * 50.0);
  gl_PointSize = max(uSize * (0.6 + aSeed * 0.9) * uScale / -mv.z, 1.0);
}
`;

const FRAG = /* glsl */ `
uniform vec3 uColPos;
uniform vec3 uColNeg;
uniform float uAlpha;
varying float vSign;
varying float vGlow;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.0, r);
  vec3 col = vSign > 0.0 ? uColPos : uColNeg;
  gl_FragColor = vec4(col * a * a * vGlow * uAlpha, 1.0);
}
`;

export function createStardust(colors) {
  const group = new THREE.Group();
  const positions = new Float32Array(COUNT * 3);
  const signs = new Float32Array(COUNT);
  const seeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) seeds[i] = Math.random();

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSign', new THREE.BufferAttribute(signs, 1));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.1);
  geometry.setDrawRange(0, 0);

  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: 0.0042 },
      uScale: { value: 1 },
      uAlpha: { value: 0.13 },
      uColPos: { value: new THREE.Color(colors.pos) },
      uColNeg: { value: new THREE.Color(colors.neg) },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  });
  group.add(new THREE.Points(geometry, material), makeNucleus(colors.nucleus));

  let orbitalIndex = 0;
  let orbital = null;
  let filled = 0;

  // Verwerfungsmethode: Richtung und Abstand gleichverteilt ziehen (Dichte ~ 1/r^2 im Raum),
  // dann mit Wahrscheinlichkeit ~ |psi|^2 * r^2 behalten. Ergibt Punkte verteilt nach |psi|^2.
  function measure(budgetMs, maxNew) {
    const R = orbital.extent;
    const start = performance.now();
    const target = Math.min(COUNT, filled + maxNew);
    while (filled < target) {
      for (let tries = 0; tries < 4000 && filled < target; tries++) {
        const r = Math.random() * R;
        const c = Math.random() * 2 - 1;
        const s = Math.sqrt(1 - c * c);
        const phi = Math.random() * Math.PI * 2;
        const x = r * s * Math.cos(phi);
        const y = r * c;
        const z = r * s * Math.sin(phi);
        const a = psi(orbitalIndex, x, y, z);
        if (Math.random() * orbital.maxRadial < a * a * r * r) {
          positions.set([x / R, y / R, z / R], filled * 3);
          signs[filled] = a > 0 ? 1 : -1;
          filled++;
        }
      }
      if (performance.now() - start > budgetMs) break;
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.aSign.needsUpdate = true;
    geometry.setDrawRange(0, filled);
  }

  return {
    group,
    pixelRatio: 2,
    bloom: { strength: 0.4, radius: 0.5, threshold: 0.25 },
    setOrbital: (i, orb) => { orbitalIndex = i; orbital = orb; filled = 0; },
    update: (t, dt, stage) => {
      const { renderer, camera } = stage;
      material.uniforms.uTime.value = reducedMotion.matches ? 0 : t;
      const h = renderer.getDrawingBufferSize(new THREE.Vector2()).y;
      material.uniforms.uScale.value = h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
      if (filled < COUNT) measure(7, COUNT / 220);
    },
    dispose: () => disposeGroup(group),
    get measured() { return filled; },
  };
}
