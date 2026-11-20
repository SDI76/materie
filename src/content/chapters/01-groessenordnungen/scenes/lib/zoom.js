import * as THREE from 'three';
import { defineScene, body, point, cloud, line, surface, label } from '../../../../../kit/index.js';
import { h, de } from '../../../../../ui.js';
import { chapters } from '../../../../index.js';

// Zoom-Szene der Skalenkarte: ein durchgehender Zoom vom Wassertropfen bis zum Quark.
// Startseite (views/map.js) und Kapitel 1 nutzen sie gemeinsam.
//
// Zustand ist s, der Zehnerlogarithmus der Bildbreite in Metern. Die Kamera steht still; jede
// Station wird so skaliert, dass sie im Verhältnis zur Bildbreite ihre wahre Grösse hat.
// Bei s = log10(Grösse) ist die Station genau so breit wie das Bild.
//
// Jede Station ist im Baukasten in «Normalgrösse» gebaut: Radius 1 Szeneneinheit. Ihre Lage ist in
// Metern angegeben, relativ zur Mitte des Wasserstoffatoms. Punkte (Quarks) wachsen nicht mit.

const CAMERA_Z = 3.2;
const PANEL_RIGHT = 404; // rechter Rand des Textpanels (style.css: left 32 + width 372)
const RAIL_SPACE = 210; // Breite der Skala am rechten Rand mit ihren Beschriftungen
const Z_MAX = 1.4; // grösste Tiefe einer Station in Szeneneinheiten (sonst fliegt sie durch die Kamera)
const AUTO_RATE = 0.42; // Zehnerpotenzen pro Sekunde bei «Zoom starten»
const WHEEL = 0.0022; // Zehnerpotenzen pro Pixel Mausrad
const DRAG = 0.008; // Zehnerpotenzen pro Pixel Ziehen
const KEY_STEP = 0.2;
const TILT = 0.28; // Neigung der ganzen Szene zur Kamera (rad)

