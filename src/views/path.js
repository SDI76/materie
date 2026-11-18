import { chapters } from '../content/index.js';
import { h } from '../ui.js';

// Geführter Pfad: alle Kapitel in Reihenfolge.
export default function path(root) {
  const page = h(`
    <main class="page">
      <h1>Vom Stoff zum Quantenfeld</h1>
      <ol class="path-list"></ol>
    </main>`);
  const list = page.querySelector('.path-list');
  for (const chapter of chapters) {
    const ready = chapter.sections.length > 0;
    const item = h(`
      <li>
        <a href="#/kapitel/${chapter.id}">
          <span class="path-num"></span>
          <span class="path-body"><strong></strong><span class="path-teaser"></span></span>
          <span class="path-status"></span>
        </a>
      </li>`);
    item.querySelector('.path-num').textContent = String(chapter.number).padStart(2, '0');
    item.querySelector('strong').textContent = chapter.title;
    item.querySelector('.path-teaser').textContent = chapter.teaser;
    const status = item.querySelector('.path-status');
    status.textContent = ready ? 'Bereit' : 'Folgt';
    status.classList.toggle('ready', ready);
    list.append(item);
  }
  root.replaceChildren(page);
}
