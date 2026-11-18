import { slider, buttons, hud } from '../../../../kit/index.js';
import { h } from '../../../../ui.js';
import { wavelengthToColor, VISIBLE_MIN } from '../../../../physics/wavelength.js';
import { createPlot, corners, text } from '../../05-quantenmechanik/scenes/lib/plot.js';
import { lengthText, rgb } from './lib/units.js';

// Flache Szene: zwei leuchtende Punkte im Abstand der Grösse eines Gegenstands, betrachtet mit
// einer Welle einstellbarer Länge. Jeder Punkt wird zu einer Glockenkurve mit σ = λ/4; zwei Punkte
// erscheinen damit getrennt, sobald ihr Abstand grösser ist als rund λ/2 (Abbe, Auflösungsgrenze
// des Lichtmikroskops rund 200 nm, FAKTEN.md). Das Bildfeld ist rund, viermal so breit wie der
// Abstand und mindestens zweieinhalb Wellenlängen breit, damit ein verwaschener Fleck als Fleck
// erscheint und nicht das ganze Feld füllt. Grössen aus FAKTEN.md. Grenze Ultraviolett–Röntgen bei 10 nm: üblicher Wert, nicht in
// FAKTEN.md.

const OBJECTS = {
  cell: { name: 'Zelle', what: 'rotes Blutkörperchen', d: 7000 },
  virus: { name: 'Virus', what: 'Grippevirus', d: 100 },
  molecule: { name: 'Molekül', what: 'DNA-Doppelhelix', d: 2 },
  atom: { name: 'Atom', what: 'Wasserstoffatom', d: 0.11 },
};
const L_MAX = 700; // nm
const L_MIN = 0.01;
const STEPS = 1000;
const lambdaOf = (v) => L_MAX * (L_MIN / L_MAX) ** (v / STEPS);
const FIELD = 4; // Bildfeld in Vielfachen des Abstands …
const FIELD_WAVES = 2.5; // … und mindestens so viele Wellenlängen
const fieldOf = (d, nm) => Math.max(FIELD * d, FIELD_WAVES * nm);
const GRID = 120; // Rechengitter

function radiation(nm) {
  if (nm >= VISIBLE_MIN) return 'sichtbares Licht';
  if (nm >= 10) return 'Ultraviolett';
  return 'Röntgen';
}

const CSS = `
.k10-res canvas { position: absolute; border-radius: 50%; }
.k10-res .k10-wave { fill: none; stroke: var(--c); stroke-width: 1.6; }
.k10-res .k10-ring { fill: none; stroke: var(--line); stroke-width: 1; }
.k10-res .k10-mark { stroke: var(--text); stroke-width: 2; opacity: 0.8; }
[data-look='hologram'] .k10-res canvas { border-radius: 50%; }
[data-look='hologram'] .k10-res .k10-ring { stroke: var(--accent); stroke-opacity: 0.45; }
[data-look='nebula'] .k10-res .k10-wave { filter: drop-shadow(0 0 3px var(--c)); }
[data-look='stardust'] .k10-res .k10-wave { stroke-dasharray: 0 3.6; stroke-linecap: round; stroke-width: 2.2; }
`;

