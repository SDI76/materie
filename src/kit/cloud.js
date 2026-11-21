import * as THREE from 'three';
import { glow, color, withGain, POINT_SIZE } from './common.js';

// cloud: beliebige Dichteverteilung als Punktwolke.
// positions: Float32Array mit x, y, z (auch von sampleDensity, das sich über mehrere Bilder füllt).
// colors: optional, Float32Array mit r, g, b (0 bis 1) pro Punkt.
// reveal: Punkte erscheinen nach und nach; true = über 6 s, eine Zahl = über so viele Sekunden.
//   Ohne Angabe nur in Sternenstaub, weil sich die Wolke dort aus Einzelpunkten aufbaut.
// gain: Helligkeit von 0 bis 1 (Standard 1).
// layers: false zeichnet im Hologramm keine helleren Schichten, nur das Volumen und die
//   Abtastebene. Für Wolken, die in Blickrichtung dünn sind: Dort fiele jede Schicht im Bild zu
//   einer Punktreihe zusammen. Nebula und Sternenstaub beachten die Angabe nicht.
// Am Objekt: update(t, dt), in jedem Bild aufrufen; setGain(wert).
export function cloud({ look, color: c, positions, colors, reveal = look.id === 'stardust', gain = 1, layers = true }) {
  const total = positions.length / 3;
  const duration = reveal === true ? 6 : reveal || 0;
  const seeds = new Float32Array(total);
  const index = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    seeds[i] = Math.random();
    index[i] = i;
  }

  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(positions, 3);
  geometry.setAttribute('position', position);
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute('aIndex', new THREE.BufferAttribute(index, 1));
  if (colors) geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setDrawRange(0, 0);

  const style = STYLE[look.id];
  const material = glow(VERT_HEAD + style.vert, style.frag, {
    uColor: color(c),
    uSize: { value: style.size },
    uAlpha: { value: 0 },
    uRevealed: { value: 1e9 },
    uRate: { value: duration ? total / duration : 1 },
    uYMin: { value: 0 },
    uYMax: { value: 0 },
    uLayers: { value: layers ? 1 : 0 },
  });
  if (colors) material.defines.USE_COLORS = '';

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  let elapsed = 0;
  let uploaded = 0;
  let exposed = false;
  let yMin = Infinity;
  let yMax = -Infinity;

  points.update = (t, dt) => {
    elapsed += dt;
    if (positions.grow && positions.filled < total) positions.grow(4);
    const available = positions.filled ?? total;
    if (available > uploaded) {
      for (let i = uploaded; i < available; i++) {
        const y = positions[i * 3 + 1];
        if (y < yMin) yMin = y;
        if (y > yMax) yMax = y;
      }
      position.clearUpdateRanges();
      position.addUpdateRange(uploaded * 3, (available - uploaded) * 3);
      position.needsUpdate = true;
      uploaded = available;
      material.uniforms.uYMin.value = yMin;
      material.uniforms.uYMax.value = yMax;
      // Helligkeit beim ersten Teil und wenn alle Punkte da sind, nicht in jedem Bild (Rechenzeit).
      if (!exposed || available === total) material.uniforms.uAlpha.value = style.alpha(positions, available);
      exposed = true;
    }
    const revealed = duration ? Math.min(available, elapsed * material.uniforms.uRate.value) : available;
    material.uniforms.uRevealed.value = duration ? elapsed * material.uniforms.uRate.value : 1e9;
    geometry.setDrawRange(0, Math.floor(revealed));
  };
  points.update(0, 0);
  return withGain(points, gain);
}

const VERT_HEAD = /* glsl */ `
uniform float uScale;
uniform float uSize;
uniform float uRevealed;
uniform float uRate;
uniform vec3 uColor;
attribute float aSeed;
attribute float aIndex;
#ifdef USE_COLORS
attribute vec3 aColor;
#endif
varying vec3 vColor;
varying float vA;
${POINT_SIZE}
float age() { return (uRevealed - aIndex) / uRate; }
vec3 baseColor() {
#ifdef USE_COLORS
  return aColor;
#else
  return uColor;
#endif
}
`;

