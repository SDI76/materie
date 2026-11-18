import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { keepCase } from '../ui.js';

// label: HTML-Etikett im Raum, gezeichnet von der Etiketten-Ebene der Bühne. Das Aussehen pro Look
// steht in style.css (.kit-label). kind: 'name' für Bezeichnungen, 'value' für Messwerte in der
// Zahlenschrift. Das Etikett steht über seinem Punkt, ein kurzer Strich zeigt auf den Punkt.
// Am Objekt: setText(text). Zahlen vorher mit de() aus ui.js formatieren.
// gain: Helligkeit von 0 bis 1 (Standard 1), hier als Deckkraft des Etiketts; setGain(wert).
// look wird angenommen wie bei allen Bausteinen; das Aussehen folgt dem Look über CSS.
// Symbole (u, e⁻, μ, Na) behalten ihre Schreibung, auch wo der Look Grossbuchstaben setzt.
export function label({ text, kind = 'name', gain = 1 }) {
  const element = document.createElement('div');
  element.className = `kit-label ${kind}`;
  const span = document.createElement('span');
  span.textContent = text;
  keepCase(element, text);
  element.append(span);
  const object = new CSS2DObject(element);
  object.center.set(0.5, 1);
  object.setText = (value) => {
    span.textContent = value;
    keepCase(element, value);
  };
  object.setGain = (value) => {
    element.style.opacity = value === 1 ? '' : String(value);
    return object;
  };
  return gain === 1 ? object : object.setGain(gain);
}
