import { chapters, glossary } from '../content/index.js';
import { renderSection } from '../content/render.js';
import { h } from '../ui.js';

const sectionLink = (chapter, section) =>
  section ? `#/kapitel/${chapter.id}/${section.id}` : `#/kapitel/${chapter.id}`;

// Begriffskarte: ein einziges Element, das bei Maus und Tastaturfokus zum Begriff wandert.
// Auf breiten Fenstern steht sie rechts neben dem Textpanel, damit sie keine Zeilen verdeckt.
function termCard(panel) {
  const card = h('<div class="term-card" role="tooltip" id="term-card" hidden><b></b><p></p><p class="term-long"></p></div>');
  const [name, short, long] = card.children;
  document.body.append(card);
  let current = null;

  const hide = () => {
    card.hidden = true;
    current?.removeAttribute('aria-describedby');
    current = null;
  };
  const show = (link) => {
    const entry = glossary.get(link.dataset.term);
    if (!entry) return;
    current?.removeAttribute('aria-describedby');
    current = link;
    link.setAttribute('aria-describedby', card.id);
    name.textContent = entry.term;
    short.textContent = entry.short;
    long.textContent = entry.long ?? '';
    long.hidden = !entry.long;
    card.hidden = false;
    const r = link.getBoundingClientRect();
    const w = card.offsetWidth;
    const hgt = card.offsetHeight;
    const side = panel.getBoundingClientRect().right + 14;
    if (window.innerWidth > 900 && side + w <= window.innerWidth - 8) {
      card.style.left = `${side}px`;
      card.style.top = `${Math.min(Math.max(8, r.top - 12), window.innerHeight - hgt - 8)}px`;
      return;
    }
    const left = Math.min(Math.max(8, r.left), window.innerWidth - w - 8);
    const below = r.bottom + 8 + hgt <= window.innerHeight - 8;
    card.style.left = `${left}px`;
    card.style.top = `${below ? r.bottom + 8 : Math.max(8, r.top - 8 - hgt)}px`;
  };
  const termOf = (e) => e.target.closest?.('a.term[data-term]');

  panel.addEventListener('pointerover', (e) => { const t = termOf(e); if (t) show(t); });
  panel.addEventListener('pointerout', (e) => { if (termOf(e) && !termOf(e).contains(e.relatedTarget)) hide(); });
  panel.addEventListener('focusin', (e) => { const t = termOf(e); if (t) show(t); });
  panel.addEventListener('focusout', (e) => { if (termOf(e)) hide(); });
  panel.addEventListener('scroll', hide, true);
  const onKey = (e) => { if (e.key === 'Escape') hide(); };
  document.addEventListener('keydown', onKey);

  return () => {
    document.removeEventListener('keydown', onKey);
    card.remove();
  };
}

// Kapitelseite: Textpanel mit Abschnitt, Bedienelementen der Szene und Navigation.
// Gibt eine Aufräumfunktion zurück, die die Szene aushängt.
export default function chapterView(root, stage, chapter, sectionId) {
  const index = chapters.indexOf(chapter);
  const sections = chapter.sections;
  const pos = Math.max(0, sections.findIndex((s) => s.id === sectionId));
  const section = sections[pos];

  const panel = h(`
    <main class="panel">
      <p class="eyebrow"></p>
      <h1></h1>
      <div class="text"></div>
      <nav class="section-nav" aria-label="Abschnitte">
        <a class="prev" href="#">← zurück</a>
        <span class="dots"></span>
        <a class="next" href="#">weiter →</a>
      </nav>
    </main>`);
  panel.querySelector('.eyebrow').textContent =
    `Kapitel ${String(chapter.number).padStart(2, '0')} · ${chapter.title}`;

  const text = panel.querySelector('.text');
  if (section) {
    const { title, html } = renderSection(section.markdown);
    panel.querySelector('h1').textContent = title;
    text.innerHTML = html;
  } else {
    panel.querySelector('h1').textContent = chapter.title;
    text.append(h('<p class="lead"></p>'), h('<p class="note">Dieses Kapitel ist noch nicht gebaut.</p>'));
    text.firstChild.textContent = chapter.teaser;
  }

  // Zurück und weiter laufen über die Abschnitte und an den Enden ins Nachbarkapitel.
  const prevChapter = chapters[index - 1];
  const nextChapter = chapters[index + 1];
  const prev = pos > 0
    ? sectionLink(chapter, sections[pos - 1])
    : prevChapter && sectionLink(prevChapter, prevChapter.sections.at(-1));
  const next = pos < sections.length - 1
    ? sectionLink(chapter, sections[pos + 1])
    : nextChapter && sectionLink(nextChapter, null);
  for (const [cls, href] of [['.prev', prev], ['.next', next]]) {
    const link = panel.querySelector(cls);
    if (href) link.href = href;
    else link.replaceWith(h('<span></span>'));
  }

  if (sections.length > 1) {
    const dots = panel.querySelector('.dots');
    sections.forEach((s, i) => {
      const dot = h(`<a href="${sectionLink(chapter, s)}"></a>`);
      dot.setAttribute('aria-label', s.title);
      if (i === pos) dot.setAttribute('aria-current', 'step');
      dots.append(dot);
    });
  }

  // Wer mit der Tastatur «weiter» drückt, bleibt auf «weiter», statt oben auf der Seite zu landen.
  const was = document.activeElement;
  const again = !root.contains(was) ? null
    : was.matches('.prev, .next') ? `.${was.className}`
      : was.closest('.dots') ? '.dots [aria-current]' : null;
  root.replaceChildren(panel);
  if (again) panel.querySelector(again)?.focus();
  const removeCard = termCard(panel);

  let alive = true;
  let hud = null;
  const hint = document.querySelector('.hint');

  section?.loadScene().then((createScene) => {
    if (!alive || !createScene) return;
    const scene = createScene();
    stage.setScene(scene);
    if (scene.ui) panel.querySelector('.section-nav').before(scene.ui);
    if (scene.hud) {
      hud = scene.hud;
      document.body.append(hud);
    }
    hint.hidden = Boolean(scene.flat);
  });

  return () => {
    alive = false;
    removeCard();
    hud?.remove();
    hint.hidden = true;
    stage.setScene(null);
  };
}
