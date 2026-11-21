import * as THREE from 'three';
import {
  defineScene, body, point, cloud, sampleDensity, line, circle, surface, label, dispose, slider, buttons, button, hud,
} from '../kit/index.js';
import { h, choice, de } from '../ui.js';

// Labor (#/labor): zeigt jeden Baustein des Look-Baukastens im aktiven Look. Entwicklungsseite.

const PARTS = [
  ['body', 'body'],
  ['point', 'point'],
  ['cloud', 'cloud'],
  ['line', 'line'],
  ['surface', 'surface'],
  ['label', 'label'],
  ['all', 'Alle'],
  ['gain', 'gain'],
  ['corners', 'smooth: false'],
  ['pointer', 'onPointer'],
  ['controls', 'Bedienelemente'],
  ['elements', 'Atomsorten'],
];

const SAME = (text) => ({ nebula: text, stardust: text, hologram: text });

// Beschreibung pro Baustein und Look, wie in docs/DESIGN.md.
const NOTES = {
  body: {
    nebula: 'Weiche Leuchtkugel mit Hof.',
    stardust: 'Kugel aus Punkten mit hellem Kern.',
    hologram: 'Glasschale mit Randleuchten und Scanlinien.',
  },
  point: {
    nebula: 'Lichtpunkt mit weitem, weichem Hof.',
    stardust: 'Scharfer Funke mit kleinem Hof.',
    hologram: 'Lichtpunkt mit Fadenkreuz-Ring.',
  },
  cloud: {
    nebula: 'Grosse, weiche, überlagerte Punkte.',
    stardust: 'Feine Punkte, bauen sich nach und nach auf.',
    hologram: 'Punkte in waagrechten Schichten auf einem schwach leuchtenden Volumen. Links gross, rechts klein: Beide müssen als Wolke lesbar sein. Rechts oben eine flache Scheibe mit layers: false, nur Volumen: Sie darf keine Punktreihen zeigen.',
  },
  line: {
    nebula: 'Weicher Leuchtschlauch.',
    stardust: 'Perlenkette aus Punkten.',
    hologram: 'Dünne scharfe Linie mit laufendem Strich.',
  },
  surface: {
    nebula: 'Glatte leuchtende Fläche.',
    stardust: 'Punktraster.',
    hologram: 'Drahtgitter.',
  },
  label: {
    nebula: 'HTML-Etikett in der Schrift des Looks.',
    stardust: 'HTML-Etikett in der Schrift des Looks.',
    hologram: 'HTML-Etikett in der Schrift des Looks.',
  },
  all: {
    nebula: 'Ein kleines Atom-Schaubild aus allen Bausteinen.',
    stardust: 'Ein kleines Atom-Schaubild aus allen Bausteinen.',
    hologram: 'Ein kleines Atom-Schaubild aus allen Bausteinen.',
  },
  gain: SAME('gain 1, 0,6 und 0,3 für body, point, line und label. Hinten verblasst eine Spur mit setGain.'),
  corners: SAME('Oben smooth: true, in der Mitte smooth: false, unten smooth: false mit width: 2.'),
  pointer: SAME('Klick in die Szene: Ein Punkt erscheint, wo der Strahl die Ebene z = 0 trifft. Höchstens acht, der älteste wird mit dispose entfernt.'),
  controls: SAME('slider, buttons und button im Textpanel, hud unten rechts.'),
  elements: SAME('colors.elements als body, darunter pos und neg als point zum Vergleich.'),
};

const v = (x, y, z) => new THREE.Vector3(x, y, z);

function at(object, x, y, z) {
  object.position.set(x, y, z);
  return object;
}

