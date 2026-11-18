import { buttons, hud } from '../../../../kit/index.js';
import { h, keepCase } from '../../../../ui.js';
import { createPlot, text } from '../../../../kit/plot.js';
import { drawCurve, A_MAX } from './lib/curve.js';

// Flache Szene: das Diagramm aus «bindungsenergie» mit drei eingefärbten Bereichen, je nachdem, wo
// die Kerne entstehen. Ein Klick auf einen Bereich (oder auf seinen Knopf) zeigt zwei Sätze dazu.
// Farben: Urknall in der Farbe des Wasserstoffs, Sterne im Akzent, schwere Elemente in der Farbe
// der «übrigen» Atomsorten.

const REGIONS = [
  {
    id: 'urknall', name: 'Urknall', from: 0, to: 4.5, hit: 9, color: 'var(--element-h)', range: 'Massenzahl 1 bis 4',
    text: 'Wasserstoff und Helium entstanden kurz nach dem Urknall. Auf drei Teile Wasserstoff kam rund ein Teil Helium, gemessen an der Masse.',
  },
  {
    id: 'sterne', name: 'Sterne', from: 4.5, to: 57, hit: 57, color: 'var(--accent)', range: 'bis Eisen-56',
    text: 'Sterne verschmelzen leichte Kerne zu immer schwereren, bis hin zum Eisen. Jeder Schritt liefert Energie, davon leuchten sie.',
  },
  {
    id: 'explosionen', name: 'Explosionen und Neutronensterne', short: 'Explosionen', from: 57, to: A_MAX, hit: A_MAX, color: 'var(--element-other)', range: 'schwerer als Eisen',
    // In Sternenstaub ist diese Farbe ein dunkles Violett; mit derselben Deckkraft wie die anderen
    // Bereiche verschwindet sie fast im Hintergrund. Höchstens 0,3, damit die Schrift lesbar bleibt.
    boost: { stardust: 1.8 },
    text: 'Jenseits von Eisen kostet die Fusion Energie, statt welche zu liefern. Schwerere Kerne entstehen in Sternexplosionen und beim Zusammenstoss von Neutronensternen.',
  },
];
const byId = Object.fromEntries(REGIONS.map((r) => [r.id, r]));

const CSS = `
.k6-info { position: absolute; max-width: 380px; padding: 12px 16px; font-size: 14.5px; line-height: 1.5; color: var(--text);
  border-left: 2px solid var(--c); background: color-mix(in srgb, var(--bg) 82%, transparent); pointer-events: none; }
.k6-info b { display: block; margin-bottom: 4px; font-family: var(--mono); font-size: 12px; font-weight: 400; letter-spacing: 0.1em; text-transform: uppercase; color: var(--c); }
[data-look='hologram'] .k6-info { border: 1px solid var(--line); border-left: 2px solid var(--c); }
.k6-region { cursor: pointer; }
`;