export default function createScene() {
  const state = { object: 'virus', v: 0 };
  const plot = createPlot('Zwei Punkte, betrachtet mit einer Welle einstellbarer Länge');
  const { element, svg } = plot;
  element.classList.add('k10-res');
  element.insertAdjacentHTML('afterbegin', `<style>${CSS}</style>`);
  const canvas = document.createElement('canvas');
  element.insertBefore(canvas, svg);
  const small = document.createElement('canvas');
  small.width = GRID;
  small.height = GRID;
  let look = null;
  let disc = null; // { cx, cy, r } in Pixeln

  const lambda = () => lambdaOf(state.v);
  const lightColor = () => {
    const nm = lambda();
    return nm >= VISIBLE_MIN ? wavelengthToColor(nm) : look.colors.accent;
  };

  // Helligkeit im Rechengitter: zwei Glockenkurven, auf den Höchstwert bezogen.
  function intensity() {
    const d = OBJECTS[state.object].d;
    const W = fieldOf(d, lambda());
    const s = lambda() / 4;
    const I = new Float32Array(GRID * GRID);
    let max = 0;
    for (let j = 0; j < GRID; j++) {
      const y = ((j + 0.5) / GRID - 0.5) * W;
      for (let i = 0; i < GRID; i++) {
        const x = ((i + 0.5) / GRID - 0.5) * W;
        const a = Math.exp(-((x - d / 2) ** 2 + y * y) / (2 * s * s));
        const b = Math.exp(-((x + d / 2) ** 2 + y * y) / (2 * s * s));
        const v = a + b;
        I[j * GRID + i] = v;
        if (v > max) max = v;
      }
    }
    for (let k = 0; k < I.length; k++) I[k] /= max || 1;
    return I;
  }

  function paint() {
    if (!disc || !look) return;
    const size = Math.round(disc.r * 2);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * ratio);
    canvas.height = Math.round(size * ratio);
    Object.assign(canvas.style, { left: `${disc.cx - disc.r}px`, top: `${disc.cy - disc.r}px`, width: `${size}px`, height: `${size}px` });
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    ctx.clearRect(0, 0, W, W);
    const I = intensity();
    const c = rgb(lightColor());
    const [cr, cg, cb] = c.split(',').map(Number);
    const inside = (i, j) => (i + 0.5 - GRID / 2) ** 2 + (j + 0.5 - GRID / 2) ** 2 < (GRID / 2) ** 2;

    if (look.id === 'stardust') {
      // Einzelne Treffer, häufiger, wo es heller ist: so baut ein Sensor das Bild auf.
      const n = 2600;
      const dot = Math.max(1, ratio * 1.1);
      ctx.fillStyle = `rgba(${c}, 0.9)`;
      let placed = 0;
      for (let tries = 0; placed < n && tries < n * 60; tries++) {
        const u = Math.random();
        const w = Math.random();
        const i = Math.floor(u * GRID);
        const j = Math.floor(w * GRID);
        if (!inside(i, j) || Math.random() > I[j * GRID + i]) continue;
        ctx.fillRect(u * W - dot / 2, w * W - dot / 2, dot, dot);
        placed++;
      }
      // Feiner Grundschimmer, damit auch der verwaschene Fleck als Fläche lesbar bleibt.
      draw(ctx, I, (v) => [cr, cg, cb, 0.18 * v], inside, W);
    } else if (look.id === 'hologram') {
      // Höhenlinien der Helligkeit über einer schwachen Füllung, dazu Zeilen wie auf einem Schirm.
      draw(ctx, I, (v) => {
        const band = Math.abs((v * 6) % 1 - 0.5) > 0.42 && v > 0.08 ? 0.9 : 0;
        return [cr, cg, cb, 0.22 * v + band * (0.35 + 0.65 * v)];
      }, inside, W, false);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      for (let y = 0; y < W; y += 3 * ratio) ctx.fillRect(0, y, W, ratio);
    } else {
      // Weiches Leuchten.
      draw(ctx, I, (v) => [cr, cg, cb, Math.min(1, v ** 1.2 * 0.95)], inside, W);
    }
  }

  // Zeichnet das Gitter über eine kleine Leinwand vergrössert auf die Bildfläche.
  function draw(ctx, I, colorOf, inside, W, smooth = true) {
    const sctx = small.getContext('2d');
    const img = sctx.createImageData(GRID, GRID);
    for (let j = 0; j < GRID; j++) {
      for (let i = 0; i < GRID; i++) {
        const k = j * GRID + i;
        if (!inside(i, j)) continue;
        const [r, g, b, a] = colorOf(I[k]);
        img.data.set([r, g, b, Math.round(Math.min(1, a) * 255)], k * 4);
      }
    }
    sctx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = smooth;
    ctx.drawImage(small, 0, 0, W, W);
  }

  plot.onDraw((r) => {
    const narrow = r.narrow;
    const titleH = narrow ? 0 : 26;
    const below = narrow ? 52 : 84; // Platz unter dem Bild für Massstab und Welle
    const rad = Math.max(30, Math.min((r.x1 - r.x0) / 2 - 20, (r.y1 - r.y0 - titleH - below) / 2 - 6, 240));
    const cx = (r.x0 + r.x1) / 2;
    const cy = r.y0 + titleH + 6 + rad;
    disc = { cx, cy, r: rad };
    const o = OBJECTS[state.object];
    const nm = lambda();
    const W = fieldOf(o.d, nm);
    const pxPerNm = (2 * rad) / W;
    // Massstab: der Abstand der beiden Punkte
    const yS = cy + rad + 18;
    const xa = cx - (o.d / 2) * pxPerNm;
    const xb = cx + (o.d / 2) * pxPerNm;
    // Welle im selben Massstab, wenn sie ins Bild passt
    const yW = yS + (narrow ? 26 : 34);
    // Die Welle passt immer ins Bild: Das Feld ist mindestens zweieinhalb Wellenlängen breit.
    const amp = narrow ? 6 : 9;
    let path = '';
    for (let x = cx - rad; x <= cx + rad; x += 1.5) path += `${path ? 'L' : 'M'}${x.toFixed(1)} ${(yW + amp * Math.sin(((x - cx) / (nm * pxPerNm)) * 2 * Math.PI)).toFixed(1)}`;
    let wave = `<path class="k10-wave" style="--c: ${lightColor()}" d="${path}" />`;
    wave += text(cx + rad + 12, yW + 4, `Welle ${lengthText(nm)}`, '', 'start');
    svg.innerHTML = `
      ${narrow ? '' : text(r.x0 + 8, r.y0 + 16, `${o.name}: zwei Punkte im Abstand ${lengthText(o.d)}`, 'k5-title')}
      ${corners(cx - rad - 8, cy - rad - 8, cx + rad + 8, cy + rad + 8)}
      <circle class="k10-ring" cx="${cx}" cy="${cy}" r="${rad + 1}" />
      ${[xa, xb].map((x) => `<path class="k10-mark" d="M${x} ${cy - rad - 14}V${cy - rad - 4}M${x} ${cy + rad + 4}V${cy + rad + 10}" />`).join('')}
      <line class="k5-axis" x1="${xa}" y1="${yS}" x2="${xb}" y2="${yS}" />
      <line class="k5-axis" x1="${xa}" y1="${yS - 5}" x2="${xa}" y2="${yS + 5}" />
      <line class="k5-axis" x1="${xb}" y1="${yS - 5}" x2="${xb}" y2="${yS + 5}" />
      ${text(xb + 8, yS + 4, `Abstand ${lengthText(o.d)}`, 'k5-strong', 'start')}
      ${text(cx - rad - 12, cy + rad - 4, `Bildfeld ${lengthText(W)}`, '', 'end')}
      ${wave}`;
    paint();
  });

  // --- Bedienelemente und Anzeige ---
  const ui = h('<div class="scene-ui kit-ui"></div>');
  const lam = slider({
    label: 'Wellenlänge',
    min: 0, max: STEPS, step: 1, value: state.v,
    // Die Einheit wechselt (nm, pm) und steht darum im Wert. Logarithmische Skala.
    format: (v) => lengthText(lambdaOf(v)),
    onInput: (v) => {
      state.v = v;
      refresh();
    },
  });
  ui.append(
    buttons({
      label: 'Gegenstand',
      entries: Object.entries(OBJECTS).map(([k, o]) => [k, o.name]),
      value: state.object,
      onPick: (k) => {
        state.object = k;
        refresh();
      },
    }),
    lam,
  );

  const display = hud([
    ['Gegenstand', ''],
    ['Abstand', ''],
    ['Wellenlänge', ''],
    ['Strahlung', ''],
    ['Grenze λ/2', '', 'physik'],
    ['Bild', ''],
  ], 'Ultraviolett und Röntgen sind unsichtbar; das Bild zeigt sie in der Akzentfarbe.');
  display.classList.add('k4-hud');

  function refresh() {
    const o = OBJECTS[state.object];
    const nm = lambda();
    display.set('Gegenstand', o.what);
    display.set('Abstand', lengthText(o.d));
    display.set('Wellenlänge', lengthText(nm));
    display.set('Strahlung', radiation(nm));
    display.set('Grenze λ/2', lengthText(nm / 2));
    display.set('Bild', o.d > nm / 2 ? 'zwei Punkte getrennt' : 'ein verwaschener Fleck');
    plot.redraw();
  }

  return {
    flat: true,
    element,
    ui,
    hud: display,
    setLook(next) {
      look = next;
      refresh();
    },
    update() { plot.update(); },
    dispose() {},
  };
}