const log = Math.log10;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = THREE.MathUtils.clamp;
const smooth = (a, b, x) => {
  const u = clamp((x - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};

// --- Geometrie, die Stationen teilen ---

// Wassermolekül in Normalgrösse (Radius 1 = 0,14 nm, halbe Breite des Moleküls von 0,28 nm).
// O-H 96 pm, Winkel 104,5° (FAKTEN.md). Das H hat den Radius des Wasserstoffatoms (0,055 nm).
const WATER_UNIT = 0.14e-9;
const OH = 96e-12 / WATER_UNIT;
const HALF = (104.5 / 2) * (Math.PI / 180);
const WATER = {
  O: v3(0, 0.21, 0),
  H: [v3(Math.sin(HALF) * OH, 0.21 - Math.cos(HALF) * OH, 0), v3(-Math.sin(HALF) * OH, 0.21 - Math.cos(HALF) * OH, 0)],
  rH: 0.055e-9 / WATER_UNIT,
  rO: 0.46,
};

// Proton in Normalgrösse (Radius 1 = 0,85 fm). Drei Valenzquarks, das erste ist das Quark der
// nächsten Station und liegt darum am Ende in der Bildmitte.
const PROTON_UNIT = 1.7e-15 / 2;
const QUARKS = [
  { at: v3(0.38, 0.22, 0.08), color: 'red', name: 'u' },
  { at: v3(-0.42, 0.12, -0.06), color: 'green', name: 'u' },
  { at: v3(0.0, -0.44, 0.05), color: 'blue', name: 'd' },
];

// --- Stationen ---
// s: Zehnerlogarithmus der Grösse. show: [einblenden von, bis, ausblenden von, bis] in s.
// at: Lage der Mitte in Metern, relativ zur Mitte des Wasserstoffatoms.
// depth: grösste Ausdehnung in z (Normalgrösse), für die Stauchung in die Tiefe.
// in, out: eigenes Ein- und Ausblenden. always: von Anfang an sichtbar. dense: viele Punkte, die klein
// übereinander liegen; die Helligkeit folgt dann der Fläche im Bild.

const waterAt = WATER.H[0].clone().multiplyScalar(-WATER_UNIT);
const quarkAt = QUARKS[0].at.clone().multiplyScalar(PROTON_UNIT);

const STATIONS = [
  { id: 'tropfen', name: 'Wassertropfen', size: 2e-3, sizeText: '2 mm', links: ['groessenordnungen'], at: waterAt, depth: 1, always: true },
  { id: 'haar', name: 'Haar', size: 70e-6, sizeText: '70 µm', links: ['groessenordnungen'], at: waterAt, depth: 3.5, out: [-3.95, -4.6], dense: true },
  { id: 'blut', name: 'Rotes Blutkörperchen', size: 7e-6, sizeText: '7 µm', links: ['groessenordnungen'], at: waterAt, depth: 1, dense: true },
  { id: 'bakterium', name: 'Bakterium', size: 2e-6, sizeText: '2 µm', links: ['groessenordnungen'], at: waterAt, depth: 1, dense: true },
  { id: 'virus', name: 'Virus', size: 100e-9, sizeText: '100 nm', links: ['groessenordnungen'], at: waterAt, depth: 1 },
  { id: 'dna', name: 'DNA', size: 2e-9, sizeText: '2 nm', links: ['stoffe'], at: waterAt, depth: 2, out: [-8.75, -9.15] },
  { id: 'wasser', name: 'Wassermolekül', size: 0.28e-9, sizeText: '0,28 nm', links: ['stoffe', 'bindung'], at: waterAt, depth: 1, out: [-9.6, -9.95], dense: true },
  { id: 'atom', name: 'Wasserstoffatom', size: 0.11e-9, sizeText: '0,11 nm', links: ['atommodelle', 'quantenmechanik'], at: v3(0, 0, 0), depth: 1.3, lead: 0.2, in: [-9.45, -9.85], out: [-13.6, -14.4], dense: true },
  { id: 'leere', name: 'Leerer Raum', range: [-11, -14], sizeText: 'im Inneren des Atoms', links: [] },
  { id: 'proton', name: 'Proton', size: 1.7e-15, sizeText: '1,7 fm', links: ['atomkern', 'standardmodell'], at: v3(0, 0, 0), depth: 1.2, out: [-15.3, -16.4], dense: true },
  { id: 'quark', name: 'Quark', s: -18, sizeText: 'kleiner als 10⁻¹⁸ m', links: ['kraefte'] },
  { id: 'feld', name: 'Quantenfeld', s: -19, sizeText: 'keine Grösse', links: ['quantenfelder'] },
];
for (const st of STATIONS) {
  st.s ??= st.size ? log(st.size) : (st.range[0] + st.range[1]) / 2;
  // view: Dorthin fährt ein Klick auf die Marke. Bei s selbst füllt die Station die ganze
  // Bildbreite und ist angeschnitten; etwas weiter aussen sieht man sie ganz.
  st.view = st.size ? st.s + (st.lead ?? 0.4) : st.s;
  if (!st.size) continue;
  // Sichtbar etwa anderthalb Zehnerpotenzen vor und gut eine nach der eigenen Grösse.
  const [o0, o1] = st.out ?? [st.s - 0.25, st.s - 1.1];
  const [i0, i1] = st.in ?? [st.s + 1.5, st.s + 1.1];
  st.show = st.always ? [0, 0, o0, o1] : [i0, i1, o0, o1];
}
const S_PROTON = STATIONS.find((st) => st.id === 'proton').s;
const S_WATER = STATIONS.find((st) => st.id === 'wasser').s;
const S_ATOM = STATIONS.find((st) => st.id === 'atom').s;

// Bildmitte in Metern (relativ zur Mitte des Wasserstoffatoms): vom Molekül zu seinem H-Atom,
// später vom Proton zu seinem Quark.
function focus(s, out) {
  out.copy(waterAt).multiplyScalar(1 - smooth(S_WATER, S_ATOM, s));
  out.addScaledVector(quarkAt, smooth(S_PROTON, S_PROTON - 1.0, s));
  return out;
}

// Gain einer Station bei s (show: einblenden von, bis, ausblenden von, bis; s nimmt ab).
function visibility(show, s) {
  const [i0, i1, o0, o1] = show;
  const fadeIn = i0 === i1 ? 1 : smooth(i0, i1, s);
  return fadeIn * (1 - smooth(o0, o1, s));
}

// --- Bausteine der Stationen, alle mit Radius 1 ---

// Punkte auf einer Kugel in gleichmässigen Abständen (Fibonacci-Gitter).
function sphereDirections(n) {
  const out = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    out.push(v3(Math.cos(i * golden) * r, y, Math.sin(i * golden) * r));
  }
  return out;
}

const BUILD = {
  // Grosse Kugel mit Glanz: zwei Lichtbögen oben rechts auf der Vorderseite.
  tropfen({ look, colors }) {
    const g = new THREE.Group();
    g.add(body({ look, color: colors.neutral, radius: 1, gain: { nebula: 0.7, stardust: 0.75, hologram: 1 }[look.id] }));
    const arc = (rho, a0, a1) => {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const a = a0 + ((a1 - a0) * i) / 24;
        pts.push(v3(Math.cos(a) * rho, Math.sin(a) * rho, Math.sqrt(1 - rho * rho)));
      }
      return pts;
    };
    g.add(line({ look, color: colors.neutral, points: arc(0.74, 0.45, 1.45), width: 1.6, gain: 1.3 }));
    g.add(line({ look, color: colors.neutral, points: arc(0.6, 0.85, 1.2), width: 1.2, gain: 0.9 }));
    // Gegenüber, unten links, sammelt der Tropfen das Licht wie eine Linse: ein breiter, schwacher
    // Lichtsaum am Rand.
    g.add(line({ look, color: colors.neutral, points: arc(0.66, 3.65, 4.6), width: 2.4, gain: 0.4 }));
    return g;
  },

  // Haar: Zylinder aus Linienbündeln entlang der Achse, dazu die Ränder der Schuppenschicht.
  // In Nebula und Hologramm verschwimmen viele Längslinien zu einem Bündel: dort wenige Längslinien
  // und dichtere, hellere Schuppenränder quer zur Achse, damit es sich als Strang liest.
  haar({ look, colors }) {
    const g = new THREE.Group();
    const L = 7;
    const dust = look.id === 'stardust';
    const n = dust ? 26 : 10;
    const gain = { nebula: 0.5, stardust: 0.8, hologram: 0.75 }[look.id];
    const width = look.id === 'nebula' ? 0.6 : 1;
    const scaleStep = dust ? 1.1 : 0.55;
    const scaleGain = dust ? gain * 0.7 : gain * 1.1;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2;
      const pts = [];
      for (let k = 0; k <= 28; k++) {
        const x = -L + (2 * L * k) / 28;
        const a = a0 + x * 0.04;
        pts.push(v3(x, Math.cos(a), Math.sin(a)));
      }
      g.add(line({ look, color: colors.neutral, points: pts, gain, width }));
    }
    for (let x = -L + 0.6; x < L; x += scaleStep) {
      const pts = [];
      for (let k = 0; k < 48; k++) {
        const a = (k / 48) * Math.PI * 2;
        pts.push(v3(x + 0.28 * Math.cos(a), Math.cos(a) * 1.02, Math.sin(a) * 1.02));
      }
      g.add(line({ look, color: colors.neutral, points: pts, closed: true, gain: scaleGain, width }));
    }
    g.rotation.set(0.35, 0.45, 0.62);
    return g;
  },

  // Rotes Blutkörperchen: flache Scheibe, in der Mitte eingedellt (Form nach Evans und Fung),
  // als Punkte auf der Oberfläche.
  blut({ look, colors }) {
    const n = 30000;
    const pos = new Float32Array(n * 3);
    const thickness = (x) => 0.5 * Math.sqrt(Math.max(0, 1 - x * x)) * (0.207 + 2.003 * x * x - 1.123 * x ** 4);
    for (let i = 0; i < n; i++) {
      const rho = Math.sqrt(Math.random());
      const a = Math.random() * Math.PI * 2;
      const side = Math.random() < 0.5 ? -1 : 1;
      pos.set([Math.cos(a) * rho, side * thickness(rho), Math.sin(a) * rho], i * 3);
    }
    const g = new THREE.Group();
    g.add(cloud({ look, color: colors.neutral, positions: pos, reveal: false, gain: { nebula: 2.2, stardust: 2.2, hologram: 0.6 }[look.id] }));
    g.rotation.set(0.95, 0.2, 0.25);
    return g;
  },

  // Bakterium: Stäbchen mit runden Enden, als Punkte auf der Oberfläche, dazu einige Geisseln.
  bakterium({ look, colors }) {
    const r = 0.3;
    const half = 1 - r; // halbe Länge des Zylinderteils
    const n = 20000;
    const pos = new Float32Array(n * 3);
    const capShare = (4 * Math.PI * r * r) / (4 * Math.PI * r * r + 2 * Math.PI * r * 2 * half);
    const d = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      if (Math.random() < capShare) {
        d.randomDirection().multiplyScalar(r);
        d.x += d.x > 0 ? half : -half;
        pos.set([d.x, d.y, d.z], i * 3);
      } else {
        const a = Math.random() * Math.PI * 2;
        pos.set([(Math.random() * 2 - 1) * half, Math.cos(a) * r, Math.sin(a) * r], i * 3);
      }
    }
    const g = new THREE.Group();
    g.add(cloud({ look, color: colors.neutral, positions: pos, reveal: false, gain: look.id === 'stardust' ? 1.5 : 1 }));
    for (let k = 0; k < 4; k++) {
      const pts = [];
      const a = (k / 4) * Math.PI * 2 + 0.4;
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = -1 + 0.05 - u * 1.6;
        const w = 0.07 * Math.sin(u * Math.PI * 5 + k);
        pts.push(v3(x, Math.cos(a) * (0.12 + u * 0.35) + w, Math.sin(a) * (0.12 + u * 0.35)));
      }
      g.add(line({ look, color: colors.neutral, points: pts, gain: 0.45, width: 0.6 }));
    }
    g.rotation.set(0.3, 0.35, 0.5);
    return g;
  },

  // Virus: Kugel mit Stacheln.
  virus({ look, colors }) {
    const g = new THREE.Group();
    const core = 0.78;
    g.add(body({ look, color: colors.neutral, radius: core, gain: look.id === 'nebula' ? 0.6 : 1 }));
    const gain = { nebula: 0.35, stardust: 0.9, hologram: 0.8 }[look.id];
    for (const d of sphereDirections(90)) {
      const a = d.clone().multiplyScalar(core);
      const b = d.clone().multiplyScalar(1.0);
      g.add(line({ look, color: colors.neutral, points: [a, b], smooth: false, gain, width: 1.2 }));
    }
    g.rotation.set(0.3, 0.6, 0);
    return g;
  },

  // DNA: zwei Stränge als Doppelhelix, dazwischen die Basenpaare als Sprossen. Die Stränge
  // tragen Phosphat (Farbe der übrigen Atomsorten), die Basen viel Stickstoff.
  dna({ look, colors }) {
    // Die Achse läuft schräg durch die Bildmitte und leicht in die Tiefe.
    const g = new THREE.Group();
    const L = 16;
    const pitch = 3.4; // eine Windung, in Einheiten des Radius (1 nm)
    const shift = Math.PI * 0.75; // die beiden Stränge sind nicht gegenüber: grosse und kleine Furche
    const at = (x, phase) => {
      const a = (x / pitch) * Math.PI * 2 + phase;
      return v3(x, Math.cos(a), Math.sin(a));
    };
    for (const phase of [0, shift]) {
      const pts = [];
      for (let x = -L / 2; x <= L / 2 + 1e-6; x += 0.1) pts.push(at(x, phase));
      g.add(line({ look, color: colors.elements.other, points: pts, width: look.id === 'nebula' ? 1 : 1.6, gain: look.id === 'nebula' ? 0.4 : 1 }));
    }
    const rungGain = { nebula: 0.5, stardust: 1, hologram: 1 }[look.id];
    for (let x = -L / 2 + 0.17; x < L / 2; x += 0.34) {
      g.add(line({ look, color: colors.elements.N, points: [at(x, 0).multiplyScalar(0.92), at(x, shift).multiplyScalar(0.92)], smooth: false, gain: rungGain, width: 1.4 }));
    }
    g.rotation.set(0.3, 0.5, 0.55);
    return g;
  },

  // Wassermolekül: drei Atome, Winkel 104,5°.
  wasser({ look, colors }) {
    const g = new THREE.Group();
    // Nebula: Der Sauerstoff braucht mehr Licht, damit sein Rot gegen das helle H aufkommt.
    const gain = look.id === 'nebula' ? 0.75 : 1;
    const o = body({ look, color: colors.elements.O, radius: WATER.rO, gain: look.id === 'nebula' ? 2 : 1 });
    o.position.copy(WATER.O);
    g.add(o);
    for (const p of WATER.H) {
      const hb = body({ look, color: colors.elements.H, radius: WATER.rH, gain });
      hb.position.copy(p);
      g.add(hb);
    }
    const tags = [['O', WATER.O, WATER.rO], ['H', WATER.H[0], WATER.rH], ['H', WATER.H[1], WATER.rH]];
    for (const [text, p, r] of tags) {
      const tag = label({ text });
      tag.position.set(p.x, p.y + r + 0.02, p.z);
      tag.userData.tag = true;
      g.add(tag);
    }
    return g;
  },

  // Wasserstoffatom: Elektronenwolke nach der 1s-Verteilung. Der Abstand vom Kern ist
  // gammaverteilt (Dichte ~ r² e^(-2r/a₀)), direkt gezogen statt verworfen.
  atom({ look, colors }) {
    const a0 = 52.918e-12 / (0.11e-9 / 2); // Bohr-Radius in Einheiten des Atomradius
    const n = 60000;
    const pos = new Float32Array(n * 3);
    const d = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const r = -(a0 / 2) * Math.log(Math.random() * Math.random() * Math.random() + 1e-12);
      d.randomDirection().multiplyScalar(r);
      // Von vorn gesehen zählt nur die Lage in der Bildebene. In der Tiefe ist die Wolke darum
      // auf eine Scheibe begrenzt, sonst flögen beim Zoomen Punkte durch die Kamera.
      if (Math.abs(d.z) > 1.3 || r > 4.5) {
        i--;
        continue;
      }
      pos.set([d.x, d.y, d.z], i * 3);
    }
    const g = new THREE.Group();
    const gain = { nebula: 0.55, stardust: 1.6, hologram: 0.6 }[look.id];
    if (look.id !== 'hologram') {
      g.add(cloud({ look, color: colors.neg, positions: pos, reveal: false, gain }));
      return g;
    }
    // Hologramm: Die Wolke legt ihre Schichten über die ganze Höhe. Beim Atom, das bildfüllend
    // erscheint, lägen dann nur ein oder zwei Schichten im Bild. Darum in Bänder geteilt, jedes
    // mit eigenen Schichten.
    const band = 1.5;
    const bands = new Map();
    for (let i = 0; i < n; i++) {
      const k = Math.floor(pos[i * 3 + 1] / band);
      if (!bands.has(k)) bands.set(k, []);
      bands.get(k).push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    }
    for (const list of bands.values()) {
      g.add(cloud({ look, color: colors.neg, positions: Float32Array.from(list), reveal: false, gain }));
    }
    return g;
  },

  // Proton: Wolke aus Gluonfeld und Quark-Antiquark-Paaren, Flussröhren zwischen den Quarks.
  // Die Quarks selbst stehen nicht hier, sie wachsen nicht mit (siehe pins).
  proton({ look, colors }) {
    const n = 14000;
    const pos = new Float32Array(n * 3);
    const d = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      // zur Mitte hin dichter, aber ohne spitzen Gipfel, der ausbrennen würde
      const r = 0.98 * Math.random() ** 0.55;
      d.randomDirection().multiplyScalar(r);
      pos.set([d.x, d.y, d.z], i * 3);
    }
    const g = new THREE.Group();
    g.add(cloud({ look, color: colors.nucleus, positions: pos, reveal: false, gain: { nebula: 0.3, stardust: 0.4, hologram: 0.3 }[look.id] }));
    const junction = v3(0.02, 0.0, 0.0);
    for (const q of QUARKS) {
      const mid = q.at.clone().add(junction).multiplyScalar(0.5);
      mid.add(v3(-(q.at.y - junction.y), q.at.x - junction.x, 0).multiplyScalar(0.12));
      const pts = [q.at, mid, junction];
      g.add(line({ look, color: colors.boson, points: pts, width: 1.4, gain: { nebula: 0.42, stardust: 1, hologram: 1 }[look.id] }));
      // Hologramm-Linien sind ein Pixel breit: Die Röhre wird dort ein Bündel aus Linien.
      if (look.id === 'hologram') {
        for (const off of [[0.012, 0], [-0.012, 0], [0, 0.012], [0, -0.012]]) {
          const shifted = pts.map((p) => p.clone().add(v3(off[0], off[1], 0)));
          g.add(line({ look, color: colors.boson, points: shifted, gain: 0.6 }));
        }
      }
    }
    return g;
  },
};

