import { chapters, glossary, particles, timeline, slug } from '../content/index.js';
import { h, de } from '../ui.js';
import { particleScene } from '../scenes/particle.js';

// Glossar (#/glossar, #/glossar/<begriff>), Teilchenübersicht (#/teilchen) und Steckbriefe
// (#/teilchen/<id>). Begriffe und Teilchen kommen aus content/index.js.

const FORCES = [
  ['stark', 'starke Kraft'],
  ['elektromagnetisch', 'elektromagnetische Kraft'],
  ['schwach', 'schwache Kraft'],
  ['gravitation', 'Gravitation'],
];
const forceName = Object.fromEntries(FORCES);
const CLASSES = {
  quark: { label: 'Quark', color: 'quark' },
  lepton: { label: 'Lepton', color: 'lepton' },
  boson: { label: 'Kraftteilchen', color: 'boson' },
  higgs: { label: 'Higgs-Teilchen', color: 'higgs' },
  hadron: { label: 'Zusammengesetztes Teilchen', color: 'nucleus' },
};

const byId = Object.fromEntries(particles.map((p) => [p.id, p]));
const chapterNo = (c) => `Kapitel ${String(c.number).padStart(2, '0')}`;

// Suchtext: ohne Gross- und Kleinschreibung und ohne Akzente; Umlaute wie in slug() als ae, oe, ue.
const fold = (s) =>
  s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[̀-ͯ]/g, '');

const tabs = (active) => `
  <nav class="gl-tabs" aria-label="Glossar">
    <a href="#/glossar"${active === 'terms' ? ' aria-current="page"' : ''}>Begriffe</a>
    <a href="#/teilchen"${active === 'particles' ? ' aria-current="page"' : ''}>Teilchen</a>
  </nav>`;

export default function glossaryView(root, stage, name, arg) {
  if (name === 'teilchen') {
    const p = byId[arg];
    return p ? factSheet(root, stage, p) : particleIndex(root, arg);
  }
  return termList(root, arg);
}

// --- Begriffe ---

function termList(root, target) {
  const collator = new Intl.Collator('de');
  const entries = [...glossary.entries()]
    .map(([key, e]) => ({ key, ...e, hay: fold(`${e.term} ${e.short} ${e.long ?? ''}`) }))
    .sort((a, b) => collator.compare(a.term, b.term));
  const letterOf = (e) => fold(e.term)[0].toUpperCase();

  const view = h(`
    <main class="gl">
      <div class="gl-bar"><h1>Glossar</h1>${tabs('terms')}</div>
      <div class="gl-tools">
        <label class="gl-search"><span class="vh">Begriffe durchsuchen</span>
          <input type="search" placeholder="Suchen in Begriffen und Erklärungen" autocomplete="off" spellcheck="false"></label>
        <p class="gl-count" aria-live="polite"></p>
      </div>
      <nav class="gl-letters" aria-label="Springen zum Buchstaben"></nav>
      <div class="gl-scroll" tabindex="-1"></div>
    </main>`);
  const input = view.querySelector('input');
  const count = view.querySelector('.gl-count');
  const letters = view.querySelector('.gl-letters');
  const scroll = view.querySelector('.gl-scroll');

  function entry(e) {
    const el = h('<article class="gl-entry" tabindex="-1"><h2></h2><p class="gl-short"></p></article>');
    el.id = `t-${e.key}`;
    el.dataset.key = e.key;
    el.querySelector('h2').textContent = e.term;
    el.querySelector('.gl-short').textContent = e.short;
    if (e.long) {
      const long = h('<p class="gl-long"></p>');
      long.textContent = e.long;
      el.append(long);
    }
    const chapter = chapters.find((c) => c.id === e.chapter);
    if (chapter) {
      const from = h('<a class="gl-from"></a>');
      from.href = `#/kapitel/${chapter.id}`;
      from.textContent = `${chapterNo(chapter)} · ${chapter.title.replaceAll('­', '')}`;
      el.append(from);
    }
    return el;
  }

  function render(query) {
    const words = fold(query).split(/\s+/).filter(Boolean);
    const shown = entries.filter((e) => words.every((w) => e.hay.includes(w)));
    scroll.replaceChildren();
    letters.replaceChildren();
    if (!shown.length) {
      scroll.append(h('<p class="gl-empty">Kein Begriff passt zu dieser Suche.</p>'));
    }
    let current = '';
    for (const e of shown) {
      const letter = letterOf(e);
      if (letter !== current) {
        current = letter;
        const head = h('<h2 class="gl-letter"></h2>');
        head.id = `b-${letter}`;
        head.textContent = letter;
        scroll.append(head);
        const jump = h('<button type="button"></button>');
        jump.textContent = letter;
        jump.setAttribute('aria-label', `Zum Buchstaben ${letter}`);
        jump.addEventListener('click', () => head.scrollIntoView({ block: 'start' }));
        letters.append(jump);
      }
      scroll.append(entry(e));
    }
    count.textContent = words.length ? `${shown.length} von ${entries.length} Begriffen` : `${entries.length} Begriffe`;
  }

  input.addEventListener('input', () => render(input.value));
  render('');
  root.replaceChildren(view);

  // #/glossar/<begriff>: zum Eintrag springen und ihn hervorheben
  if (target) {
    const hit = scroll.querySelector(`[data-key="${CSS.escape(slug(target))}"]`);
    if (hit) {
      hit.classList.add('gl-hit');
      hit.scrollIntoView({ block: 'start' });
      hit.focus({ preventScroll: true });
    } else {
      const note = h('<p class="gl-missing"></p>');
      note.textContent = `Zu «${target}» gibt es keinen Eintrag.`;
      view.querySelector('.gl-tools').after(note);
    }
  }
  return () => {};
}