const BUILD = {
  body({ look, colors, group }) {
    group.add(
      at(body({ look, color: colors.pos, radius: 0.2 }), -0.7, 0, 0),
      at(body({ look, color: colors.neg, radius: 0.32 }), 0, 0, 0),
      at(body({ look, color: colors.nucleus, radius: 0.1 }), 0.65, 0, 0),
    );
  },

  point({ look, colors, group }) {
    const rows = [
      [['quark', 'Quark'], ['lepton', 'Lepton'], ['boson', 'Boson'], ['higgs', 'Higgs']],
      [['red', 'Rot'], ['green', 'Grün'], ['blue', 'Blau']],
    ];
    rows.forEach((row, r) => {
      row.forEach(([key, name], i) => {
        const x = (i - (row.length - 1) / 2) * 0.5;
        const y = r === 0 ? 0.3 : -0.35;
        group.add(at(point({ look, color: colors[key], size: 0.2 }), x, y, 0));
        group.add(at(label({ look, text: name }), x, y + 0.14, 0));
      });
    });
  },

  cloud({ look, colors, group, onFrame }) {
    // Kugelwolke mit Gauss-Verteilung, Standardabweichung 0,3 Szeneneinheiten.
    const positions = sampleDensity({
      density: (x, y, z) => Math.exp(-(x * x + y * y + z * z) / (2 * 0.3 * 0.3)),
      extent: 1.05,
      count: 30000,
      maxDensity: 1,
    });
    const c = cloud({ look, color: colors.neg, positions, reveal: true });
    group.add(c);
    onFrame((t, dt) => c.update(t, dt));
    // Hologramm: Daneben dieselbe Verteilung klein, mit einem Viertel der Punkte. Klein im Bild
    // zerfiel die Wolke früher in waagrechte Striche; so fällt es auf, wenn das wiederkommt.
    if (look.id !== 'hologram') return;
    c.position.x = -0.3;
    const small = cloud({
      look,
      color: colors.neg,
      positions: sampleDensity({
        density: (x, y, z) => Math.exp(-(x * x + y * y + z * z) / (2 * 0.08 * 0.08)),
        extent: 0.28,
        count: 7500,
        maxDensity: 1,
      }),
      reveal: true,
    });
    group.add(at(small, 0.95, 0, 0));
    onFrame((t, dt) => small.update(t, dt));
    // Flache Scheibe, von vorn gesehen: Mit Schichten fiele jede zu einer Punktreihe zusammen.
    const flat = cloud({
      look,
      color: colors.neg,
      positions: sampleDensity({
        density: (x, y, z) => Math.exp(-(x * x + y * y) / (2 * 0.12 * 0.12)) * (Math.abs(z) < 0.02 ? 1 : 0),
        extent: 0.3,
        count: 6000,
        maxDensity: 1,
      }),
      reveal: true,
      layers: false,
    });
    group.add(at(flat, 0.95, 0.62, 0));
    onFrame((t, dt) => flat.update(t, dt));
  },

  line({ look, colors, group, onFrame }) {
    const spiral = [];
    for (let i = 0; i <= 240; i++) {
      const u = i / 240;
      const a = u * Math.PI * 2 * 4;
      const r = 0.15 + 0.35 * u;
      spiral.push(v(Math.cos(a) * r, -0.6 + 1.2 * u, Math.sin(a) * r));
    }
    const circle = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      circle.push(v(Math.cos(a) * 0.8, 0, Math.sin(a) * 0.8));
    }
    const trail = line({ look, color: colors.pos, points: spiral });
    group.add(trail, line({ look, color: colors.neutral, points: circle, closed: true }));
    // Spur baut sich in 6 s auf, bleibt 3 s stehen, beginnt von vorn.
    onFrame((t) => trail.setProgress(Math.min(1, (t % 9) / 6)));
  },

  surface({ look, colors, group, onFrame }) {
    // Wellenpaket, das in x-Richtung über die Fläche läuft.
    const s = surface({
      look,
      color: colors.accent,
      size: 2.4,
      resolution: 96,
      height: (x, z, t) => {
        const x0 = ((t * 0.3) % 3) - 1.5;
        const env = Math.exp(-((x - x0) ** 2 + z * z) / (2 * 0.22 * 0.22));
        return 0.22 * env * Math.cos(14 * (x - x0) - t * 2);
      },
    });
    s.position.y = -0.3;
    group.add(s);
    onFrame((t) => s.update(t));
  },

  label({ look, colors, group, onFrame }) {
    const anchors = [v(-0.7, -0.25, 0.3), v(0.1, 0.45, -0.3), v(0.75, -0.05, 0.2)];
    for (const p of anchors) group.add(at(point({ look, color: colors.neutral, size: 0.08 }), p.x, p.y, p.z));
    const [a, b, c] = anchors;
    group.add(at(label({ look, text: 'Bezeichnung' }), a.x, a.y + 0.06, a.z));
    group.add(at(label({ look, text: `x ${de(b.x, 2)} · y ${de(b.y, 2)} · z ${de(b.z, 2)}`, kind: 'value' }), b.x, b.y + 0.06, b.z));
    const live = at(label({ look, text: '', kind: 'value' }), c.x, c.y + 0.06, c.z);
    group.add(live);
    onFrame((t, dt, stage) => live.setText(`Abstand zur Kamera ${de(stage.camera.position.distanceTo(c), 2)}`));
  },

  gain({ look, colors, group, onFrame }) {
    [1, 0.6, 0.3].forEach((gain, i) => {
      const x = (i - 1) * 0.75;
      group.add(at(body({ look, color: colors.pos, radius: 0.16, gain }), x, 0.32, 0));
      group.add(at(point({ look, color: colors.neg, size: 0.14, gain }), x, -0.12, 0));
      const pts = [v(x - 0.25, -0.42, 0), v(x, -0.32, 0), v(x + 0.25, -0.42, 0)];
      group.add(line({ look, color: colors.neutral, points: pts, gain }));
      group.add(at(label({ look, text: `gain ${de(gain, 1)}`, kind: 'value', gain }), x, 0.52, 0));
    });
    // Spur, die sich in 2 s aufbaut und dann in 3 s verblasst.
    const trail = line({ look, color: colors.accent, points: circle(1.1, 'xz', 96), closed: true });
    group.add(trail);
    onFrame((t) => {
      const u = t % 5;
      trail.setProgress(Math.min(1, u / 2));
      trail.setGain(u < 2 ? 1 : 1 - (u - 2) / 3);
    });
  },

  corners({ look, colors, group }) {
    const zigzag = (y) => Array.from({ length: 7 }, (_, i) => v(-0.9 + i * 0.3, y + (i % 2 ? 0.18 : -0.18), 0));
    group.add(line({ look, color: colors.neutral, points: zigzag(0.5) }));
    group.add(line({ look, color: colors.pos, points: zigzag(0), smooth: false }));
    group.add(line({ look, color: colors.neg, points: zigzag(-0.5), smooth: false, width: 2 }));
    // Geschlossenes Rechteck mit scharfen Ecken, waagrecht dahinter.
    const square = [v(-1, -0.85, -0.6), v(1, -0.85, -0.6), v(1, -0.85, 0.6), v(-1, -0.85, 0.6)];
    group.add(line({ look, color: colors.neutral, points: square, closed: true, smooth: false, gain: 0.6 }));
  },

  pointer({ look, colors, group, onPointer }) {
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    group.add(line({ look, color: colors.neutral, points: circle(0.9, 'xy', 96), closed: true, gain: 0.5 }));
    const count = at(label({ look, text: 'Klicks: 0', kind: 'value' }), 0, 0.98, 0);
    group.add(count);
    const marks = [];
    let clicks = 0;
    onPointer((raycaster) => {
      const hit = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(plane, hit)) return;
      const mark = at(point({ look, color: colors.pos, size: 0.1 }), hit.x, hit.y, 0);
      group.add(mark);
      marks.push(mark);
      if (marks.length > 8) dispose(marks.shift());
      count.setText(`Klicks: ${de(++clicks, 0)}`);
    });
  },

  controls({ look, colors, group, state }) {
    const pts = state.corners ? [v(-0.5, -0.4, 0), v(0.5, -0.4, 0), v(0, 0.47, 0)] : circle(0.55, 'xy', 96);
    group.add(line({ look, color: colors.neutral, points: pts, closed: true, smooth: !state.corners }));
    const b = body({ look, color: colors[state.color], radius: 0.25, gain: state.gain });
    group.add(b);
    state.setGain = (gain) => b.setGain(gain);
  },

  elements({ look, colors, group }) {
    const entries = Object.entries(colors.elements);
    entries.forEach(([key, value], i) => {
      const x = (i - (entries.length - 1) / 2) * 0.36;
      group.add(at(body({ look, color: value, radius: 0.12 }), x, 0.25, 0));
      group.add(at(label({ look, text: key === 'other' ? 'andere' : key }), x, 0.42, 0));
    });
    [['pos', -0.3], ['neg', 0.3]].forEach(([key, x]) => {
      group.add(at(point({ look, color: colors[key], size: 0.16 }), x, -0.35, 0));
      group.add(at(label({ look, text: key }), x, -0.24, 0));
    });
  },

  all({ look, colors, group, onFrame }) {
    // Atom-Schaubild: Kern, Elektronenwolke (1s-Dichte), Coulomb-Potential darunter und ein
    // Photon, das auf das Atom zuläuft.
    group.add(body({ look, color: colors.nucleus, radius: 0.07 }));
    const positions = sampleDensity({
      density: (x, y, z) => Math.exp(-2 * Math.sqrt(x * x + y * y + z * z) / 0.17),
      extent: 0.95,
      count: 20000,
      maxDensity: 1,
    });
    const electrons = cloud({ look, color: colors.neg, positions });
    group.add(electrons);

    const well = surface({
      look,
      color: colors.neutral,
      size: 2.2,
      resolution: 72,
      height: (x, z) => -0.06 / Math.sqrt(x * x + z * z + 0.012),
    });
    well.position.y = -0.55;
    group.add(well);

    // Photon: Wellenlinie von rechts auf das Atom zu.
    const path = (u) => v(1.6 - 1.05 * u, 0.35 - 0.2 * u, 0.06 * Math.sin(u * 40));
    const wave = [];
    for (let i = 0; i <= 160; i++) wave.push(path(i / 160));
    const photonLine = line({ look, color: colors.boson, points: wave });
    const photon = point({ look, color: colors.boson, size: 0.14 });
    group.add(photonLine, photon);

    const tag = (text, x, y, z) => group.add(at(label({ look, text }), x, y, z));
    tag('Kern (nicht massstäblich)', 0, 0.09, 0);
    tag('Elektronenwolke', -0.45, 0.4, 0);
    tag('Potential', 0.75, -0.62, 0.35);
    const photonTag = label({ look, text: 'Photon' });
    group.add(photonTag);

    onFrame((t, dt) => {
      electrons.update(t, dt);
      const u = Math.min(1, (t % 6) / 4.5);
      photonLine.setProgress(u);
      photon.position.copy(path(u));
      photonTag.position.copy(photon.position).add(v(0, 0.05, 0));
    });
  },
};