// Helligkeit einer ganzen Station setzen. Jedes Material merkt sich seine eigene Grundhelligkeit.
function prepareGain(object) {
  object.traverse((o) => {
    if (o.isMesh && o.geometry.type === 'PlaneGeometry') o.userData.core = true;
    for (const m of [o.material].flat()) if (m?.uniforms?.uGain) m.userData.base = m.uniforms.uGain.value;
  });
}
// core: zusätzlicher Faktor für die flächigen Leuchtkerne der Körper (Nebula: ganzer Körper,
// Sternenstaub: heller Kern). Sie leuchten unabhängig von ihrer Grösse gleich hell und brennen
// darum aus, wenn sie das Bild füllen.
function setGain(object, g, core = 1) {
  object.traverse((o) => {
    for (const m of [o.material].flat()) {
      if (m?.uniforms?.uGain) m.uniforms.uGain.value = m.userData.base * g * (o.userData.core ? core : 1);
    }
    if (o.isCSS2DObject && !o.userData.tag) o.element.style.opacity = String(g);
  });
}

// --- Längen anzeigen ---

const UNITS = [['cm', 1e-2], ['mm', 1e-3], ['µm', 1e-6], ['nm', 1e-9], ['pm', 1e-12], ['fm', 1e-15]];
function unitFor(m) {
  if (m >= 1e-2) return UNITS[0];
  if (m >= 1e-3) return UNITS[1];
  if (m >= 1e-6) return UNITS[2];
  if (m >= 1e-10 * 0.9999) return UNITS[3]; // bis 0,1 nm in Nanometern, wie üblich bei Atomen
  if (m >= 1e-12) return UNITS[4];
  return UNITS[5];
}

