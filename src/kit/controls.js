import { h, choice, de, keepCase } from '../ui.js';

// Bedienelemente der Szenen. Sie stehen im Textpanel (rund 310 px breit) in einem Behälter
// <div class="scene-ui kit-ui">; das Aussehen pro Look steht in style.css («Baukasten:
// Bedienelemente»). Alle Zahlen laufen über de() aus ui.js.

// Regler mit Beschriftung, Wert und Einheit. Ohne format zeigt er den Wert mit so vielen
// Nachkommastellen wie step; format(wert) liefert sonst den Text vor der Einheit.
// Am Element: set(wert) setzt den Regler, ohne onInput aufzurufen.
export function slider({ label, min, max, step, value, unit = '', format, onInput }) {
  const el = h(`
    <label class="kit-slider">
      <span class="kit-slider-head"><span class="kit-slider-name"></span><output></output></span>
      <input type="range" />
    </label>`);
  const input = el.querySelector('input');
  const out = el.querySelector('output');
  const name = el.querySelector('.kit-slider-name');
  name.textContent = label;
  keepCase(name, label);
  Object.assign(input, { min, max, step, value });
  const digits = (String(step).split('.')[1] ?? '').length;
  const text = (x) => (format ? format(x) : de(x, digits)) + (unit ? ` ${unit}` : '');
  const show = () => { out.textContent = text(Number(input.value)); };
  input.addEventListener('input', () => {
    show();
    onInput(Number(input.value));
  });
  el.set = (x) => {
    input.value = x;
    show();
  };
  show();
  return el;
}

// Knopfgruppe mit Beschriftung. entries: [[schlüssel, text], …]; value ist der Schlüssel, der am
// Anfang gedrückt ist. Ein Klick drückt den Knopf und ruft onPick(schlüssel) auf.
// showLabel: false blendet die Beschriftung aus; sie bleibt der Name der Gruppe für Screenreader.
// Am Element: set(schlüssel) drückt einen Knopf, ohne onPick aufzurufen.
export function buttons({ label, entries, value, onPick, showLabel = true }) {
  const el = h('<div class="kit-buttons"><p class="kit-caption"></p><div class="kit-row" role="group"></div></div>');
  const caption = el.querySelector('.kit-caption');
  const row = el.querySelector('.kit-row');
  caption.textContent = label;
  keepCase(caption, label);
  if (showLabel) {
    caption.id = `kit-caption-${++count}`;
    row.setAttribute('aria-labelledby', caption.id);
  } else {
    caption.remove();
    row.setAttribute('aria-label', label);
  }
  const show = choice(row, entries, (key) => {
    show(key);
    onPick(key);
  });
  show(value);
  el.set = show;
  return el;
}
let count = 0;

// Einzelner Knopf. toggle: true macht ihn zum Schalter mit aria-pressed; ein Klick schaltet um und
// ruft onClick(an) mit dem neuen Zustand auf. Ohne toggle ruft er onClick() auf.
// Am Element: set(an) setzt den Schalter, ohne onClick aufzurufen.
export function button({ label, onClick, toggle = false }) {
  const b = h('<button type="button"></button>');
  b.textContent = label;
  keepCase(b, label);
  let on = false;
  b.set = (value) => {
    on = value;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  };
  if (toggle) b.set(false);
  b.addEventListener('click', () => {
    if (!toggle) return onClick();
    b.set(!on);
    onClick(on);
  });
  return b;
}

// Messwert-Anzeige unten rechts. rows: [[bezeichnung, wert], …]; ein dritter Eintrag 'physik'
// zeigt die Zeile nur im Niveau «Physik». note ist ein optionaler Hinweis über die ganze Breite.
// Gibt das Element zurück, die Szene gibt es als hud ab. Am Element:
// - set(bezeichnung, wert) ändert einen Wert,
// - fill(rows, note) ersetzt alle Zeilen und den Hinweis.
// Was die Szene selbst anhängt (etwa ein Diagramm mit der Klasse wide), bleibt am Ende stehen.
export function hud(rows, note) {
  const el = h('<dl class="hud kit-hud"></dl>');
  let values = new Map();
  let nodes = [];
  el.fill = (nextRows, nextNote) => {
    for (const n of nodes) n.remove();
    nodes = [];
    values = new Map();
    for (const [name, value, level] of nextRows) {
      const dt = h('<dt></dt>');
      const dd = h('<dd></dd>');
      dt.textContent = name;
      keepCase(dt, name);
      dd.textContent = value;
      if (level === 'physik') {
        dt.classList.add('block-physik');
        dd.className = 'block-physik';
      }
      values.set(name, dd);
      nodes.push(dt, dd);
    }
    if (nextNote) {
      const n = h('<div class="wide"></div>');
      n.textContent = nextNote;
      nodes.push(n);
    }
    el.prepend(...nodes);
    return el;
  };
  el.set = (name, value) => {
    values.get(name).textContent = value;
    return el;
  };
  return el.fill(rows, note);
}