// Farbtafel: die Atomsorten (colors.elements) stehen als elements.H usw. in der Liste.
const swatches = (colors) => Object.entries(colors).flatMap(([key, value]) =>
  typeof value === 'string' ? [[key, value]] : Object.entries(value).map(([k, v]) => [`${key}.${k}`, v]));

export default function lab(root, stage) {
  const ui = h(`
    <div class="scene-ui lab-ui">
      <div class="lab-parts" role="group" aria-label="Baustein wählen"></div>
      <p class="look-note"></p>
      <div class="kit-ui lab-controls" hidden></div>
      <ul class="lab-colors" aria-label="Farbschlüssel des Looks"></ul>
    </div>`);
  // Messwerte für die Abnahme, mit dem Baukasten-Teil hud. Das Beispiel «Bedienelemente» hängt
  // seine Werte an.
  const STATS = [['Bilder/s', '–'], ['Geometrien', '–'], ['Texturen', '–']];
  const display = hud(STATS);
  let showPart = null;

  // Beschreibung und Farbtafel für Baustein und Look.
  function paint(look, part) {
    showPart(part);
    ui.querySelector('.look-note').textContent = NOTES[part][look.id];
    ui.querySelector('.lab-controls').hidden = part !== 'controls';
    ui.querySelector('.lab-colors').replaceChildren(...swatches(look.colors).map(([key, value]) => {
      const item = h('<li><i></i><span class="key"></span><span class="hex"></span></li>');
      item.querySelector('i').style.background = value;
      item.querySelector('i').style.boxShadow = `0 0 10px ${value}`;
      item.querySelector('.key').textContent = key;
      item.querySelector('.hex').textContent = value;
      return item;
    }));
  }

  // Beispiel für die Bedienelemente: Regler für die Helligkeit, Knopfgruppe für die Farbe,
  // Schalter für Ecken, Knopf zum Zurücksetzen. Die Werte stehen zusätzlich in der Anzeige.
  function controls(state, rebuild) {
    const START = { gain: 0.6, color: 'pos', corners: false };
    const showValues = () => {
      display.fill([...STATS, ['Helligkeit', `${de(state.gain * 100, 0)} %`], ['Farbe', state.color]], 'Beispiel: Werte der Bedienelemente.');
    };
    const gain = slider({
      label: 'Helligkeit',
      min: 0, max: 100, step: 5, value: state.gain * 100, unit: '%',
      onInput: (value) => {
        state.gain = value / 100;
        state.setGain?.(state.gain);
        showValues();
      },
    });
    const color = buttons({
      label: 'Farbe',
      entries: [['pos', 'pos'], ['neg', 'neg'], ['neutral', 'neutral']],
      value: state.color,
      onPick: (key) => {
        state.color = key;
        showValues();
        rebuild();
      },
    });
    const corners = button({
      label: 'Ecken',
      toggle: true,
      onClick: (on) => {
        state.corners = on;
        rebuild();
      },
    });
    const reset = button({
      label: 'Zurücksetzen',
      onClick: () => {
        Object.assign(state, START);
        gain.set(state.gain * 100);
        color.set(state.color);
        corners.set(false);
        showValues();
        rebuild();
      },
    });
    const row = h('<div class="kit-row"></div>');
    row.append(corners, reset);
    ui.querySelector('.lab-controls').append(gain, color, row);
    return showValues;
  }

  let showValues = null;
  const createScene = defineScene({
    camera: { position: [0, 0.7, 3.4], autoRotate: true },
    state: { part: 'all', gain: 0.6, color: 'pos', corners: false },
    build(args) {
      paint(args.look, args.state.part);
      BUILD[args.state.part](args);
    },
    ui({ state, rebuild }) {
      showPart = choice(ui.querySelector('.lab-parts'), PARTS, (part) => {
        state.part = part;
        if (part === 'controls') showValues();
        else display.fill(STATS);
        rebuild();
      });
      showValues = controls(state, rebuild);
      return ui;
    },
    hud: () => display,
  });

  const panel = h(`
    <main class="panel lab-panel">
      <p class="eyebrow">Entwicklung · Labor</p>
      <h1>Look-Baukasten</h1>
      <p class="note">Jeder Baustein im aktiven Look. Den Look wechselst du oben rechts.</p>
    </main>`);
  const scene = createScene();
  panel.append(ui);
  root.replaceChildren(panel);
  document.body.append(display);
  stage.setScene(scene);

  // Messwerte für die Abnahme: Bilder pro Sekunde und Speicher des Renderers.
  let frames = 0;
  let since = performance.now();
  let alive = true;
  const tick = () => {
    if (!alive) return;
    frames++;
    const now = performance.now();
    if (now - since > 1000) {
      const { geometries, textures } = stage.renderer.info.memory;
      STATS[0][1] = de((frames * 1000) / (now - since), 0);
      STATS[1][1] = de(geometries, 0);
      STATS[2][1] = de(textures, 0);
      for (const [name, value] of STATS) display.set(name, value);
      frames = 0;
      since = now;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  const hint = document.querySelector('.hint');
  hint.hidden = false;
  return () => {
    alive = false;
    hint.hidden = true;
    display.remove();
    stage.setScene(null);
  };
}
