import * as THREE from 'three';
import { reducedMotion } from '../../ui.js';
import { RAY_HEAD, makeRayMesh, setOrbitalUniforms, makeNucleus, disposeGroup } from './shared.js';

// Look A: weiche, leuchtende Wahrscheinlichkeitswolke. Helligkeit = |psi|^2, Farbe = Vorzeichen.
const FRAG = /* glsl */ `
${RAY_HEAD}
void main() {
  vec3 ro = cameraPosition;
  vec3 rd = normalize(vWorld - cameraPosition);
  float t0, t1;
  if (!hitSphere(ro, rd, t0, t1)) discard;

  const int N = 110;
  float dt = (t1 - t0) / float(N);
  float jitter = hash(gl_FragCoord.xy + fract(uTime) * 61.0);
  vec3 acc = vec3(0.0);
  float trans = 1.0;
  for (int i = 0; i < N; i++) {
    vec3 p = ro + rd * (t0 + (float(i) + jitter) * dt);
    float a = amp(p);
    float d = a * a;
    // Farbverlauf mit der Dichte: tiefer Rand, satte Mitte, heisser Kern.
    vec3 col = a > 0.0
      ? mix(vec3(0.42, 0.08, 1.0), uColPos, smoothstep(0.0, 0.1, d))
      : mix(vec3(0.08, 0.1, 0.9), uColNeg, smoothstep(0.0, 0.1, d));
    vec3 hot = a > 0.0 ? vec3(1.0, 0.86, 0.72) : vec3(0.75, 0.95, 1.0);
    col = mix(col, hot, smoothstep(0.35, 1.0, d) * 0.6);
    float edge = smoothstep(1.0, 0.82, length(p));
    float s = (pow(d, 0.6) * 1.1 + d * 2.4) * edge * dt;
    acc += trans * col * s;
    trans *= exp(-s * 0.9);
  }
  gl_FragColor = vec4(acc, 1.0);
}
`;

export function createNebula(colors) {
  const group = new THREE.Group();
  const cloud = makeRayMesh(FRAG);
  cloud.material.uniforms.uColPos.value.set(colors.pos);
  cloud.material.uniforms.uColNeg.value.set(colors.neg);
  group.add(cloud, makeNucleus(colors.nucleus));

  // Ferner Staub für Tiefe.
  const n = 1400;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(6 + Math.random() * 14);
    pos.set([v.x, v.y, v.z], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  group.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: '#8f7dff', size: 0.035, transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false,
  })));

  return {
    group,
    pixelRatio: 1, // die Wolke ist weich, volle Auflösung bringt nichts
    bloom: { strength: 0.75, radius: 0.85, threshold: 0.12 },
    setOrbital: (i, orb) => setOrbitalUniforms(cloud.material, i, orb),
    update: (t) => { cloud.material.uniforms.uTime.value = reducedMotion.matches ? 0 : t; },
    dispose: () => disposeGroup(group),
  };
}