const STYLE = {
  // Nebula: grosse, weiche Punkte, die sich zu einem leuchtenden Volumen überlagern.
  // Die Helligkeit pro Punkt richtet sich nach der dichtesten Stelle der Wolke, damit diese
  // gerade nicht ausbrennt, egal wie viele Punkte es sind und wie spitz die Verteilung ist.
  nebula: {
    size: 0.085,
    alpha: (positions, n) => Math.min(0.3, 3.6 / peakColumn(positions, n, 0.085)),
    vert: /* glsl */ `
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = pointSize(uSize * (0.6 + 0.8 * aSeed), mv);
  vColor = mix(baseColor(), vec3(0.4, 0.25, 1.0) * 0.6, 0.25 * aSeed);
  vA = (0.65 + 0.35 * aSeed) * smoothstep(0.0, 1.2, age());
}`,
    frag: /* glsl */ `
uniform float uAlpha;
varying vec3 vColor;
varying float vA;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float a = exp(-dot(q, q) * 18.0) - 0.011;
  if (a <= 0.0) discard;
  gl_FragColor = vec4(vColor * a * vA * uAlpha, 1.0);
}`,
  },

  // Sternenstaub: feine, scharfe Punkte. Ein neuer Punkt blitzt kurz auf, wie eine Messung.
  stardust: {
    size: 0.006,
    alpha: (_, n) => Math.min(0.9, 60 / Math.sqrt(n)),
    vert: /* glsl */ `
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = pointSize(uSize * (0.6 + 0.9 * aSeed), mv);
  vColor = baseColor();
  vA = (0.55 + 0.45 * aSeed) * (1.0 + 3.0 * exp(-max(age(), 0.0) * 4.0));
}`,
    frag: /* glsl */ `
uniform float uAlpha;
varying vec3 vColor;
varying float vA;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.0, r);
  gl_FragColor = vec4(vColor * a * a * vA * uAlpha, 1.0);
}`,
  },

  // Hologramm: Punkte in waagrechten Schichten. Die Punkte bleiben, wo sie sind. Alle leuchten so
  // hell, dass die Form der Verteilung als Volumen zu sehen ist; die nahe an einer Schichtebene
  // leuchten heller und zeichnen die Schichten darauf. Schaut die Kamera fast genau von
  // der Seite auf eine Schicht, fiele diese im Bild auf eine Linie zusammen und leuchtete als
  // Strich: Dort tritt sie zurück. Eine Abtastebene läuft langsam von unten nach oben.
  // uAlpha ist hier die grösste Punktdichte der Wolke (Punkte pro Fläche, siehe peakDensity).
  // Daraus rechnet der Shader für die aktuelle Grösse im Bild, wie viele Punkte an der dichtesten
  // Stelle auf einem Pixel liegen, und hält dort die Helligkeit fest (0,35): Dichte Wolken brennen
  // nicht aus. Ein einzelner Punkt leuchtet höchstens mit 0,2: Dünne Wolken verschwinden nicht.
  // Die Schicht leuchtet in dünnen Wolken fünfmal so hell wie das Volumen. Steht die Wolke dicht
  // im Bild, ist der Zuschlag so begrenzt, dass die Schicht an der dichtesten Stelle höchstens 0,7
  // erreicht, gain eingerechnet (dichteste Wolken bei gain 1: 2 zu 1). Mit Bloom und Tonwertkurve
  // der Bühne liegt das knapp unter der Sättigung: Auch die Schicht zeigt noch die Dichte und keine
  // gleichmässig helle Fläche.
  // uLayers = 0 (Angabe layers: false) lässt die Schichten weg.
  hologram: {
    size: 0.006,
    alpha: (positions, n) => peakDensity(positions, n),
    vert: /* glsl */ `
uniform float uTime;
uniform float uYMin;
uniform float uYMax;
uniform float uAlpha;
uniform float uLayers;
uniform float uGain;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float span = max(uYMax - uYMin, 1e-3);
  float h = (position.y - uYMin) / span;          // 0 bis 1
  float d = abs(fract(h * 9.0) - 0.5) / 9.0;      // Abstand zur nächsten Schichtebene
  // face: wie steil der Blick auf die Schichtebenen fällt, 0 = genau von der Kante
  float face = abs(dot(normalize(normalMatrix * vec3(0.0, 1.0, 0.0)), normalize(mv.xyz)));
  float layer = uLayers * smoothstep(0.009, 0.004, d) * smoothstep(0.015, 0.06, face);
  float sweep = exp(-abs(h - fract(uTime * 0.1) * 1.3 + 0.15) * 30.0);
  float size = pointSize(uSize * 0.7, mv);
  float px = uScale * length(modelViewMatrix[0].xyz) / -mv.z;   // Pixel pro Einheit der Wolke
  float crowd = uAlpha * size * size / (px * px);                // Punkte pro Pixel, dichteste Stelle
  float exposure = min(0.2, 0.35 / crowd);
  // Helligkeit an der dichtesten Stelle mit gain (exposure · crowd · uGain, so gerechnet, dass bei
  // sehr grossem oder sehr kleinem crowd kein NaN entsteht; ein NaN färbt über den Bloom das ganze
  // Bild schwarz). Schwach gestellte Wolken behalten so ihre vollen Schichten.
  float peak = max(min(0.2 * crowd, 0.35) * uGain, 1e-3);
  float boost = clamp((0.7 / peak - 1.0) / 4.0, 0.0, 1.0);       // Schicht dort höchstens 0,7
  gl_PointSize = pointSize(uSize * (0.7 + 0.5 * layer), mv);
  vColor = baseColor();
  vA = exposure * (1.0 + sweep + layer * boost * (4.0 + 4.0 * sweep)) * smoothstep(0.0, 0.5, age());
}`,
    frag: /* glsl */ `
varying vec3 vColor;
varying float vA;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.6, r);
  gl_FragColor = vec4(vColor * a * vA, 1.0);
}`,
  },
};