// --- Teilchenübersicht ---

// Platz im Raster des Standardmodells: Spalte = Generation, Zeile nach Art. Kraftteilchen in
// Spalte 4, Higgs in Spalte 5.
const GRID = {
  up: [1, 1], charm: [2, 1], top: [3, 1], down: [1, 2], strange: [2, 2], bottom: [3, 2],
  electron: [1, 3], muon: [2, 3], tau: [3, 3], 'nu-e': [1, 4], 'nu-mu': [2, 4], 'nu-tau': [3, 4],
  gluon: [4, 1], photon: [4, 2], z: [4, 3], w: [4, 4], higgs: [5, 1],
};

// Symbol mit Tiefstellung wie in particles.json vermerkt: ν_μ → ν<sub>μ</sub>
const symbolHtml = (s) => s.replace(/_(.)/, '<sub>$1</sub>');

function tile(p) {
  const a = h('<a class="gl-tile"><b></b><span></span><i></i></a>');
  a.href = `#/teilchen/${p.id}`;
  a.style.setProperty('--c', `var(--${CLASSES[p.class].color})`);
  a.querySelector('b').innerHTML = symbolHtml(p.symbol);
  a.querySelector('span').textContent = p.name;
  a.querySelector('i').textContent = p.mass.text === '0' ? 'masselos' : p.mass.text;
  a.setAttribute('aria-label', `${p.name}, ${p.symbol}`);
  return a;
}

function particleIndex(root) {
  const view = h(`
    <main class="gl gl-index">
      <div class="gl-bar"><h1>Teilchen</h1>${tabs('particles')}</div>
      <div class="gl-scroll">
        <h2 class="gl-sub">Elementarteilchen</h2>
        <div class="gl-grid"></div>
        <h2 class="gl-sub">Zusammengesetzte Teilchen</h2>
        <div class="gl-composite"></div>
      </div>
    </main>`);
  const grid = view.querySelector('.gl-grid');
  for (const [text, col] of [['1. Generation', 1], ['2. Generation', 2], ['3. Generation', 3], ['Kraftteilchen', 4], ['Higgs', 5]]) {
    const head = h('<p class="gl-colhead"></p>');
    head.textContent = text;
    head.style.gridColumn = col;
    head.style.gridRow = 1;
    grid.append(head);
  }
  for (const p of particles.filter((x) => x.class !== 'hadron')) {
    const a = tile(p);
    a.style.gridColumn = GRID[p.id][0];
    a.style.gridRow = GRID[p.id][1] + 1;
    grid.append(a);
  }
  view.querySelector('.gl-composite').append(...particles.filter((x) => x.class === 'hadron').map(tile));
  root.replaceChildren(view);
  return () => {};
}

// --- Steckbrief ---

