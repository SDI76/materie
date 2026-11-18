import * as THREE from 'three';
import { glow, color, withGain, POINT_SIZE } from '../../../../../kit/common.js';

// Treffer auf einem Schirm: viele Punkte, die einzeln dazukommen und beim Auftreffen kurz
// aufleuchten. Der Baukasten-Baustein cloud passt hier nicht: Im Hologramm zeigt er nur Punkte
// nahe seiner waagrechten Schichten, und das sähe auf einem Schirm wie ein Streifenmuster aus.
//
// hits({ look, color, max, size }): size ist der Radius eines Treffers in Szeneneinheiten.
// Am Objekt: add(x, y, z, t) mit der Zeit t aus onFrame (Sekunden), clear(), count,
// setFlash(wert) für die Stärke des Aufleuchtens, setBrightness(wert) für die Helligkeit jedes einzelnen Treffers (bei vielen Treffern dämpfen,
// damit dichte Stellen nicht ausbrennen), setGain(wert).
export function hits({ look, color: c, max, size }) {
  const positions = new Float32Array(max * 3);
  const born = new Float32Array(max);
  const seeds = new Float32Array(max);
  for (let i = 0; i < max; i++) seeds[i] = Math.random();
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  const bornAttr = new THREE.BufferAttribute(born, 1).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', position);
  geometry.setAttribute('aBorn', bornAttr);
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geometry.setDrawRange(0, 0);
  const style = STYLE[look.id];
  const material = glow(VERT + style.vert, style.frag, {
    uColor: color(c),
    uSize: { value: size * style.size },
    uBright: { value: 1 },
    uFlash: { value: 1 },
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.count = 0;
  let from = 0;

  points.add = (x, y, z, t) => {
    if (points.count >= max) return false;
    const i = points.count++;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    born[i] = t;
    // Nur den neuen Teil hochladen.
    position.clearUpdateRanges();
    position.addUpdateRange(from * 3, (points.count - from) * 3);
    position.needsUpdate = true;
    bornAttr.clearUpdateRanges();
    bornAttr.addUpdateRange(from, points.count - from);
    bornAttr.needsUpdate = true;
    geometry.setDrawRange(0, points.count);
    return true;
  };
  // Nach dem Hochladen beginnt der nächste Bereich beim ersten neuen Treffer.
  points.onBeforeRender = () => { from = points.count; };
  points.clear = () => {
    points.count = 0;
    from = 0;
    geometry.setDrawRange(0, 0);
  };
  points.setBrightness = (value) => { material.uniforms.uBright.value = value; };
  // Stärke des Aufleuchtens neuer Treffer (Standard 1); bei Dauerfeuer kleiner.
  points.setFlash = (value) => { material.uniforms.uFlash.value = value; };
  return withGain(points, 1);
}

const VERT = /* glsl */ `
uniform float uScale;
uniform float uSize;
uniform float uTime;
uniform float uFlash;
attribute float aBorn;
attribute float aSeed;
varying float vFlash;
varying float vSeed;
${POINT_SIZE}
// abs: Springt die Zeit zurück (Bilder von Hand gerendert), leuchten alte Treffer nicht wieder auf.
float flash() { return uFlash * exp(-abs(uTime - aBorn) * 3.0); }
`;

const STYLE = {
  // Nebula: weiche Leuchtflecken, die sich zu hellen Streifen überlagern.
  nebula: {
    size: 1,
    vert: /* glsl */ `
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vFlash = flash();
  vSeed = aSeed;
  gl_PointSize = pointSize(uSize * (1.0 + 0.8 * vFlash), mv);
}`,
    frag: /* glsl */ `
uniform vec3 uColor;
uniform float uBright;
varying float vFlash;
varying float vSeed;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float a = exp(-dot(q, q) * 16.0) - 0.018;
  if (a <= 0.0) discard;
  vec3 col = mix(uColor, vec3(1.0), 0.5 * vFlash);
  gl_FragColor = vec4(col * a * (uBright * (0.7 + 0.3 * vSeed) + 0.8 * vFlash), 1.0);
}`,
  },
  // Sternenstaub: scharfe kleine Funken; ein neuer Treffer blitzt hell auf.
  stardust: {
    size: 0.5,
    vert: /* glsl */ `
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vFlash = flash();
  vSeed = aSeed;
  gl_PointSize = pointSize(uSize * (1.0 + 2.5 * vFlash), mv);
}`,
    frag: /* glsl */ `
uniform vec3 uColor;
uniform float uBright;
varying float vFlash;
varying float vSeed;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.0, r);
  vec3 col = mix(uColor, vec3(1.0), 0.4 * vFlash);
  gl_FragColor = vec4(col * a * a * (uBright * (0.6 + 0.4 * vSeed) + 2.0 * vFlash), 1.0);
}`,
  },
  // Hologramm: kleine scharfe Quadrate; ein neuer Treffer zeigt kurz einen Ring.
  hologram: {
    size: 0.6,
    vert: /* glsl */ `
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vFlash = flash();
  vSeed = aSeed;
  gl_PointSize = max(pointSize(uSize * (1.0 + 4.0 * vFlash), mv), 2.0);
}`,
    frag: /* glsl */ `
uniform vec3 uColor;
uniform float uBright;
varying float vFlash;
varying float vSeed;
void main() {
  vec2 q = abs(gl_PointCoord - 0.5) * 2.0;
  float m = max(q.x, q.y);
  float dotA = step(m, 1.0 / (1.0 + 4.0 * vFlash));
  float ring = smoothstep(0.75, 0.85, m) * smoothstep(1.0, 0.92, m) * vFlash;
  float a = dotA * uBright * (0.7 + 0.3 * vSeed) + ring * 1.2;
  if (a <= 0.0) discard;
  gl_FragColor = vec4(uColor * a, 1.0);
}`,
  },
};
