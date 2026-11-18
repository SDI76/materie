// Markdown nach HTML (Vertrag in docs/ARCHITEKTUR.md, Abschnitt «Inhalte»):
// Titel, Blöcke `::: physik|modell|experiment`, Formeln (KaTeX) und Verweise `[[Begriff]]`.
// Lädt nur mit der Kapitelseite (main.js), samt KaTeX und seinen Schriften.
import 'katex/dist/katex.min.css';
import { Marked } from 'marked';
import markedKatex from 'marked-katex-extension';
import { particles, slug, shy } from './index.js';

const BLOCK_LABELS = { modell: 'Modell-Hinweis', experiment: 'Experiment' };

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// [[Begriff]], [[Begriff|Text]], [[teilchen:id]] und [[teilchen:id|Text]]
const term = {
  name: 'term',
  level: 'inline',
  start: (src) => src.indexOf('[['),
  tokenizer(src) {
    const m = /^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/.exec(src);
    if (m) return { type: 'term', raw: m[0], target: m[1].trim(), label: m[2]?.trim() };
  },
  renderer({ target, label }) {
    if (target.startsWith('teilchen:')) {
      const id = target.slice('teilchen:'.length);
      const name = label ?? particles.find((p) => p.id === id)?.name ?? id;
      return `<a class="term term-particle" href="#/teilchen/${esc(id)}">${esc(name)}</a>`;
    }
    const key = slug(target);
    return `<a class="term" href="#/glossar/${key}" data-term="${key}">${esc(label ?? target)}</a>`;
  },
};

const marked = new Marked({ gfm: true });
marked.use(markedKatex({ throwOnError: false, nonStandard: true }));
marked.use({ extensions: [term] });

// Rendert Markdown, in dem Blöcke `::: name` bis `:::` stehen. Blöcke lassen sich nicht schachteln.
function renderBlocks(markdown) {
  let html = '';
  let buffer = [];
  let block = null;
  const flush = () => {
    const inner = marked.parse(buffer.join('\n'));
    if (block) {
      const label = BLOCK_LABELS[block];
      html += `<div class="block-${block}">${label ? `<p class="block-label">${label}</p>` : ''}${inner}</div>`;
    } else html += inner;
    buffer = [];
  };
  for (const line of markdown.split('\n')) {
    const open = line.match(/^:::\s*([a-z]+)\s*$/);
    if (!block && open) {
      flush();
      block = open[1];
    } else if (block && /^:::\s*$/.test(line)) {
      flush();
      block = null;
    } else buffer.push(line);
  }
  flush();
  return html;
}

export function renderSection(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const title = shy(lines[0].replace(/^#\s*/, '').trim());
  return { title, html: renderBlocks(lines.slice(1).join('\n')) };
}