// Ein Satz zum Vergleich der Masse. Das Verhältnis steht auf drei gültige Ziffern gerundet, weil
// die Massen in particles.json nur so genau sind.
function massSentence(p) {
  const me = byId.electron.mass.ev;
  const mp = byId.proton.mass.ev;
  const { ev, text } = p.mass;
  if (ev === 0) return `Das ${p.name} hat keine Masse.`;
  if (text.startsWith('kleiner als')) {
    return `Weniger als 1/${de(me, 0)} der Elektronmasse. Bekannt ist nur diese obere Grenze, nicht der Wert.`;
  }
  if (p.id === 'electron') return `Das ist die Elektronmasse. Das Proton ist rund ${de(Math.round(mp / me), 0)}-mal schwerer.`;
  if (p.id === 'proton') return `Das ist die Protonmasse, rund ${de(Math.round(mp / me), 0)}-mal die Elektronmasse.`;
  const [unit, word] = ev < mp ? [me, 'Elektron'] : [mp, 'Proton'];
  const ratio = ev / unit;
  const rounded = Number(ratio.toPrecision(Math.abs(ratio - 1) < 0.01 ? 4 : 3));
  const digits = rounded >= 100 ? 0 : rounded >= 10 ? 1 : rounded >= 1.1 ? 2 : 3;
  return `Etwa ${de(rounded, digits)}-mal so schwer wie das ${word}.`;
}

const quarkText = (list) => list.map((id) => byId[id.replace('anti-', '')].symbol + (id.startsWith('anti-') ? '̄' : '')).join(' ');

function composition(p) {
  if (!p.quarks) return null;
  let text = quarkText(p.quarks);
  if (p.mixedWith) text = `${text} und ${quarkText(p.mixedWith)}, überlagert`;
  return text;
}

// Eintrag aus timeline.json mit gleichem Jahr, dessen Titel den Namen des Teilchens enthält
const WEAK = new Set(['quark', 'boson']);
function timelineEntry(p) {
  const words = (s) => s.split(/[\s\-()]+/).filter(Boolean).map((w) => w.toLowerCase());
  const mine = words(p.name).filter((w) => !WEAK.has(w));
  return timeline.find((e) => e.year === p.discovered.year && words(e.title).some((w) => mine.includes(w)));
}

// Abschnitte, in denen [[teilchen:id]] steht
function mentions(p) {
  const out = [];
  const re = new RegExp(`\\[\\[teilchen:${p.id}(?=[|\\]])`);
  for (const chapter of chapters) {
    for (const section of chapter.sections) {
      if (re.test(section.markdown)) out.push({ chapter, section });
    }
  }
  return out;
}

function fact(label, content) {
  const row = h('<div class="pt-row"><dt></dt><dd></dd></div>');
  row.querySelector('dt').textContent = label;
  row.querySelector('dd').append(content);
  return row;
}

function forceList(p) {
  const list = h('<ul class="pt-forces"></ul>');
  for (const [id, label] of FORCES) {
    const feels = p.forces.includes(id);
    const li = h('<li></li>');
    li.className = feels ? 'on' : 'off';
    li.textContent = label;
    const vh = h('<span class="vh"></span>');
    vh.textContent = feels ? ' (wirkt)' : ' (wirkt nicht)';
    li.append(vh);
    list.append(li);
  }
  return list;
}

function modelNote(p) {
  if (p.class === 'hadron') {
    const extra = p.mixedWith ? ' Das π⁰ ist eine Überlagerung zweier Quark-Antiquark-Paare, gezeigt ist eines davon.' : '';
    return `Gezeigt sind nur die Valenzquarks. Im Teilchen entstehen und vergehen ständig weitere Quark-Antiquark-Paare und Gluonen, die schwache Wolke deutet das an. Die Röhren stehen für das Gluonfeld, Farben und Lage sind eine Momentaufnahme.${extra}`;
  }
  let text = 'Alle Elementarteilchen sind als Lichtpunkt mit gleich grossem Hof gezeichnet. Der Hof ist keine Grösse: Nach heutigem Wissen hat kein Elementarteilchen eine messbare Ausdehnung.';
  if (p.class === 'quark') text += ' Der Ring zeigt die Farbladung. Ein Quark trägt jeweils eine der drei; im Bild laufen sie nacheinander durch, um alle zu zeigen. Allein kommt ein Quark nie vor.';
  if (p.charge.value !== 0) text += ' Die Feldlinien zeigen das elektrische Feld; ihre Zahl folgt der Ladung.';
  return text;
}

