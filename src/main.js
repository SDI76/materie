// Schriften lokal statt von Google Fonts, nur die Schnitte, die style.css braucht.
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/sora/300.css';
import '@fontsource/sora/400.css';
import '@fontsource/sora/600.css';
import '@fontsource/chakra-petch/400.css';
import '@fontsource/chakra-petch/500.css';
import '@fontsource/chakra-petch/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import { createStage } from './stage.js';
import { LOOKS } from './looks.js';
import { chapters, glossary, particles } from './content/index.js';
import { choice } from './ui.js';
import map from './views/map.js';
import path from './views/path.js';

// Kapitelseite (mit KaTeX), Zeitstrahl, Glossar und Labor laden erst, wenn man sie öffnet.
const views = {
  chapter: () => import('./views/chapter.js'),
  timeline: () => import('./views/timeline.js'),
  glossary: () => import('./views/glossary.js'),
  lab: () => import('./views/lab.js'),
};

const NIVEAUS = { anschaulich: 'Anschaulich', physik: 'Physik' };
const TITLE = 'Materie';

const root = document.getElementById('view');

// Ohne WebGL 2 kann three.js nicht zeichnen. Statt einer leeren Seite steht dann ein Hinweis.
if (!document.createElement('canvas').getContext('webgl2')) {
  root.innerHTML = `
    <main class="page">
      <h1>WebGL 2 fehlt</h1>
      <p class="lead">Diese Seite zeichnet ihre Bilder mit WebGL 2. Dein Browser stellt es gerade nicht bereit.</p>
      <p class="note">Hilfe bringt meist eine aktuelle Version von Chrome, Firefox oder Safari. Ist WebGL abgeschaltet, lässt es sich in den Einstellungen des Browsers wieder einschalten (Hardwarebeschleunigung).</p>
    </main>`;
  throw new Error('WebGL 2 nicht verfügbar');
}

const stage = createStage(document.getElementById('stage'));
// Nur im Entwicklungsserver: Zugriff für Abnahmeprüfungen (z. B. __stage.renderer.info.memory).
if (import.meta.env.DEV) window.__stage = stage;

// --- Globaler Zustand: Look und Niveau ---
function load(key, allowed, fallback) {
  try {
    const value = localStorage.getItem(key);
    return Object.hasOwn(allowed, value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ohne Speicher gilt die Wahl nur bis zum Neuladen.
  }
}

const showLook = choice(document.getElementById('looks'), Object.values(LOOKS).map((l) => [l.id, l.label]), setLook);
const showNiveau = choice(document.getElementById('niveau'), Object.entries(NIVEAUS), setNiveau);

function setLook(id) {
  document.documentElement.dataset.look = id;
  save('look', id);
  showLook(id);
  stage.setLook(id);
}

// Das Niveau wirkt nur über CSS (.block-physik), es wird nichts neu aufgebaut.
function setNiveau(id) {
  document.documentElement.dataset.niveau = id;
  save('niveau', id);
  showNiveau(id);
}

// --- Router ---
let leave = null;
let visit = 0;

// Lädt eine Ansicht nach und zeigt sie, sofern inzwischen keine andere Route gewählt ist.
function open(load, show) {
  const current = visit;
  load().then(({ default: view }) => {
    if (current === visit) leave = show(view);
  });
}

function route() {
  leave?.();
  leave = null;
  visit += 1;
  const [name, a, b] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const chapter = name === 'kapitel' && chapters.find((c) => c.id === a);

  let nav = 'pfad';
  let title = 'Pfad';
  if (!name) {
    leave = map(root, stage);
    nav = 'karte';
    title = null;
  } else if (chapter) {
    const section = chapter.sections.find((s) => s.id === b) ?? chapter.sections[0];
    title = section ? `${section.title} · ${chapter.title}` : chapter.title;
    open(views.chapter, (view) => view(root, stage, chapter, b));
  } else if (name === 'zeitstrahl') {
    open(views.timeline, (view) => view(root));
    nav = 'zeitstrahl';
    title = 'Zeitstrahl';
  } else if (name === 'glossar' || name === 'teilchen') {
    open(views.glossary, (view) => view(root, stage, name, a));
    nav = 'glossar';
    title = name === 'glossar'
      ? glossary.get(a)?.term ?? 'Glossar'
      : particles.find((p) => p.id === a)?.name ?? 'Teilchen';
  } else if (name === 'labor') {
    open(views.lab, (view) => view(root, stage));
    nav = null;
    title = 'Labor';
  } else {
    path(root);
  }
  document.title = title ? `${title.replaceAll('\u00AD', '')} · ${TITLE}` : `${TITLE}: Woraus alles besteht`;

  for (const link of document.querySelectorAll('.mainnav a')) {
    if (link.dataset.nav === nav) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

setLook(load('look', LOOKS, 'hologram'));
setNiveau(load('niveau', NIVEAUS, 'anschaulich'));
window.addEventListener('hashchange', route);
route();
