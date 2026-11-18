// Inhaltsprüfung für `npm run check` (Vertrag in docs/ARCHITEKTUR.md, Abschnitt «Inhaltsprüfung»).
// Läuft in Node ohne Vite. Fehler beenden das Skript mit Code 1.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const content = join(root, 'src/content');
let errors = 0;
let warnings = 0;

const rel = (file) => relative(root, file);
function error(file, reason) {
  errors++;
  console.log(`FEHLER   ${rel(file)}: ${reason}`);
}
function warn(file, reason) {
  warnings++;
  console.log(`WARNUNG  ${rel(file)}: ${reason}`);
}

// Gleiche Regel wie slug() in src/content/index.js.
const slug = (term) =>
  term
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    error(file, `kein gültiges JSON (${e.message})`);
    return null;
  }
}

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );

// --- Daten ---
const particles = readJson(join(content, 'particles.json')) ?? [];
const particleIds = new Set(particles.map((p) => p.id));
const timeline = readJson(join(content, 'timeline.json')) ?? [];

// --- Kapitel ---
const chaptersDir = join(content, 'chapters');
const chapters = []; // { dir, meta }
const ids = new Map();
const numbers = new Map();
for (const name of readdirSync(chaptersDir).sort()) {
  const dir = join(chaptersDir, name);
  const file = join(dir, 'chapter.json');
  if (!existsSync(file)) {
    error(dir, 'chapter.json fehlt');
    continue;
  }
  const meta = readJson(file);
  if (!meta) continue;
  let ok = true;
  for (const [key, type] of [['id', 'string'], ['number', 'number'], ['title', 'string'], ['teaser', 'string'], ['scale', 'number']]) {
    if (typeof meta[key] !== type) {
      error(file, `Feld «${key}» fehlt oder hat den falschen Typ`);
      ok = false;
    }
  }
  if (!Array.isArray(meta.sections)) {
    error(file, 'Feld «sections» fehlt oder ist keine Liste');
    ok = false;
  }
  if (typeof meta.id === 'string' && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.id)) {
    error(file, `id «${meta.id}» ist kein gültiger URL-Teil`);
  }
  if (ids.has(meta.id)) error(file, `id «${meta.id}» doppelt (auch in ${rel(ids.get(meta.id))})`);
  else ids.set(meta.id, file);
  if (numbers.has(meta.number)) error(file, `number ${meta.number} doppelt (auch in ${rel(numbers.get(meta.number))})`);
  else numbers.set(meta.number, file);
  if (ok) chapters.push({ dir, meta });
}

// --- Glossar ---
const glossary = new Map(); // slug -> Kapitel-Nummer
for (const { dir, meta } of [...chapters].sort((a, b) => a.meta.number - b.meta.number)) {
  const file = join(dir, 'glossary.json');
  if (!existsSync(file)) continue;
  const list = readJson(file);
  if (!list) continue;
  if (!Array.isArray(list)) {
    error(file, 'muss eine Liste sein');
    continue;
  }
  for (const entry of list) {
    if (typeof entry?.term !== 'string' || typeof entry?.short !== 'string' || !entry.term || !entry.short) {
      error(file, `Eintrag ohne «term» und «short»: ${JSON.stringify(entry)}`);
      continue;
    }
    const key = slug(entry.term);
    if (glossary.has(key)) warn(file, `Begriff «${entry.term}» steht schon in Kapitel ${glossary.get(key)}`);
    else glossary.set(key, meta.number);
  }
}

// --- Abschnitte ---
const sectionIds = new Map(); // Kapitel-id -> Set der Abschnitte
for (const { dir, meta } of chapters) {
  sectionIds.set(meta.id, new Set(meta.sections));
  for (const id of meta.sections) {
    const file = join(dir, `${id}.md`);
    if (!existsSync(file)) {
      error(file, `Abschnitt «${id}» ist in chapter.json eingetragen, die Markdown-Datei fehlt`);
      continue;
    }
    const text = readFileSync(file, 'utf8');
    if (!text.startsWith('# ')) error(file, 'beginnt nicht mit «# Titel»');
    // Blöcke
    let open = null;
    text.split('\n').forEach((line, i) => {
      const m = line.match(/^:::\s*([a-z]*)\s*$/);
      if (!m) return;
      if (open === null && m[1]) {
        if (!['physik', 'modell', 'experiment'].includes(m[1])) error(file, `Zeile ${i + 1}: unbekannter Block «${m[1]}»`);
        open = i + 1;
      } else if (open !== null && !m[1]) open = null;
      else error(file, `Zeile ${i + 1}: Block falsch geöffnet oder geschlossen`);
    });
    if (open !== null) error(file, `Block ab Zeile ${open} ist nicht geschlossen`);
    // Verweise
    for (const m of text.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) {
      const target = m[1].trim();
      if (target.startsWith('teilchen:')) {
        const pid = target.slice('teilchen:'.length);
        if (!particleIds.has(pid)) error(file, `Teilchen «${pid}» steht nicht in particles.json`);
      } else if (!glossary.has(slug(target))) error(file, `Begriff «${target}» steht in keinem Glossar`);
    }
  }
}

// --- Zeitstrahl ---
for (const [i, entry] of timeline.entries()) {
  const file = join(content, 'timeline.json');
  if (!sectionIds.has(entry.chapter)) {
    error(file, `Eintrag ${i + 1} (${entry.year}): Kapitel «${entry.chapter}» gibt es nicht`);
  } else if (!sectionIds.get(entry.chapter).has(entry.section)) {
    warn(file, `Eintrag ${i + 1} (${entry.year}): Abschnitt «${entry.chapter}/${entry.section}» fehlt noch`);
  }
}

// --- Schreibweise: kein ß in Inhaltsdateien ---
for (const file of walk(content)) {
  if (!/\.(md|json|js)$/.test(file)) continue;
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (line.includes('ß')) error(file, `Zeile ${i + 1}: «ß» (Schweizer Schreibweise: ss)`);
  });
}

console.log(`\n${errors} Fehler, ${warnings} Warnungen`);
process.exit(errors ? 1 : 0);
