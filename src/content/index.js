// Sammelstelle für alle Inhalte (Vertrag in docs/ARCHITEKTUR.md, Abschnitt «Inhalte»).
// Kapitel, Texte und Szenen werden über import.meta.glob gefunden, es gibt keine Liste von Hand.

const metas = import.meta.glob('./chapters/*/chapter.json', { eager: true, import: 'default' });
const texts = import.meta.glob('./chapters/*/*.md', { eager: true, query: '?raw', import: 'default' });
const scenes = import.meta.glob('./chapters/*/scenes/*.js', { import: 'default' });
const glossaries = import.meta.glob('./chapters/*/glossary.json', { eager: true, import: 'default' });
const particleFiles = import.meta.glob('./particles.json', { eager: true, import: 'default' });
const timelineFiles = import.meta.glob('./timeline.json', { eager: true, import: 'default' });

// Titel dürfen `&shy;` enthalten: eine sichtbar geschriebene Trennstelle für lange Wörter.
export const shy = (text) => text.replaceAll('&shy;', '\u00AD');

// Jeder Abschnitt: { id, title, markdown, loadScene }. loadScene() liefert die Szenenfunktion
// (createScene) oder null, wenn der Abschnitt keine Szene hat.
const folders = new Map(); // Kapitel -> Ordnerpfad

export const chapters = Object.entries(metas)
  .map(([path, meta]) => {
    const dir = path.slice(0, -'chapter.json'.length);
    const sections = meta.sections.map((id) => {
      const markdown = texts[`${dir}${id}.md`];
      if (markdown === undefined) throw new Error(`Abschnitt fehlt: ${dir}${id}.md`);
      const scene = scenes[`${dir}scenes/${id}.js`];
      return {
        id,
        title: shy(markdown.split('\n')[0].replace(/^#\s*/, '').trim()),
        markdown,
        loadScene: () => (scene ? scene() : Promise.resolve(null)),
      };
    });
    const chapter = { ...meta, title: shy(meta.title), sections };
    folders.set(chapter, dir);
    return chapter;
  })
  .sort((a, b) => a.number - b.number);

export function slug(term) {
  return term
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Bei doppelten Begriffen gilt der aus dem Kapitel mit der kleineren Nummer.
export const glossary = new Map();
for (const chapter of chapters) {
  const list = glossaries[`${folders.get(chapter)}glossary.json`] ?? [];
  for (const entry of list) {
    const key = slug(entry.term);
    if (!glossary.has(key)) glossary.set(key, { ...entry, chapter: chapter.id });
  }
}

export const particles = Object.values(particleFiles)[0] ?? [];
export const timeline = [...(Object.values(timelineFiles)[0] ?? [])].sort((a, b) => a.year - b.year);
