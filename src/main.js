import 'katex/dist/katex.min.css';
import { createStage } from './stage.js';
import { LOOKS } from './looks.js';
import { chapters } from './content/index.js';
import { choice } from './ui.js';
import map from './views/map.js';
import path from './views/path.js';
import chapterView from './views/chapter.js';
import timeline from './views/timeline.js';
import glossary from './views/glossary.js';
import lab from './views/lab.js';

const NIVEAUS = { anschaulich: 'Anschaulich', physik: 'Physik' };

const stage = createStage(document.getElementById('stage'));
const root = document.getElementById('view');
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

function route() {
  leave?.();
  leave = null;
  const [name, a, b] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const chapter = name === 'kapitel' && chapters.find((c) => c.id === a);

  let nav = 'pfad';
  if (!name) {
    leave = map(root, stage);
    nav = 'karte';
  } else if (chapter) {
    leave = chapterView(root, stage, chapter, b);
  } else if (name === 'zeitstrahl') {
    leave = timeline(root);
    nav = 'zeitstrahl';
  } else if (name === 'glossar' || name === 'teilchen') {
    leave = glossary(root, stage, name, a);
    nav = 'glossar';
  } else if (name === 'labor') {
    leave = lab(root, stage);
    nav = null;
  } else {
    path(root);
  }

  for (const link of document.querySelectorAll('.mainnav a')) {
    if (link.dataset.nav === nav) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

setLook(load('look', LOOKS, 'hologram'));
setNiveau(load('niveau', NIVEAUS, 'anschaulich'));
window.addEventListener('hashchange', route);
route();