// Grösste Zahl von Punkten in einer senkrechten Säule mit Querschnitt bin × bin (Blick von der
// Seite, wie meist bei der drehenden Kamera). Ein Mass dafür, wie viele weiche Punkte sich an der
// hellsten Stelle überlagern. Zählt in einer Streutabelle; seltene Kollisionen erhöhen den Wert
// nur leicht. a und b sind die Achsen quer zur Säule (0 = x, 1 = y, 2 = z).
const columns = new Uint32Array(1 << 16);
function peakColumn(positions, n, bin, a = 0, b = 1) {
  columns.fill(0);
  let peak = 1;
  for (let i = 0; i < n; i++) {
    const ix = Math.floor(positions[i * 3 + a] / bin);
    const iy = Math.floor(positions[i * 3 + b] / bin);
    const key = ((ix * 73856093) ^ (iy * 19349663)) & 0xffff;
    const count = ++columns[key];
    if (count > peak) peak = count;
  }
  return peak;
}

// Grösste Punktdichte in Punkten pro Fläche, gemessen in Säulen von einem Vierundzwanzigstel der
// Ausdehnung. Die Säulen laufen entlang der schmalsten Ausdehnung: Eine flache Wolke (Scheibe,
// Schicht) wird meist von vorn gezeigt, nicht von der Kante. Füllt sich die Wolke noch
// (sampleDensity zieht zufällig), ist das Ergebnis auf die volle Zahl der Punkte hochgerechnet.
function peakDensity(positions, n) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n * 3; i++) {
    const k = i % 3;
    if (positions[i] < min[k]) min[k] = positions[i];
    if (positions[i] > max[k]) max[k] = positions[i];
  }
  const size = max.map((v, k) => Math.max(v - min[k], 1e-6));
  const thin = size.indexOf(Math.min(...size));
  const [a, b] = [0, 1, 2].filter((k) => k !== thin);
  const bin = Math.max(size[a], size[b]) / 24;
  return (peakColumn(positions, n, bin, a, b) / (bin * bin)) * (positions.length / 3 / Math.max(n, 1));
}

// Zieht count Punkte nach der Dichte density(x, y, z) im Würfel von -extent bis extent
// (Verwerfungsmethode wie in der Orbital-Szene). maxDensity ist eine obere Schranke der Dichte.
// Gibt das Float32Array für cloud zurück. Es füllt sich in Portionen: filled sagt, wie viele
// Punkte fertig sind, grow(ms) rechnet höchstens so lange weiter. cloud ruft grow selbst auf.
export function sampleDensity({ density, extent, count, maxDensity }) {
  const positions = new Float32Array(count * 3);
  positions.filled = 0;
  positions.grow = (budgetMs) => {
    const start = performance.now();
    let n = positions.filled;
    while (n < count) {
      for (let k = 0; k < 2000 && n < count; k++) {
        const x = (Math.random() * 2 - 1) * extent;
        const y = (Math.random() * 2 - 1) * extent;
        const z = (Math.random() * 2 - 1) * extent;
        if (Math.random() * maxDensity < density(x, y, z)) {
          positions[n * 3] = x;
          positions[n * 3 + 1] = y;
          positions[n * 3 + 2] = z;
          n++;
        }
      }
      if (performance.now() - start > budgetMs) break;
    }
    positions.filled = n;
    return n;
  };
  positions.grow(2);
  return positions;
}
