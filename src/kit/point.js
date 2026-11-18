import { color, billboard, withGain } from './common.js';

// point: Elementarteilchen ohne Ausdehnung. Immer ein Quadrat zur Kamera, nie eine Oberfläche.
// size ist der Radius des Hofs in Szeneneinheiten. gain: Helligkeit von 0 bis 1 (Standard 1).
// Am Objekt: setGain(wert).
export function point({ look, color: c, size, gain = 1 }) {
  return withGain(billboard(FRAG[look.id], { uSize: { value: size }, uColor: color(c) }), gain);
}

// Der Kern bleibt in der Teilchenfarbe und wird nur leicht aufgehellt, damit Quark, Lepton,
// Boson und Higgs unterscheidbar bleiben.
const FRAG = {
  // Nebula: kleiner heller Kern, weiter, weicher Hof.
  nebula: /* glsl */ `
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  float r = length(vUv);
  float core = exp(-r * r * 900.0);
  float inner = exp(-r * r * 60.0) * 0.45;
  float halo = 0.016 / (r * r + 0.04) - 0.016 / 1.04;
  float a = (core * 0.8 + inner + halo) * smoothstep(1.0, 0.5, r);
  vec3 col = mix(uColor, vec3(1.0), core * 0.35);
  gl_FragColor = vec4(col * a, 1.0);
}`,

  // Sternenstaub: scharfer Funke mit kleinem Hof und vier feinen Strahlen.
  stardust: /* glsl */ `
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  float r = length(vUv);
  float core = exp(-r * r * 700.0);
  float halo = exp(-r * 13.0) * 0.4;
  vec2 q = abs(vUv);
  float spikes = (exp(-q.y * 260.0) * exp(-q.x * 5.5) + exp(-q.x * 260.0) * exp(-q.y * 5.5)) * 0.4;
  float a = (core * 0.95 + halo + spikes) * smoothstep(1.0, 0.7, r);
  vec3 col = mix(uColor, vec3(1.0), core * 0.3);
  gl_FragColor = vec4(col * a, 1.0);
}`,

  // Hologramm: Lichtpunkt mit Fadenkreuz-Ring. Linien mit fwidth, damit sie ein Pixel scharf bleiben.
  hologram: /* glsl */ `
uniform vec3 uColor;
varying vec2 vUv;
float thin(float d, float w) { return 1.0 - smoothstep(0.0, fwidth(d) * w, abs(d)); }
void main() {
  float r = length(vUv);
  float core = exp(-r * r * 500.0);
  float halo = exp(-r * 9.0) * 0.16;
  float ang = atan(vUv.y, vUv.x);
  // Ring mit vier Lücken bei 45 Grad.
  float gaps = smoothstep(0.1, 0.16, abs(fract(ang / 1.5708 + 0.5) - 0.5));
  float ring = thin(r - 0.62, 1.4) * gaps;
  // Fadenkreuz: vier kurze Striche über den Ring hinweg.
  vec2 q = abs(vUv);
  float ticks = thin(min(q.x, q.y), 1.4) * step(0.42, max(q.x, q.y)) * step(max(q.x, q.y), 0.82);
  float a = core * 0.95 + halo + (ring * 0.75 + ticks * 0.6) * smoothstep(1.0, 0.9, r);
  vec3 col = mix(uColor, vec3(1.0), core * 0.3);
  gl_FragColor = vec4(col * a, 1.0);
}`,
};
