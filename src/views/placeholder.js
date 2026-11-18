import { h } from '../ui.js';

// Platzhalterseite für Ansichten, die spätere Pakete bauen.
export function placeholder(root, title, sentence) {
  const page = h('<main class="page"><h1></h1><p class="lead"></p></main>');
  page.querySelector('h1').textContent = title;
  page.querySelector('.lead').textContent = sentence;
  root.replaceChildren(page);
}