// Länge in Metern als Text mit zwei geltenden Ziffern: «0,28 nm», «70 µm», «0,001 fm».
function lengthText(m) {
  const [unit, f] = unitFor(m);
  const v = m / f;
  const e = Math.floor(log(v));
  const step = 10 ** (e - 1);
  const r = Math.round(v / step) * step;
  const digits = Math.max(0, 1 - e);
  let text = de(r, digits);
  if (digits > 0) text = text.replace(/,?0+$/, '');
  return `${text} ${unit}`;
}

// Zehnerpotenz als HTML: 10<sup>−2,7</sup> m
function powerHtml(s) {
  const r = Math.round(s * 10) / 10;
  const whole = Math.abs(r - Math.round(r)) < 0.05;
  return `10<sup>${de(r, whole ? 0 : 1)}</sup> m`;
}

const chapterTitle = (id) => chapters.find((c) => c.id === id)?.title ?? id;

// --- Anzeige: Skala am Rand, Bildbreite, Massstab, Station, Verweise, Sätze ---

function createOverlay({ min, max, mode, chapter }, state) {
  const el = h(`
    <div class="zoom-overlay">
      <div class="zoom-rail">
        <svg class="zoom-leaders" aria-hidden="true"></svg>
        <div class="zoom-marks" role="group" aria-label="Stationen"></div>
        <div class="zoom-track" role="slider" tabindex="0" aria-label="Bildbreite" aria-orientation="vertical">
          <div class="zoom-ticks"></div>
          <div class="zoom-thumb"></div>
        </div>
      </div>
      <section class="zoom-readout" aria-live="off">
        <p class="zoom-station"><b></b><span></span></p>
        <p class="zoom-width"><span class="zoom-width-label">Bildbreite</span><span class="zoom-width-value"></span><span class="zoom-power"></span></p>
        <div class="zoom-bar"><i></i><span></span></div>
        <p class="zoom-links"></p>
      </section>
      <p class="zoom-message" aria-live="polite"></p>
    </div>`);
  el.dataset.mode = mode;
  const rail = el.querySelector('.zoom-rail');
  const track = el.querySelector('.zoom-track');
  const thumb = el.querySelector('.zoom-thumb');
  const ticks = el.querySelector('.zoom-ticks');
  const marksBox = el.querySelector('.zoom-marks');
  const leaders = el.querySelector('.zoom-leaders');
  const stationName = el.querySelector('.zoom-station b');
  const stationSize = el.querySelector('.zoom-station span');
  const widthValue = el.querySelector('.zoom-width-value');
  const power = el.querySelector('.zoom-power');
  const bar = el.querySelector('.zoom-bar i');
  const barText = el.querySelector('.zoom-bar span');
  const links = el.querySelector('.zoom-links');
  const message = el.querySelector('.zoom-message');

  track.setAttribute('aria-valuemin', String(min));
  track.setAttribute('aria-valuemax', String(max));

  const frac = (s) => (max - s) / (max - min); // 0 oben, 1 unten

  // Marken für jede ganze Zehnerpotenz, beschriftet mit dem Exponenten.
  for (let k = Math.ceil(min); k <= Math.floor(max); k++) {
    const t = h('<span class="zoom-tick"></span>');
    t.style.top = `${frac(k) * 100}%`;
    t.dataset.label = de(k, 0);
    ticks.append(t);
  }

  // Stationen im Bereich als Knöpfe; die Beschriftung weicht aus, wenn zwei zu nah liegen.
  const marks = STATIONS.filter((st) => {
    const [top, bottom] = st.range ?? [st.s, st.s];
    return top >= min && bottom <= max;
  }).map((st) => {
    const b = h('<button type="button" class="zoom-mark"><span></span></button>');
    b.firstChild.textContent = st.name;
    const target = st.range ? clamp(st.range[0], min, max) : st.view;
    b.setAttribute('aria-label', `${st.name}, ${st.sizeText}`);
    b.addEventListener('click', () => state.flyTo(target));
    marksBox.append(b);
    if (st.range) {
      const span = h('<span class="zoom-range"></span>');
      const top = frac(Math.min(max, st.range[0]));
      const bottom = frac(Math.max(min, st.range[1]));
      span.style.top = `${top * 100}%`;
      span.style.height = `${(bottom - top) * 100}%`;
      ticks.append(span);
    } else {
      const dot = h('<span class="zoom-dot"></span>');
      dot.style.top = `${frac(st.s) * 100}%`;
      ticks.append(dot);
    }
    return { st, button: b, y: frac(st.range ? Math.min(max, st.range[0]) : st.s) };
  });

  el.layout = () => {
    const height = rail.clientHeight;
    const width = rail.clientWidth;
    if (!height) return;
    const gap = 17;
    const ys = marks.map((m) => m.y * height);
    const placed = ys.slice();
    for (let i = 1; i < placed.length; i++) placed[i] = Math.max(placed[i], placed[i - 1] + gap);
    const overflow = placed.length ? placed.at(-1) - height : 0;
    if (overflow > 0) {
      placed[placed.length - 1] -= overflow;
      for (let i = placed.length - 2; i >= 0; i--) placed[i] = Math.min(placed[i], placed[i + 1] - gap);
    }
    // Mitte der Spur: style.css, .zoom-track (right 26px, width 12px).
    const trackX = width - 32;
    let svg = '';
    marks.forEach((m, i) => {
      m.button.style.top = `${placed[i]}px`;
      svg += `<path d="M${trackX - 34} ${placed[i]} L${trackX - 24} ${placed[i]} L${trackX - 8} ${ys[i]}" />`;
    });
    leaders.setAttribute('viewBox', `0 0 ${width} ${height}`);
    leaders.innerHTML = svg;
  };

  // Ziehen und Tastatur am Regler.
  const fromPointer = (e) => {
    const r = track.getBoundingClientRect();
    return max - clamp((e.clientY - r.top) / r.height, 0, 1) * (max - min);
  };
  let dragging = false;
  track.addEventListener('pointerdown', (e) => {
    dragging = true;
    track.setPointerCapture(e.pointerId);
    state.jumpTo(fromPointer(e));
  });
  track.addEventListener('pointermove', (e) => { if (dragging) state.jumpTo(fromPointer(e)); });
  track.addEventListener('pointerup', () => { dragging = false; });
  track.addEventListener('pointercancel', () => { dragging = false; });
  track.addEventListener('keydown', (e) => {
    const step = { ArrowUp: KEY_STEP, ArrowRight: KEY_STEP, ArrowDown: -KEY_STEP, ArrowLeft: -KEY_STEP, PageUp: 1, PageDown: -1 }[e.key];
    if (step) state.nudge(step);
    else if (e.key === 'Home') state.flyTo(max);
    else if (e.key === 'End') state.flyTo(min);
    else return;
    e.preventDefault();
    e.stopPropagation();
  });
  rail.addEventListener('wheel', (e) => state.wheel(e), { passive: false });

  // Anzeige auf den Stand s bringen. pxPerMeter: Pixel pro Meter in der Bildebene.
  let last = {};
  const put = (key, node, value, html = false) => {
    if (last[key] === value) return;
    last[key] = value;
    if (html) node.innerHTML = value;
    else node.textContent = value;
  };

  el.update = (s, imageWidthPx) => {
    const width = 10 ** s;
    put('width', widthValue, lengthText(width));
    put('power', power, powerHtml(s), true);
    thumb.style.top = `${frac(s) * 100}%`;
    if (last.ariaNow !== s.toFixed(2)) {
      last.ariaNow = s.toFixed(2);
      track.setAttribute('aria-valuenow', last.ariaNow);
      track.setAttribute('aria-valuetext', `Bildbreite ${lengthText(width)}`);
    }

    // Massstab: 1, 2 oder 5 mal eine Zehnerpotenz, höchstens 150 Pixel lang.
    const pxPerM = imageWidthPx / width;
    const maxM = 150 / pxPerM;
    const e10 = 10 ** Math.floor(log(maxM));
    const nice = [5, 2, 1].map((f) => f * e10).find((v) => v <= maxM);
    bar.style.width = `${(nice * pxPerM).toFixed(1)}px`;
    put('bar', barText, lengthText(nice));

    // Aktuelle Station: im leeren Raum dieser, sonst die nächste.
    const empty = STATIONS.find((st) => st.range);
    let current = s <= empty.range[0] && s >= empty.range[1] ? empty : null;
    if (!current) {
      let best = Infinity;
      for (const st of STATIONS) {
        if (st.range) continue;
        const d = Math.abs(st.view - s);
        if (d < best) {
          best = d;
          current = st;
        }
      }
    }
    if (last.station !== current.id) {
      last.station = current.id;
      stationName.textContent = current.name;
      stationSize.textContent = current.sizeText;
      links.replaceChildren(...current.links.filter((id) => id !== chapter).map((id) => {
        const a = h('<a></a>');
        a.href = `#/kapitel/${id}`;
        a.textContent = `Zum Kapitel ${chapterTitle(id)} →`;
        return a;
      }));
      for (const m of marks) {
        if (m.st.id === current.id) m.button.setAttribute('aria-current', 'true');
        else m.button.removeAttribute('aria-current');
      }
    }

    // Die zwei Sätze, die die Karte tragen: die Leere und der Punkt.
    let text = '';
    if (s <= -10.8 && s >= -14.0) {
      text = `Du zoomst gerade durch das Innere des Atoms. Bis zum Kern fehlen noch ${de(s - S_PROTON, 1)} Zehnerpotenzen.`;
    } else if (s <= -16.8) {
      text = 'Keine messbare Grösse. Kleiner als ein Tausendstel des Protons.';
    }
    put('message', message, text);
    message.hidden = !text;
  };

  return el;
}