function factSheet(root, stage, p) {
  const index = particles.indexOf(p);
  const prev = particles[index - 1];
  const next = particles[index + 1];
  const cls = CLASSES[p.class];

  const panel = h(`
    <main class="panel pt-panel">
      <p class="eyebrow"><i class="pt-dot"></i><span></span></p>
      <h1></h1>
      <p class="pt-sym"></p>
      <div class="text">
        <dl class="pt-facts"></dl>
        <p class="pt-compare"></p>
        <p class="pt-note"></p>
        <div class="block-modell"><p class="block-label">Modell-Hinweis</p><p class="pt-model"></p></div>
        <div class="pt-where" hidden><p class="pt-where-label">Im Text</p><ul></ul></div>
      </div>
      <nav class="section-nav" aria-label="Teilchen">
        <a class="prev" href="#">← zurück</a>
        <a class="pt-all" href="#/teilchen">Alle</a>
        <a class="next" href="#">weiter →</a>
      </nav>
    </main>`);
  panel.style.setProperty('--c', `var(--${cls.color})`);
  const kind = p.quarks ? (p.quarks.length === 3 ? ' · Baryon' : ' · Meson') : '';
  panel.querySelector('.eyebrow span').textContent = cls.label + (p.class === 'hadron' ? kind : '');
  panel.querySelector('h1').textContent = p.name;
  const sym = panel.querySelector('.pt-sym');
  if (p.symbol === p.name) sym.remove();
  else sym.innerHTML = symbolHtml(p.symbol);

  const facts = panel.querySelector('.pt-facts');
  facts.append(
    fact('Masse', p.mass.text === '0' ? 'keine' : p.mass.text),
    fact('Ladung', `${p.charge.text}${p.charge.value !== 0 || p.charge.text.startsWith('±') ? ' e' : ''}`),
    fact('Spin', p.spin),
  );
  if (p.generation) facts.append(fact('Generation', `${p.generation}.`));
  const build = composition(p);
  if (build) facts.append(fact('Aufbau', build));
  facts.append(fact('Spürt', forceList(p)));
  if (p.class === 'boson') facts.append(fact('Überträgt', forceName[p.mediates]));
  if (p.class === 'higgs') facts.append(fact('Überträgt', 'keine der vier Kräfte'));

  const found = [p.discovered.year, p.discovered.place, p.discovered.people].filter(Boolean);
  const discovery = h('<span></span>');
  discovery.append(found.join(' · '));
  const hit = timelineEntry(p);
  if (hit) {
    const link = h('<a class="pt-link"></a>');
    link.href = '#/zeitstrahl';
    link.textContent = `Zeitstrahl: ${hit.title}`;
    discovery.append(h('<br>'), link);
  }
  facts.append(fact('Entdeckt', discovery));

  panel.querySelector('.pt-compare').textContent = massSentence(p);
  panel.querySelector('.pt-note').textContent = p.note;
  panel.querySelector('.pt-model').textContent = modelNote(p);

  const where = mentions(p);
  if (where.length) {
    const box = panel.querySelector('.pt-where');
    box.hidden = false;
    for (const { chapter, section } of where) {
      const li = h('<li><a></a></li>');
      const a = li.querySelector('a');
      a.href = `#/kapitel/${chapter.id}/${section.id}`;
      a.textContent = `${chapterNo(chapter)} · ${section.title.replaceAll('­', '')}`;
      box.querySelector('ul').append(li);
    }
  }

  for (const [cls2, target, arrow] of [['.prev', prev, '←'], ['.next', next, '→']]) {
    const a = panel.querySelector(cls2);
    if (!target) {
      a.replaceWith(h('<span></span>'));
      continue;
    }
    a.href = `#/teilchen/${target.id}`;
    a.textContent = arrow === '←' ? `← ${target.name}` : `${target.name} →`;
    a.setAttribute('aria-label', `${arrow === '←' ? 'Vorheriges' : 'Nächstes'} Teilchen: ${target.name}`);
  }

  root.replaceChildren(panel);
  stage.setScene(particleScene(p)());
  const hint = document.querySelector('.hint');
  hint.hidden = false;

  return () => {
    hint.hidden = true;
    stage.setScene(null);
  };
}
