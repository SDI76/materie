// Kleine DOM-Helfer.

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
