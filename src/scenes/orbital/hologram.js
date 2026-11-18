import * as THREE from 'three';
import { reducedMotion } from '../../ui.js';
import { RAY_HEAD, makeRayMesh, setOrbitalUniforms, makeNucleus, disposeGroup } from './shared.js';

// Look C: Schalen gleicher Aufenthaltswahrscheinlichkeit (wie Höhenlinien), als Glas-Hologramm.
const FRAG = /* glsl */ `
${RAY_HEAD}
float field(vec3 p) { float a = amp(p); return log(a * a + 1e-12); }
vec3 gradient(vec3 p) {
  vec2 e = vec2(0.004, 0.0);
  return vec3(
    field(p + e.xyy) - field(p - e.xyy),
    field(p + e.yxy) - field(p - e.yxy),
    field(p + e.yyx) - field(p - e.yyx));
}
void main() {
  vec3 ro = cameraPosition;
  vec3 rd = normalize(vWorld - cameraPosition);
  float t0, t1;
  if (!hitSphere(ro, rd, t0, t1)) discard;

  // Schalen bei 40 %, 8 % und 1,5 % der maximalen Dichte.
  float levels[3];
  levels[0] = log(0.4); levels[1] = log(0.08); levels[2] = log(0.015);

  const int N = 150;
  float dt = (t1 - t0) / float(N);
  float jitter = hash(gl_FragCoord.xy) * 0.5;
  vec3 acc = vec3(0.0);
  float prev = field(ro + rd * (t0 + jitter * dt));
  for (int i = 1; i <= N; i++) {
    float t = t0 + (float(i) + jitter) * dt;
    vec3 p = ro + rd * t;
    float a = amp(p);
    float d = a * a;
    float cur = log(d + 1e-12);
    vec3 col = a > 0.0 ? uColPos : uColNeg;
    for (int k = 0; k < 3; k++) {
      float lv = levels[k];
      if ((prev - lv) * (cur - lv) < 0.0) {
        float f = (lv - prev) / (cur - prev);
        vec3 hp = ro + rd * (t - dt + f * dt);
        if (length(hp) < 0.98) {
          vec3 n = normalize(gradient(hp));
          float rim = pow(1.0 - abs(dot(n, rd)), 2.2);
          float lines = 0.45 + 0.55 * smoothstep(0.35, 0.5, abs(fract(hp.y * 26.0 - uTime * 0.12) - 0.5));
          vec3 hc = amp(hp) > 0.0 ? uColPos : uColNeg;
          float weight = k == 0 ? 1.0 : (k == 1 ? 0.6 : 0.34);
          acc += hc * (0.035 + rim * 0.85) * lines * weight;
        }
      }
    }
    acc += col * pow(d, 0.8) * 0.9 * dt;
    prev = cur;
  }
  gl_FragColor = vec4(acc, 1.0);
}
`;

function makeStage(color) {
  const pts = [];
  const y = -1.05;
  for (let ring = 1; ring <= 5; ring++) {
    const r = ring * 0.2;
    for (let s = 0; s < 96; s++) {
      const a0 = (s / 96) * Math.PI * 2;
      const a1 = ((s + 1) / 96) * Math.PI * 2;
      pts.push(Math.cos(a0) * r, y, Math.sin(a0) * r, Math.cos(a1) * r, y, Math.sin(a1) * r);
    }
  }
  for (let s = 0; s < 12; s++) {
    const a = (s / 12) * Math.PI * 2;
    pts.push(Math.cos(a) * 0.2, y, Math.sin(a) * 0.2, Math.cos(a), y, Math.sin(a));
  }
  pts.push(0, y, 0, 0, 1.05, 0);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
    color, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
}

export function createHologram(colors) {
  const group = new THREE.Group();
  const shells = makeRayMesh(FRAG);
  shells.material.uniforms.uColPos.value.set(colors.pos);
  shells.material.uniforms.uColNeg.value.set(colors.neg);
  group.add(shells, makeStage(colors.accent), makeNucleus(colors.nucleus));

  return {
    group,
    pixelRatio: 1.5,
    bloom: { strength: 0.7, radius: 0.5, threshold: 0.1 },
    setOrbital: (i, orb) => setOrbitalUniforms(shells.material, i, orb),
    update: (t) => { shells.material.uniforms.uTime.value = reducedMotion.matches ? 0 : t; },
    dispose: () => disposeGroup(group),
  };
}
