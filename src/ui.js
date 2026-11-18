// Kleine DOM-Helfer.

// Bei prefers-reduced-motion dreht sich nichts von selbst, und die Bausteine stellen ihr
// Schimmern und ihre laufenden Striche still (Bühne, kit/common.js). .matches folgt der Einstellung
// auch, wenn sie sich während des Besuchs ändert.
export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Element aus HTML-Text. Der Text muss genau ein Wurzelelement haben.
export function h(html) {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
}

// Knopfgruppe. entries: [[schlüssel, beschriftung], …]. Gibt eine Funktion zurück, die den
// aktiven Knopf setzt; sie ruft onPick nicht auf.
export function choice(container, entries, onPick) {
  const buttons = entries.map(([key, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    keepCase(b, label);
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => onPick(key));
    return [key, b];
  });
  container.replaceChildren(...buttons.map(([, b]) => b));
  return (current) => {
    for (const [key, b] of buttons) {
      b.classList.toggle('on', key === current);
      b.setAttribute('aria-pressed', String(key === current));
    }
  };
}

// Zahl mit fester Zahl von Nachkommastellen: Dezimalkomma, Tausender mit Apostroph, echtes Minus.
// 'de-CH' allein liefert einen Dezimalpunkt, darum wird er ersetzt.
export const de = (x, digits) =>
  x.toLocaleString('de-CH', { minimumFractionDigits: digits, maximumFractionDigits: digits })
    .replace('.', ',')
    .replace('-', '−');

// Texte, deren Gross- und Kleinschreibung etwas bedeutet: Symbole wie u, Na, e⁻, γ oder mc². Wo
// CSS Grossbuchstaben setzt (Hologramm, Beschriftungen), würden daraus andere Zeichen (μ → Μ,
// Na → NA). Solche Texte bekommen die Klasse keep-case. Als Symbol gilt ein Text mit griechischen
// Buchstaben, Hoch- oder Tiefzahlen, = oder /, ein Zeichen wie u, H oder Na, oder eine Zahl mit
// Einheit wie 9 MeV oder 0,11 nm (aus MeV würde MEV, aus mm Megameter).
const SYMBOLIC = /[\u00B2\u00B3\u00B5\u00B9\u0300-\u036F\u0370-\u03FF\u2070-\u209F=/]/;
const UNIT = /\d[\s\u00A0\u202F]*(?:[fpnµm]?m|[kMGT]?eV|[mk]?g|[mµn]?s|K)\b/;
export const isSymbolic = (text) =>
  SYMBOLIC.test(text) || UNIT.test(text) || /^([A-Z][a-z]?|[a-z])$/.test(text);
export function keepCase(element, text) {
  element.classList.toggle('keep-case', isSymbolic(text));
}