export default function createScene() {
  const state = { id: null };
  const plot = createPlot('Bindungsenergie pro Nukleon mit den Orten, an denen die Kerne entstehen');
  const { element, svg } = plot;
  element.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
  const info = h('<div class="k6-info"><b></b><span></span></div>');
  element.append(info);
  let geo = null;
  let lookId = null;

  function regions({ X, yTop, yBot }) {
    return REGIONS.map((r) => {
      const on = state.id === r.id;
      const k = r.boost?.[lookId] ?? 1;
      const x0 = X(r.from);
      const x1 = X(r.to);
      return `
        <rect x="${x0}" y="${yTop}" width="${x1 - x0}" height="${yBot - yTop}" style="fill: ${r.color}; opacity: ${Math.min(0.3, k * (on ? 0.24 : state.id ? 0.06 : 0.12))}" />
        <line x1="${x1}" y1="${yTop}" x2="${x1}" y2="${yBot}" style="stroke: ${r.color}; stroke-opacity: 0.5; stroke-dasharray: 2 4" />`;
    }).join('');
  }

  // Auf breiten Fenstern oben in den Bereichen; unter 900 px in der leeren Mitte des Diagramms, mit
  // kurzen Namen, weil oben die Messpunkte beschriftet sind.
  function labels(narrow) {
    const { X, Y, yTop } = geo;
    return REGIONS.map((r, i) => {
      const on = state.id === r.id;
      // Urknall: schmaler Bereich, die Beschriftung steht rechts daneben.
      const x = i === 0 ? X(r.to) + 8 : (X(r.from) + X(r.to)) / 2;
      const y = narrow ? Y(i === 0 ? 3 : 4.6) : yTop + (i === 0 ? 34 : 18);
      const name = narrow ? (r.short ?? r.name) : r.name;
      return text(x, y, name, 'k5-strong', i === 0 ? 'start' : 'middle', `style="fill: ${r.color}; font-weight: ${on ? 600 : 400}"`);
    }).join('');
  }

  function show() {
    const r = byId[state.id];
    info.style.setProperty('--c', r ? r.color : 'var(--muted)');
    const title = r ? `${r.name} · ${r.range}` : 'Woher die Kerne kommen';
    info.querySelector('b').textContent = title;
    keepCase(info.querySelector('b'), title);
    info.querySelector('span').textContent = r ? r.text : 'Klicke auf einen der drei Bereiche.';
    plot.redraw();
    showNote();
  }

  let narrow = false;
  let noted = null;
  function showNote() {
    const r = byId[state.id];
    const key = `${state.id}-${narrow}`;
    if (key === noted) return;
    noted = key;
    const note = 'Linie: Tröpfchenformel. Punkte: gemessen.';
    display.fill([['Bereich', r ? r.name : '–'], ['Massenzahlen', r ? r.range : '–']], narrow && r ? r.text : note);
    // Die zwei Sätze sind hier Inhalt, nicht Fussnote: so gross wie die Messwerte.
    if (narrow && r) display.querySelector('.wide').style.fontSize = '12px';
  }

  plot.onDraw((rect) => {
    geo = drawCurve(rect, { under: regions });
    svg.innerHTML = geo.svg + labels(rect.narrow);
    // Unter 900 px ist kein Platz für den Kasten; die Sätze stehen dann in der Messwert-Anzeige.
    info.style.display = rect.narrow ? 'none' : '';
    narrow = rect.narrow;
    showNote();
    // Kasten im leeren Feld unter der Kurve, rechts vom Sterne-Bereich.
    info.style.left = `${geo.X(rect.narrow ? 20 : 70)}px`;
    info.style.top = `${geo.Y(rect.narrow ? 6.2 : 6)}px`;
    info.style.maxWidth = `${Math.min(380, geo.x1 - geo.X(rect.narrow ? 20 : 70) - 10)}px`;
  });

  const click = (e) => {
    if (!geo) return;
    const box = svg.getBoundingClientRect();
    const y = e.clientY - box.top;
    if (y < geo.yTop - 10 || y > geo.yBot + 10) return;
    const A = geo.A(e.clientX - box.left);
    if (A < 0 || A > A_MAX) return;
    const r = REGIONS.find((q) => A <= q.hit);
    pick(r.id);
  };
  element.addEventListener('click', click);
  svg.classList.add('k6-region');

  const ui = h('<div class="scene-ui kit-ui"></div>');
  const group = buttons({
    label: 'Bereich',
    entries: REGIONS.map((r) => [r.id, r.id === 'explosionen' ? 'Explosionen' : r.name]),
    value: null,
    onPick: (id) => pick(id),
  });
  ui.append(group);

  function pick(id) {
    state.id = id;
    group.set(id);
    show();
  }

  const display = hud([['Bereich', '–'], ['Massenzahlen', '–']], 'Linie: Tröpfchenformel. Punkte: gemessen.');
  display.classList.add('k4-hud');
  show();

  return {
    flat: true,
    element,
    ui,
    hud: display,
    setLook(look) {
      lookId = look.id;
      plot.redraw();
    },
    update() { plot.update(); },
    dispose() { element.removeEventListener('click', click); },
  };
}
