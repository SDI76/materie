import * as THREE from 'three';
import { reducedMotion } from '../ui.js';

// Gemeinsame Teile der Bausteine.

// Uniforms, die alle Bausteine teilen. defineScene stellt sie in jedem Bild nach (frame).
// uScale rechnet eine Grösse in Szeneneinheiten in Pixel des Bildpuffers um, in den der
// Composer rendert: Pixel = Grösse * uScale / Abstand zur Kamera.
export const shared = {
  uTime: { value: 0 },
  uScale: { value: 500 },
};

const size = new THREE.Vector2();

// uTime treibt nur Schmuck (Abtaststreifen, laufende Striche). Bei reduzierter Bewegung steht er.
export function frame(t, stage) {
  shared.uTime.value = reducedMotion.matches ? 0 : t;
  const target = stage.composer?.renderTarget1;
  const height = target ? target.height : stage.renderer.getDrawingBufferSize(size).y;
  shared.uScale.value = height / (2 * Math.tan(THREE.MathUtils.degToRad(stage.camera.fov) / 2));
}

// Additives Shader-Material ohne Tiefenschreibung: Leuchten addiert sich, die Reihenfolge der
// Objekte spielt keine Rolle (wie in der Orbital-Szene).
// Jedes Material bekommt die Helligkeit uGain (0 bis 1): Sie multipliziert die fertige Farbe am
// Ende von main(). Weil alles additiv leuchtet, ist dunkler dasselbe wie durchsichtiger.
export function glow(vertexShader, fragmentShader, uniforms, options = {}) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader: `uniform float uGain;\n${fragmentShader.replace(/}\s*$/, '  gl_FragColor.rgb *= uGain;\n}\n')}`,
    uniforms: { uTime: shared.uTime, uScale: shared.uScale, uGain: { value: 1 }, ...uniforms },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    ...options,
  });
}

export const color = (value) => ({ value: new THREE.Color(value) });

// Gibt einem Baustein die Angabe gain und am Objekt setGain(wert). setGain setzt uGain in allen
// Materialien darunter und gibt das Objekt zurück.
export function withGain(object, gain = 1) {
  object.setGain = (value) => {
    object.traverse((o) => {
      for (const m of [o.material].flat()) if (m?.uniforms?.uGain) m.uniforms.uGain.value = value;
    });
    return object;
  };
  return gain === 1 ? object : object.setGain(gain);
}

// Quadrat, das immer zur Kamera zeigt. uSize ist die halbe Kantenlänge in Szeneneinheiten,
// vUv läuft von -1 bis 1. Die Skalierung des Objekts wirkt mit.
export const BILLBOARD_VERT = /* glsl */ `
uniform float uSize;
varying vec2 vUv;
void main() {
  vUv = position.xy * 2.0;
  float s = length(modelMatrix[0].xyz);
  vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  mv.xy += vUv * uSize * s;
  gl_Position = projectionMatrix * mv;
}
`;

export function billboard(fragmentShader, uniforms) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glow(BILLBOARD_VERT, fragmentShader, uniforms));
  mesh.frustumCulled = false;
  return mesh;
}

// Punktgrösse in Szeneneinheiten, perspektivisch verkleinert, mindestens ein Pixel.
export const POINT_SIZE = /* glsl */ `
float pointSize(float size, vec4 mv) { return max(size * uScale / -mv.z, 1.0); }
`;
