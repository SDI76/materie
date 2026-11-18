import * as THREE from 'three';
import { PSI_GLSL } from '../../physics/orbitals.js';

// Die Wolke wird in einem Würfel um den Ursprung gezeichnet; der Shader schickt pro Pixel
// einen Strahl durch die Einheitskugel (Szenenradius 1 = `extent` Bohr-Radien).
export const RAY_VERT = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const RAY_HEAD = /* glsl */ `
precision highp float;
uniform int uOrbital;
uniform float uExtent;
uniform float uNorm;
uniform float uTime;
uniform vec3 uColPos;
uniform vec3 uColNeg;
varying vec3 vWorld;
${PSI_GLSL}
float amp(vec3 p) { return psi(uOrbital, p * uExtent) * uNorm; }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
bool hitSphere(vec3 ro, vec3 rd, out float t0, out float t1) {
  float b = dot(ro, rd);
  float h = b * b - (dot(ro, ro) - 1.0);
  if (h < 0.0) return false;
  h = sqrt(h);
  t0 = max(-b - h, 0.0);
  t1 = -b + h;
  return t1 > t0;
}
`;

export function makeRayMesh(fragmentShader, uniforms) {
  const material = new THREE.ShaderMaterial({
    vertexShader: RAY_VERT,
    fragmentShader,
    uniforms: {
      uOrbital: { value: 0 },
      uExtent: { value: 1 },
      uNorm: { value: 1 },
      uTime: { value: 0 },
      uColPos: { value: new THREE.Color() },
      uColNeg: { value: new THREE.Color() },
      ...uniforms,
    },
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  });
  return new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.1, 2.1), material);
}

export function setOrbitalUniforms(material, index, orb) {
  material.uniforms.uOrbital.value = index;
  material.uniforms.uExtent.value = orb.extent;
  material.uniforms.uNorm.value = orb.norm;
}

// Der Kern ist stark vergrössert gezeichnet, sonst wäre er unsichtbar.
export function makeNucleus(color) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(0.011, 16, 16),
    new THREE.MeshBasicMaterial({ color }),
  );
}

export function disposeGroup(group) {
  group.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
}