// --- Szene ---

// Optionen: min, max (Bereich von s), start (Anfangswert), mode ('map' für die Startseite,
// sonst Kapitel mit Textpanel), chapter (id des Kapitels; Verweise dorthin entfallen).
export function zoomScene({ min = -19, max = -2, start = max, mode = 'chapter', chapter = null } = {}) {
  return defineScene({
    camera: { position: [0, 0, CAMERA_Z], autoRotate: false },
    state: { s: start, target: start, auto: false, flight: null },

    build({ look, colors, group, state, stage, onFrame, onDispose }) {
      // Hier dreht nichts: Die Bühne gibt der Szene sonst Drehen und Zoomen.
      stage.controls.enabled = false;
      stage.controls.autoRotate = false;
      const canvas = stage.renderer.domElement;
      canvas.style.cursor = 'ns-resize';
      const hint = document.querySelector('.hint');
      if (hint) hint.hidden = true;

      // Leicht von oben gesehen: So zeigen auch die waagrechten Schichten der Hologramm-Wolken
      // ihre Fläche. Die Kamera selbst steht still.
      const root = new THREE.Group();
      root.rotation.x = TILT;
      group.add(root);

      // Stationen bauen.
      const items = [];
      for (const st of STATIONS) {
        const make = BUILD[st.id];
        if (!make) continue;
        const object = make({ look, colors });
        const holder = new THREE.Group();
        holder.add(object);
        prepareGain(holder);
        holder.visible = false;
        root.add(holder);
        items.push({ st, holder, clouds: collect(object, (o) => o.update && o.isPoints) });
      }

      // Quarks: Punkte, die beim Zoomen nicht wachsen. Das erste ist die Station «Quark».
      const pointSize = { nebula: 0.11, stardust: 0.09, hologram: 0.075 }[look.id];
      const quarks = QUARKS.map((q, i) => {
        const p = point({ look, color: colors[q.color], size: pointSize * (i === 0 ? 1.15 : 1) });
        const tag = label({ text: q.name, kind: 'value' });
        root.add(p, tag);
        return { q, p, tag };
      });
      const proton = items.find((it) => it.st.id === 'proton');

      // Quantenfeld: Fläche ohne Grösse, sie wächst nicht mit. Das Quark sitzt darauf als
      // Wellenpaket: eine örtlich begrenzte Schwingung des Feldes.
      const field = surface({
        look,
        color: colors.quark,
        size: 7,
        resolution: 96,
        height: (x, z, t) => {
          const r2 = x * x + z * z;
          return 0.16 * Math.exp(-r2 / (2 * 0.32 * 0.32)) * Math.cos(Math.sqrt(r2) * 13 - t * 2.4);
        },
        gain: { nebula: 0.9, stardust: 1, hologram: 0.8 }[look.id],
      });
      const fieldHolder = new THREE.Group();
      fieldHolder.rotation.x = 0.52 - TILT;
      fieldHolder.position.set(0, -0.02, 0);
      fieldHolder.add(field);
      prepareGain(fieldHolder);
      fieldHolder.visible = false;
      root.add(fieldHolder);

      // Bedienung: Mausrad, Ziehen, Pfeiltasten (die Befehle selbst stehen in hud).
      const onWheel = (e) => state.wheel(e);
      let drag = null;
      const onDown = (e) => {
        if (e.button !== 0) return;
        drag = e.clientY;
        canvas.setPointerCapture(e.pointerId);
      };
      const onMove = (e) => {
        if (drag === null) return;
        state.nudge((e.clientY - drag) * DRAG);
        drag = e.clientY;
      };
      const onUp = () => { drag = null; };
      const onKey = (e) => {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
        const step = { ArrowUp: KEY_STEP, ArrowDown: -KEY_STEP, PageUp: 1, PageDown: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        state.nudge(step);
      };
      canvas.addEventListener('wheel', onWheel, { passive: false });
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onUp);
      document.addEventListener('keydown', onKey);

      const overlay = state.overlay;
      const resize = new ResizeObserver(() => overlay.layout());
      resize.observe(overlay.querySelector('.zoom-rail'));
      onDispose(() => {
        canvas.removeEventListener('wheel', onWheel);
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
        document.removeEventListener('keydown', onKey);
        canvas.style.cursor = '';
        resize.disconnect();
      });

      const f = new THREE.Vector3();
      const rel = new THREE.Vector3();

      onFrame((t, dt) => {
        dt = Math.min(dt, 0.1);

        // s weiterführen: Fahrt zu einer Marke, «Zoom starten» oder weich zum Ziel.
        if (state.flight) {
          const fl = state.flight;
          fl.t += dt;
          const u = Math.min(1, fl.t / fl.duration);
          const e = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
          state.s = fl.from + (fl.to - fl.from) * e;
          state.target = state.s;
          if (u >= 1) state.flight = null;
        } else if (state.auto) {
          state.s = Math.max(min, state.s - AUTO_RATE * dt);
          state.target = state.s;
          if (state.s <= min) {
            state.auto = false;
            state.stopAuto?.();
          }
        } else {
          state.s += (state.target - state.s) * (1 - Math.exp(-dt * 9));
          if (Math.abs(state.target - state.s) < 1e-4) state.s = state.target;
        }
        const s = state.s;

        // Bildgeometrie: Pixel pro Szeneneinheit in der Ebene z = 0, Breite und Mitte des Bildes.
        const w = window.innerWidth;
        const hgt = window.innerHeight;
        const worldHeight = 2 * CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(stage.camera.fov) / 2);
        const pxPerUnit = hgt / worldHeight;
        const wide = w > 900;
        let left = mode === 'map' || !wide ? 0 : PANEL_RIGHT;
        const right = w - (wide ? RAIL_SPACE : 172);
        let top = 0;
        // Startseite: Die Mitte liegt neben dem Einstiegskasten oder, wenn er fast die ganze Breite
        // braucht, darunter.
        const intro = mode === 'map' ? document.querySelector('.map-intro') : null;
        if (intro) {
          const r = intro.getBoundingClientRect();
          if (r.right < w * 0.45) left = r.right + 16;
          else top = r.bottom;
        }
        const imageWidthPx = right - left;
        // Wo die Bühne den Ursprung hinlegt (stage.js, setViewOffset) und wo die Mitte sein soll.
        const originX = wide ? w / 2 + 190 : w / 2;
        const originY = wide ? hgt / 2 : hgt * 0.3;
        const centerX = (left + right) / 2;
        const centerY = mode === 'map' ? (Math.max(top, 60) + hgt) / 2 + 10 : wide ? hgt / 2 + 20 : (110 + hgt * 0.54) / 2;
        root.position.set((centerX - originX) / pxPerUnit, -(centerY - originY) / pxPerUnit, 0);

        // Meter in Szeneneinheiten.
        const imageWidth = imageWidthPx / pxPerUnit;
        const m2w = imageWidth / 10 ** s;
        focus(s, f);

        for (const it of items) {
          let g = visibility(it.st.show, s);
          // Dichte Wolken: Solange sie klein sind, liegen viele Punkte übereinander und brennen aus.
          // Die Helligkeit folgt darum der Fläche im Bild.
          if (it.st.dense) g *= Math.min(1, (10 ** (it.st.s - s) / 0.6) ** 2.2);
          it.holder.visible = g > 0.002;
          if (!it.holder.visible) continue;
          const k = (it.st.size / 2) * m2w; // Radius in Szeneneinheiten
          rel.copy(it.st.at).sub(f).multiplyScalar(m2w);
          it.holder.position.copy(rel);
          it.holder.scale.set(k, k, Math.min(k, Z_MAX / it.st.depth));
          // Grösse der Station im Verhältnis zur Bildbreite
          const ratio = 10 ** (it.st.s - s);
          const core = { nebula: clamp(0.6 / ratio, 0.3, 1), stardust: clamp(0.15 / ratio, 0.06, 1), hologram: 1 }[look.id];
          setGain(it.holder, g, core);
          for (const c of it.clouds) c.update(t, dt);
          // Beschriftungen nur nahe der eigenen Grösse.
          it.holder.traverse((o) => {
            if (o.userData.tag) o.element.style.opacity = String(g * (1 - smooth(0.25, 0.6, Math.abs(s - it.st.view))));
          });
        }

        // Quarks: Lage wächst mit dem Proton, Grösse nicht.
        const gp = smooth(S_PROTON + 1.5, S_PROTON + 1.1, s);
        const gpOut = visibility(proton.st.show, s);
        quarks.forEach(({ q, p, tag }, i) => {
          const g = i === 0 ? gp : gpOut;
          p.visible = g > 0.002;
          tag.visible = p.visible && Math.abs(s - S_PROTON) < 0.8;
          if (!p.visible) return;
          rel.copy(q.at).multiplyScalar(PROTON_UNIT).add(proton.st.at).sub(f).multiplyScalar(m2w);
          rel.z = clamp(rel.z, -0.3, 0.3);
          p.position.copy(rel);
          p.setGain(g);
          tag.position.set(rel.x, rel.y + pointSize * 0.55, rel.z);
          tag.setGain(g * (1 - smooth(0.4, 0.8, Math.abs(s - S_PROTON))));
        });

        // Quantenfeld
        const gf = smooth(-18.1, -18.8, s);
        fieldHolder.visible = gf > 0.002;
        if (fieldHolder.visible) {
          setGain(fieldHolder, gf);
          field.update(t);
        }

        overlay.update(s, imageWidthPx);
      });
    },

    hud({ state }) {
      // Befehle für Rad, Ziehen, Tasten, Regler und Marken. Sie ändern nur den Zustand und
      // gelten darum schon vor dem ersten Bild.
      const interrupt = () => {
        if (state.auto) state.stopAuto?.();
        state.auto = false;
        state.flight = null;
      };
      state.nudge = (ds) => {
        interrupt();
        state.target = clamp(state.target + ds, min, max);
      };
      state.jumpTo = (s) => {
        interrupt();
        state.target = clamp(s, min, max);
      };
      state.flyTo = (s) => {
        interrupt();
        const to = clamp(s, min, max);
        state.flight = { from: state.s, to, t: 0, duration: clamp(0.5 + 0.16 * Math.abs(to - state.s), 0.5, 3) };
      };
      state.wheel = (e) => {
        e.preventDefault();
        const scale = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
        state.nudge(-e.deltaY * scale * WHEEL);
      };
      const overlay = createOverlay({ min, max, mode, chapter }, state);
      state.overlay = overlay;
      // Für die Startseite: «Zoom starten» fährt langsam hinein, bis jemand eingreift.
      overlay.play = (onStop) => {
        if (state.s <= min + 0.01) {
          state.s = max;
          state.target = max;
        }
        state.flight = null;
        state.auto = true;
        state.stopAuto = () => {
          state.stopAuto = null;
          onStop?.();
        };
      };
      overlay.stop = () => {
        state.auto = false;
        state.stopAuto = null;
      };
      return overlay;
    },
  });
}

function collect(object, test) {
  const out = [];
  object.traverse((o) => { if (test(o)) out.push(o); });
  return out;
}
