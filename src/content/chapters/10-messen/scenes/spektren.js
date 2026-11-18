import { buttons, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { wavelengthToColor } from '../../../../physics/wavelength.js';
import { createPlot, corners, text } from '../../05-quantenmechanik/scenes/lib/plot.js';

// Flache Szene: Spektrum einer Probe von 380 bis 750 nm, darunter die drei Vergleichsspektren.
// Leuchtendes Gas: helle Linien auf Schwarz. Durchleuchtetes Gas: dunkle Linien im Regenbogen.
// «Unbekannte Probe»: ein Element oder eine Mischung aus zweien, zufällig gewählt; man tippt, was
// drin ist. Wellenlängen aus FAKTEN.md. Alle Linien gleich hell (Modell-Hinweis im Text).

const LO = 380;
const HI = 750;
const ELEMENTS = {
  H: { name: 'Wasserstoff', lines: [410.2, 434.0, 486.1, 656.3] },
  He: { name: 'Helium', lines: [447.1, 501.6, 587.6, 667.8] },
  Na: { name: 'Natrium', lines: [589.0, 589.6] },
};
const KEYS = Object.keys(ELEMENTS);
// Mögliche unbekannte Proben: jedes Element allein und jedes Paar.
const SAMPLES = [['H'], ['He'], ['Na'], ['H', 'He'], ['H', 'Na'], ['He', 'Na']];

const CSS = `
.k10-spec .k10-line { stroke: var(--c); stroke-width: 2.4; }
.k10-spec .k10-dark { stroke: var(--bg); stroke-width: 3.2; }
.k10-spec .k10-strip { stroke: var(--line); stroke-width: 1; fill: var(--bg); }
.k10-spec .k10-ref.on .k10-strip { stroke: var(--accent); }
.k10-spec .k10-ref text.k10-name { fill: var(--muted); font-size: 13px; }
.k10-spec .k10-ref.on text.k10-name { fill: var(--text); }
[data-look='nebula'] .k10-spec .k10-line { filter: drop-shadow(0 0 3px var(--c)) drop-shadow(0 0 8px var(--c)); }
[data-look='nebula'] .k10-spec .k10-strip { rx: 6px; }
[data-look='stardust'] .k10-spec .k10-line { stroke-dasharray: 0 3.4; stroke-linecap: round; stroke-width: 2.6; filter: drop-shadow(0 0 2px var(--c)); }
[data-look='stardust'] .k10-spec .k10-strip { stroke-dasharray: 1 3; }
[data-look='hologram'] .k10-spec .k10-line { stroke-width: 1.6; filter: drop-shadow(0 0 2px var(--c)); }
[data-look='hologram'] .k10-spec .k10-ref text.k10-name { text-transform: uppercase; letter-spacing: 0.08em; font-size: 12px; }
`;

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export default function createScene() {
  // mode: 'emit' oder 'absorb'; sample: Liste der Elemente der gezeigten Probe; unknown: Probe
  // verdeckt; guess: getippte Elemente; result: Text nach dem Prüfen.
  const state = { element: 'H', mode: 'emit', sample: ['H'], unknown: false, guess: new Set(), result: '' };
  const plot = createPlot('Spektrum einer Probe und drei Vergleichsspektren');
  const { element, svg } = plot;
  element.classList.add('k10-spec');
  element.insertAdjacentHTML('afterbegin', `<style>${CSS}</style>`);

  const gradient = () => {
    const stops = [];
    for (let nm = LO; nm <= HI; nm += 10) stops.push(`<stop offset="${((nm - LO) / (HI - LO)).toFixed(3)}" stop-color="${wavelengthToColor(nm)}" />`);
    return `<linearGradient id="k10-rainbow" x1="0" x2="1" y1="0" y2="0">${stops.join('')}</linearGradient>`;
  };

  // Ein Streifen mit Linien. tall: Hauptstreifen mit Beschriftung der Wellenlängen.
  function strip(x0, x1, y, hgt, lines, tall) {
    const X = (nm) => x0 + ((nm - LO) / (HI - LO)) * (x1 - x0);
    const absorb = state.mode === 'absorb';
    let s = absorb
      ? `<rect class="k10-strip" x="${x0}" y="${y}" width="${x1 - x0}" height="${hgt}" style="fill: url(#k10-rainbow); fill-opacity: 0.85" />`
      : `<rect class="k10-strip" x="${x0}" y="${y}" width="${x1 - x0}" height="${hgt}" />`;
    const sorted = [...lines].sort((a, b) => a - b);
    for (const nm of sorted) {
      const x = X(nm).toFixed(1);
      s += absorb
        ? `<line class="k10-dark" x1="${x}" y1="${y}" x2="${x}" y2="${y + hgt}" />`
        : `<line class="k10-line" style="--c: ${wavelengthToColor(nm)}" x1="${x}" y1="${y + 2}" x2="${x}" y2="${y + hgt - 2}" />`;
    }
    if (tall) {
      // Beschriftung über dem Streifen; eng benachbarte Linien (Natrium) teilen sich ein Etikett.
      const groups = [];
      for (const nm of sorted) {
        const last = groups.at(-1);
        if (last && X(nm) - X(last.at(-1)) < 4) last.push(nm);
        else groups.push([nm]);
      }
      let lastX = -Infinity;
      let row = 0;
      for (const g of groups) {
        const x = (X(g[0]) + X(g.at(-1))) / 2;
        const label = g.map((nm) => de(nm, 1)).join(' / ');
        const w = label.length * 7.4;
        row = x - lastX < w + 8 ? 1 - row : 0;
        lastX = x;
        s += text(x, y - 8 - row * 17, label, 'k5-strong', 'middle');
      }
    }
    return s;
  }

  plot.onDraw((r) => {
    const narrow = r.narrow;
    const x0 = r.x0 + (narrow ? 8 : 24);
    const x1 = r.x1 - (narrow ? 8 : 24);
    const X = (nm) => x0 + ((nm - LO) / (HI - LO)) * (x1 - x0);
    const top = r.y0 + (narrow ? 34 : 70);
    const mainH = narrow ? 46 : Math.min(120, (r.y1 - r.y0) * 0.24);
    const refH = narrow ? 18 : 30;
    const gap = narrow ? 8 : 16;
    const lines = state.sample.flatMap((k) => ELEMENTS[k].lines);
    const title = state.unknown ? 'Unbekannte Probe' : ELEMENTS[state.element].name;
    const what = state.mode === 'emit' ? 'leuchtendes Gas' : 'durchleuchtetes Gas';
    let s = `<defs>${gradient()}</defs>`;
    if (!narrow) s += text(x0, r.y0 + 16, `${title}, ${what}`, 'k5-title');
    s += corners(x0 - 6, top - 6, x1 + 6, top + mainH + 6);
    s += strip(x0, x1, top, mainH, lines, true);
    // Achse in nm
    const axisY = top + mainH + 18;
    for (let nm = 400; nm <= 750; nm += 50) {
      s += `<line class="k5-axis" x1="${X(nm)}" y1="${top + mainH + 2}" x2="${X(nm)}" y2="${top + mainH + 6}" />`;
      s += text(X(nm), axisY, nm === 750 ? '750 nm' : `${nm}`, '', 'middle');
    }
    // Vergleichsspektren
    let y = axisY + (narrow ? 14 : 30);
    if (!narrow) {
      s += text(x0, y, 'Zum Vergleich', '', 'start');
      y += 12;
    }
    for (const k of KEYS) {
      const on = !state.unknown && k === state.element;
      // Unter 900 px steht statt des Namens das chemische Zeichen davor.
      s += `<g class="k10-ref${on ? ' on' : ''}">${strip(x0 + (narrow ? 32 : 110), x1, y, refH, ELEMENTS[k].lines, false)}`;
      s += text(x0, y + refH / 2 + 5, narrow ? k : ELEMENTS[k].name, 'k10-name', 'start', narrow ? 'style="text-transform: none"' : '');
      s += '</g>';
      y += refH + gap;
    }
    svg.innerHTML = s;
  });

  // --- Bedienelemente und Anzeige ---
  const ui = h('<div class="scene-ui kit-ui"></div>');
  const elementGroup = buttons({
    label: 'Probe',
    entries: [...KEYS.map((k) => [k, ELEMENTS[k].name]), ['unknown', 'Unbekannte Probe']],
    value: state.element,
    onPick: (k) => {
      if (k === 'unknown') {
        state.unknown = true;
        state.sample = pick(SAMPLES);
        state.guess.clear();
        state.result = '';
        for (const b of guessButtons) b.set(false);
      } else {
        state.unknown = false;
        state.element = k;
        state.sample = [k];
      }
      refresh();
    },
  });
  const modeGroup = buttons({
    label: 'Gas',
    entries: [['emit', 'Gas leuchtet'], ['absorb', 'Gas durchleuchtet']],
    value: state.mode,
    showLabel: false,
    onPick: (m) => {
      state.mode = m;
      refresh();
    },
  });
  const guessBox = h('<div class="kit-buttons"><p class="kit-caption">Was ist drin?</p><div class="kit-row" role="group" aria-label="Was ist drin?"></div></div>');
  const guessButtons = KEYS.map((k) => {
    // Chemisches Zeichen statt Name, damit die Reihe in eine Zeile passt; das Hologramm schreibt
    // Knöpfe sonst gross (He, Na).
    const b = button({
      label: k,
      toggle: true,
      onClick: (on) => {
        if (on) state.guess.add(k);
        else state.guess.delete(k);
      },
    });
    b.style.textTransform = 'none';
    b.title = ELEMENTS[k].name;
    return b;
  });
  const check = button({
    label: 'Prüfen',
    onClick: () => {
      const truth = new Set(state.sample);
      const ok = truth.size === state.guess.size && [...truth].every((k) => state.guess.has(k));
      const names = state.sample.map((k) => ELEMENTS[k].name).join(' und ');
      state.result = `${ok ? 'richtig' : 'nicht ganz'}: ${names}`;
      refresh();
    },
  });
  guessBox.querySelector('.kit-row').append(...guessButtons, check);
  ui.append(elementGroup, modeGroup, guessBox);

  const display = hud([
    ['Probe', ''],
    ['Linien', ''],
    ['Tipp', ''],
  ], 'Alle Linien gleich hell gezeichnet.');
  display.classList.add('k4-hud');

  function refresh() {
    guessBox.hidden = !state.unknown;
    guessBox.style.display = state.unknown ? '' : 'none';
    display.set('Probe', state.unknown ? 'unbekannt' : ELEMENTS[state.element].name);
    display.set('Linien', `${state.sample.flatMap((k) => ELEMENTS[k].lines).length} im sichtbaren Bereich`);
    display.set('Tipp', state.unknown ? state.result || 'noch offen' : '–');
    plot.redraw();
  }

  return {
    flat: true,
    element,
    ui,
    hud: display,
    setLook() { refresh(); },
    update() { plot.update(); },
    dispose() {},
  };
}
