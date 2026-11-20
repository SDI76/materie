import { particles } from '../../../../index.js';
import { h, keepCase } from '../../../../../ui.js';

// Flache Szene: die 17 Elementarteilchen im üblichen Raster. Drei Spalten für die Generationen,
// je zwei Zeilen Quarks und Leptonen, daneben die vier Kraftteilchen und aussen das Higgs-Boson.
// Alle Werte kommen aus particles.json. Farben pro Klasse aus dem übergebenen Look (setLook setzt
// sie als CSS-Variablen am Element), das Aussehen der Kacheln pro Look in CSS.
//
// createTable({ ariaLabel, highlight, axis }):
// - highlight(teilchen) sagt, ob eine Kachel hell ist; setHighlight(fn) ändert das.
// - axis: true zeichnet unter der Tabelle eine logarithmische Massenachse mit allen Teilchen.
// Gibt { element, setLook, setHighlight, update, dispose } zurück; update() in jedem Bild.

const GRID = [
  ['up', 'charm', 'top', 'gluon', 'higgs'],
  ['down', 'strange', 'bottom', 'photon', null],
  ['electron', 'muon', 'tau', 'z', null],
  ['nu-e', 'nu-mu', 'nu-tau', 'w', null],
];
const byId = Object.fromEntries(particles.map((p) => [p.id, p]));
export const ELEMENTARY = GRID.flat().filter(Boolean).map((id) => byId[id]);

// Massenachse: 0,1 eV bis 1000 GeV, logarithmisch. Masselose Teilchen stehen links davor.
const LOG_MIN = -1;
const LOG_MAX = 12;

const CSS = `
.k7-table { position: absolute; inset: 0; font-family: var(--font); }
.k7-table .k7-tile {
  position: absolute; box-sizing: border-box; margin: 0; padding: 0; overflow: hidden;
  display: block; text-align: left; color: var(--text); font: inherit; cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--c) 55%, transparent);
  background: color-mix(in srgb, var(--c) 9%, transparent);
  transition: opacity 0.3s, filter 0.3s;
  text-transform: none; letter-spacing: 0;
}
.k7-table .k7-tile.dim { opacity: 0.35; filter: saturate(0.4); }
.k7-table .k7-tile:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.k7-table .k7-tile.open { border-color: var(--c); box-shadow: 0 0 0 1px var(--c) inset; }
.k7-sym { position: absolute; font-family: var(--font); font-weight: 600; color: var(--c); line-height: 1; white-space: nowrap; }
.k7-sym sub { font-size: 0.62em; vertical-align: -0.12em; }
.k7-name { position: absolute; color: var(--text); line-height: 1.15; hyphens: auto; overflow-wrap: anywhere; }
.k7-mass { position: absolute; font-family: var(--mono); color: var(--muted); line-height: 1.15; white-space: nowrap; }
.k7-head { position: absolute; font-family: var(--mono); font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); white-space: nowrap; }
.k7-head.k7-side { transform-origin: 0 0; transform: rotate(-90deg); }
.k7-head.on { color: var(--text); }
.k7-axis { position: absolute; left: 0; top: 0; overflow: visible; font-family: var(--mono); pointer-events: none; }
.k7-axis text { fill: var(--muted); font-size: 12px; paint-order: stroke; stroke: var(--bg); stroke-width: 4px; stroke-linejoin: round; }
.k7-axis .k7-strong { fill: var(--text); }
.k7-axis .k7-line { stroke: var(--muted); stroke-width: 1; fill: none; }
.k7-axis .k7-mark { fill: var(--c); }
.k7-axis .k7-mark.dim, .k7-axis .k7-lab.dim { opacity: 0.25; }
.k7-axis .k7-lab { fill: var(--c); }
.k7-axis .k7-arrow { stroke: var(--c); stroke-width: 1.4; fill: none; }
.k7-card {
  position: absolute; z-index: 2; box-sizing: border-box; width: 250px; padding: 12px 14px 12px 16px;
  font-size: 13px; line-height: 1.45; color: var(--text); background: var(--bg); box-shadow: 0 6px 24px rgba(0, 0, 0, 0.6);
  border-left: 2px solid var(--c); pointer-events: auto;
}
.k7-card b { display: block; margin-bottom: 4px; font-size: 15px; font-weight: 600; }
.k7-card b span { color: var(--c); margin-right: 8px; }
.k7-card dl { display: grid; grid-template-columns: auto 1fr; gap: 2px 12px; margin: 0 0 6px; }
.k7-card dt { font-family: var(--mono); font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); align-self: center; }
.k7-card dd { margin: 0; }
.k7-card a { color: var(--accent); font-family: var(--mono); font-size: 12px; }

[data-look='nebula'] .k7-table .k7-tile {
  border-radius: 14px; border-color: color-mix(in srgb, var(--c) 35%, transparent);
  background: radial-gradient(120% 90% at 22% 18%, color-mix(in srgb, var(--c) 30%, transparent), color-mix(in srgb, var(--c) 6%, transparent) 70%);
  box-shadow: 0 0 18px -6px var(--c);
}
[data-look='nebula'] .k7-sym { text-shadow: 0 0 10px var(--c), 0 0 22px color-mix(in srgb, var(--c) 60%, transparent); }
[data-look='nebula'] .k7-card { border-radius: 0 14px 14px 0; backdrop-filter: blur(10px); }

[data-look='stardust'] .k7-table .k7-tile {
  border: 1px dotted color-mix(in srgb, var(--c) 70%, transparent); border-radius: 4px;
  background: radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--c) 30%, transparent) 0.7px, transparent 1px) 0 0 / 6px 6px;
}
[data-look='stardust'] .k7-sym { font-weight: 300; }
[data-look='stardust'] .k7-axis .k7-line { stroke-dasharray: 1 3; }

[data-look='hologram'] .k7-table .k7-tile {
  border-color: color-mix(in srgb, var(--c) 70%, transparent);
  clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%);
  background: repeating-linear-gradient(0deg, color-mix(in srgb, var(--c) 10%, transparent) 0 1px, transparent 1px 4px);
}
[data-look='hologram'] .k7-name { text-transform: uppercase; letter-spacing: 0.04em; }
[data-look='hologram'] .k7-sym { text-shadow: 0 0 8px color-mix(in srgb, var(--c) 70%, transparent); }
[data-look='hologram'] .k7-card { border: 1px solid var(--line); border-left: 2px solid var(--c); }
`;

// Symbol mit Tiefstellung: ν_μ → ν<sub>μ</sub>
const symbolHtml = (s) => s.replace(/_(.)/, '<sub>$1</sub>');
const massShort = (p) => p.mass.text.replace('kleiner als ', '< ');
const colorVar = (p) => `var(--k7-${p.class})`;

export function createTable({ ariaLabel, highlight = () => true, axis = false }) {
  const element = h(`<div class="k7-table" role="group"><style>${CSS}</style></div>`);
  element.setAttribute('aria-label', ariaLabel);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('k7-axis');
  svg.setAttribute('aria-hidden', 'true');
  element.append(svg);
  let isOn = highlight;

  const tiles = new Map();
  for (const p of ELEMENTARY) {
    const b = h(`<button type="button" class="k7-tile"><span class="k7-sym"></span><span class="k7-name" lang="de"></span><span class="k7-mass"></span></button>`);
    b.style.setProperty('--c', colorVar(p));
    b.querySelector('.k7-sym').innerHTML = symbolHtml(p.symbol);
    b.querySelector('.k7-name').textContent = p.name;
    keepCase(b.querySelector('.k7-name'), p.name);
    b.querySelector('.k7-mass').textContent = massShort(p);
    b.setAttribute('aria-label', `${p.name}, ${p.mass.text}`);
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleCard(p.id);
    });
    element.append(b);
    tiles.set(p.id, b);
  }

  const heads = {
    gens: ['I', 'II', 'III'].map((t) => h(`<span class="k7-head">${t}</span>`)),
    bosons: h('<span class="k7-head">Kraftteilchen</span>'),
    higgs: h('<span class="k7-head">Higgs</span>'),
    quarks: h('<span class="k7-head k7-side">Quarks</span>'),
    leptons: h('<span class="k7-head k7-side">Leptonen</span>'),
  };
  element.append(...heads.gens, heads.bosons, heads.higgs, heads.quarks, heads.leptons);

  // Karte zu einer Kachel
  const card = h('<div class="k7-card" hidden></div>');
  element.append(card);
  let openId = null;
  function toggleCard(id) {
    openId = openId === id ? null : id;
    showCard();
  }
  function showCard() {
    for (const [id, b] of tiles) b.classList.toggle('open', id === openId);
    if (!openId) {
      card.hidden = true;
      return;
    }
    const p = byId[openId];
    const d = p.discovered;
    const who = [d.place, d.people].filter(Boolean).join(', ');
    card.style.setProperty('--c', colorVar(p));
    card.innerHTML = `<b><span>${symbolHtml(p.symbol)}</span></b>
      <dl><dt>Masse</dt><dd></dd><dt>Ladung</dt><dd></dd><dt>Spin</dt><dd></dd><dt>Entdeckt</dt><dd></dd></dl>
      <a href="#/teilchen/${p.id}">Steckbrief</a>`;
    card.querySelector('b').append(p.name);
    const dd = card.querySelectorAll('dd');
    dd[0].textContent = p.mass.text;
    dd[1].textContent = p.charge.text;
    dd[2].textContent = p.spin;
    dd[3].textContent = `${d.year}${who ? `, ${who}` : ''}`;
    card.hidden = false;
    placeCard();
  }
  // Neben die Kachel, auf die Seite mit mehr Platz; ganz im freien Bereich.
  function placeCard() {
    if (!openId || !geo) return;
    const t = geo.tiles.get(openId);
    const w = Math.min(250, geo.rect.x1 - geo.rect.x0);
    card.style.width = `${w}px`;
    const right = t.x + t.w + 10;
    const left = t.x - 10 - w;
    let x = geo.rect.x1 - right >= w ? right : left >= geo.rect.x0 ? left : geo.rect.x1 - w;
    x = Math.max(geo.rect.x0, Math.min(x, geo.rect.x1 - w));
    const hgt = card.offsetHeight;
    const y = Math.max(geo.rect.y0, Math.min(t.y, geo.rect.y1 - hgt));
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
  }
  const outside = (e) => {
    if (openId && !card.contains(e.target)) {
      openId = null;
      showCard();
    }
  };
  const escape = (e) => {
    if (e.key === 'Escape' && openId) {
      openId = null;
      showCard();
    }
  };
  element.addEventListener('click', outside);
  window.addEventListener('keydown', escape);

  // Freier Bereich wie in createPlot (Kapitel 5): über der Messwert-Anzeige, unter 900 px links davon.
  function free() {
    const w = element.clientWidth;
    const hgt = element.clientHeight;
    const own = element.getBoundingClientRect();
    const rect = { x0: 4, y0: 4, x1: w - 4, y1: hgt - 4, narrow: window.innerWidth <= 900 };
    const hud = document.querySelector('.hud')?.getBoundingClientRect();
    if (hud && hud.width) {
      if (rect.narrow) rect.x1 = Math.min(rect.x1, hud.left - own.left - 12);
      else rect.y1 = Math.min(rect.y1, hud.top - own.top - 14);
    }
    // Unter 900 px reicht das Textpanel ein paar Pixel in die Bühne.
    if (rect.narrow) rect.y1 -= 8;
    return rect;
  }

  let geo = null;
  let shown = '';
  function layout(rect) {
    const W = rect.x1 - rect.x0;
    const H = rect.y1 - rect.y0;
    const side = 22; // Platz links für «Quarks» und «Leptonen»
    const gap = Math.max(3, Math.min(10, W / 110));
    const vgap = rect.narrow ? 3 : gap; // unter 900 px ist die Höhe knapp
    const higgsGap = gap * 2.5;
    const axisH = axis ? (rect.narrow ? 44 : 112) : 0;
    const axisGap = axis ? (rect.narrow ? 4 : 26) : 0;
    let headH = 22;
    // Kachelgrösse: höchstens 128 px, so breit wie möglich; die Höhe folgt dem Platz.
    let tw = Math.min(128, (W - side - 4 * gap - higgsGap + gap) / 5);
    let th = Math.min(tw, (H - headH - axisH - axisGap - 3 * vgap) / 4);
    if (th < 40 && headH) {
      headH = 0; // zu eng: Spaltenköpfe weglassen
      th = Math.min(tw, (H - axisH - axisGap - 3 * vgap) / 4);
    }
    th = Math.max(28, th);
    // Erst ab 88 px Höhe hat ein zweizeiliger Name unter dem Symbol Platz.
    if (th >= 88) tw = Math.min(tw, th * 1.12);
    const tableW = side + 5 * tw + 3 * gap + higgsGap;
    const tableH = headH + 4 * th + 3 * vgap;
    const totalH = tableH + axisGap + axisH;
    const x0 = rect.x0 + Math.max(0, (W - tableW) / 2) + side;
    const y0 = rect.y0 + Math.max(0, (H - totalH) / 2) + headH;
    const pos = new Map();
    GRID.forEach((row, r) => row.forEach((id, c) => {
      if (!id) return;
      const x = x0 + c * (tw + gap) + (c === 4 ? higgsGap - gap : 0);
      pos.set(id, { x, y: y0 + r * (th + vgap), w: tw, h: th });
    }));
    return { rect, tw, th, gap, headH, x0, y0, tiles: pos, axisTop: y0 + 4 * th + 3 * vgap + axisGap, axisH, tableW: tableW - side };
  }

  function draw() {
    const g = geo;
    const big = g.th >= 88;
    const tight = g.th < 48;
    const symSize = tight ? 14 : Math.round(Math.max(15, Math.min(34, g.th * 0.34)));
    const nameSize = tight ? 12 : Math.max(12, Math.min(14, g.tw / 9));
    for (const [id, b] of tiles) {
      const t = g.tiles.get(id);
      Object.assign(b.style, { left: `${t.x}px`, top: `${t.y}px`, width: `${t.w}px`, height: `${t.h}px` });
      const sym = b.querySelector('.k7-sym');
      const name = b.querySelector('.k7-name');
      const mass = b.querySelector('.k7-mass');
      sym.style.fontSize = `${symSize}px`;
      name.style.fontSize = `${nameSize}px`;
      mass.style.fontSize = '12px';
      // Im engsten Fall eine Zeile pro Angabe, ohne Umbruch und ohne Grossbuchstaben (zu breit).
      Object.assign(name.style, { whiteSpace: tight ? 'nowrap' : '', textTransform: tight ? 'none' : '', letterSpacing: tight ? '0' : '' });
      if (big) {
        // gross: Symbol oben links, darunter Name und Masse
        Object.assign(sym.style, { left: '10px', top: '9px' });
        Object.assign(name.style, { left: '10px', right: '6px', top: 'auto', bottom: '24px' });
        Object.assign(mass.style, { left: '10px', top: 'auto', bottom: '8px' });
      } else if (!tight) {
        // mittel: Symbol links, Name und Masse rechts daneben übereinander, als Block gemittet.
        // Breite Symbole (W±) und zweizeilige Namen werden gemessen, sonst überlappen sie.
        const symW = Math.max(symSize * 1.25 + 8, sym.offsetWidth + 13);
        Object.assign(sym.style, { left: '7px', top: `${(t.h - symSize) / 2}px` });
        Object.assign(name.style, { left: `${symW}px`, right: '4px', top: '0', bottom: 'auto' });
        const top = Math.max(1, (t.h - name.offsetHeight - 14) / 2);
        name.style.top = `${top}px`;
        Object.assign(mass.style, { left: `${symW}px`, top: `${top + name.offsetHeight}px`, bottom: 'auto' });
        // Lange Massen (W±, Tauon) passen neben breiten Symbolen nicht ganz: Schrift verkleinern.
        const room = t.w - symW - 4;
        if (mass.offsetWidth > room) mass.style.fontSize = `${Math.max(9, (12 * room) / mass.offsetWidth)}px`;
      } else {
        // eng: oben der Name, unten Symbol und Masse
        const top = Math.max(1, (t.h - 29) / 2);
        Object.assign(name.style, { left: '6px', right: '3px', top: `${top}px`, bottom: 'auto' });
        Object.assign(sym.style, { left: '6px', top: `${top + 14}px` });
        Object.assign(mass.style, { left: '30px', top: `${top + 14}px`, bottom: 'auto' });
      }
    }
    // Köpfe
    const show = (el, on) => { el.style.display = on ? '' : 'none'; };
    heads.gens.forEach((el, i) => {
      show(el, g.headH > 0);
      const t = g.tiles.get(GRID[0][i]);
      Object.assign(el.style, { left: `${t.x + 2}px`, top: `${t.y - 20}px` });
    });
    show(heads.bosons, g.headH > 0);
    const tb = g.tiles.get('gluon');
    Object.assign(heads.bosons.style, { left: `${tb.x + 2}px`, top: `${tb.y - 20}px` });
    show(heads.higgs, g.headH > 0);
    const th = g.tiles.get('higgs');
    Object.assign(heads.higgs.style, { left: `${th.x + 2}px`, top: `${th.y - 20}px` });
    // seitlich, gedreht: Mitte der beiden Zeilen
    for (const [el, r] of [[heads.quarks, 0], [heads.leptons, 2]]) {
      // Zwei Zeilen müssen länger sein als das gedrehte Wort, sonst stossen die Wörter zusammen.
      show(el, 2 * g.th >= 84);
      const top = g.tiles.get(GRID[r][0]).y;
      const bottom = g.tiles.get(GRID[r + 1][0]).y + g.th;
      el.style.left = `${g.x0 - 20}px`;
      el.style.top = `${(top + bottom) / 2 + el.offsetWidth / 2}px`;
    }
    svg.setAttribute('width', element.clientWidth);
    svg.setAttribute('height', element.clientHeight);
    svg.innerHTML = axis ? axisSvg(g) : '';
    applyHighlight();
    placeCard();
  }

  // Massenachse unter der Tabelle. Jedes Teilchen ist eine Marke; die Symbole stehen darüber,
  // auf so vielen Ebenen, dass sie sich nicht überlappen.
  function axisSvg(g) {
    const zeroW = 46; // Feld für die masselosen Teilchen
    const xa = g.x0 + zeroW;
    const xb = g.x0 + g.tableW;
    const X = (log) => xa + ((log - LOG_MIN) / (LOG_MAX - LOG_MIN)) * (xb - xa);
    const narrow = g.rect.narrow;
    const yAxis = g.axisTop + g.axisH - (narrow ? 16 : 26);
    const below = narrow ? 14 : 19;
    const level = narrow ? 12 : 17;
    let out = `<line class="k7-line" x1="${xa}" y1="${yAxis}" x2="${xb}" y2="${yAxis}" />`;
    // Bruchstelle zwischen «0» und 0,1 eV
    out += `<line class="k7-line" x1="${g.x0}" y1="${yAxis}" x2="${xa - 14}" y2="${yAxis}" />`;
    out += `<path class="k7-line" d="M${xa - 12} ${yAxis + 5}l4 -10M${xa - 6} ${yAxis + 5}l4 -10" />`;
    for (let e = LOG_MIN; e <= LOG_MAX; e++) {
      const major = (e % 3 === 0);
      out += `<line class="k7-line" x1="${X(e)}" y1="${yAxis}" x2="${X(e)}" y2="${yAxis + (major ? 6 : 3)}" />`;
    }
    const ticks = [[-1, '0,1 eV'], [0, '1 eV'], [3, '1 keV'], [6, '1 MeV'], [9, '1 GeV'], [12, '1000 GeV']];
    for (const [e, t] of ticks) {
      if (g.rect.narrow && e === -1) continue;
      out += txt(X(e), yAxis + below, t, '', e === 12 ? 'end' : 'middle');
    }
    out += txt(g.x0 + 10, yAxis + below, '0', '', 'middle');
    if (!g.rect.narrow) out += txt(xb, yAxis + 36, 'Masse in eV/c², logarithmisch', '', 'end');

    // Marken: Lage, dann Symbole verteilen
    const marks = ELEMENTARY.map((p) => {
      const ev = p.mass.ev;
      const zero = ev === 0;
      const upper = p.mass.text.startsWith('kleiner');
      const x = zero ? g.x0 + 10 : X(Math.log10(ev));
      return { p, x, zero, upper };
    });
    const placed = [];
    // Unter 900 px ist nur Platz für die Symbole der hervorgehobenen Teilchen.
    const sorted = [...marks].filter((m) => !narrow || isOn(m.p)).sort((a, b) => a.x - b.x);
    for (const m of sorted) {
      const w = m.p.symbol.replace('_', '').length * (narrow ? 8 : 9.5) + 4;
      let lv = 0;
      while (placed.some((q) => q.lv === lv && Math.abs(q.x - m.x) < (q.w + w) / 2)) lv++;
      m.lv = lv;
      m.w = w;
      placed.push(m);
    }
    for (const m of marks) {
      const on = isOn(m.p);
      const c = colorVar(m.p);
      const dim = on ? '' : ' dim';
      const yl = yAxis - (narrow ? 8 : 12) - (m.lv ?? 0) * level;
      if (m.lv > 0) out += `<line class="k7-line${dim}" x1="${m.x}" y1="${yAxis - 6}" x2="${m.x}" y2="${yl + 3}" style="stroke: ${c}; opacity: ${on ? 0.5 : 0.15}" />`;
      if (m.upper) {
        // obere Grenze: Pfeil nach links
        out += `<path class="k7-arrow${dim}" style="--c: ${c}; opacity: ${on ? 1 : 0.25}" d="M${m.x} ${yAxis}h-16m5 -4l-5 4l5 4" />`;
      }
      out += `<circle class="k7-mark${dim}" style="--c: ${c}" cx="${m.x}" cy="${yAxis}" r="${on ? 5 : 3.2}" />`;
      if (m.lv === undefined) continue;
      out += `<text class="k7-lab${dim}" style="--c: ${c}; font-size: ${narrow ? 12 : 15}px" x="${m.x}" y="${yl}" text-anchor="middle">${symbolSvg(m.p.symbol)}</text>`;
    }
    return out;
  }

  function applyHighlight() {
    for (const p of ELEMENTARY) tiles.get(p.id).classList.toggle('dim', !isOn(p));
  }

  function update(force = false) {
    const r = free();
    if (r.x1 - r.x0 < 60 || r.y1 - r.y0 < 60) return;
    const key = [r.x0, r.y0, r.x1, r.y1].map(Math.round).join(',');
    if (key === shown && !force) return;
    shown = key;
    geo = layout(r);
    draw();
  }

  return {
    element,
    setLook(look) {
      for (const k of ['quark', 'lepton', 'boson', 'higgs']) element.style.setProperty(`--k7-${k}`, look.colors[k]);
      if (geo) draw();
    },
    setHighlight(fn) {
      isOn = fn;
      if (geo) draw();
    },
    update,
    dispose() {
      window.removeEventListener('keydown', escape);
    },
  };
}

function txt(x, y, content, cls, anchor) {
  return `<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">${content}</text>`;
}

// Symbol im SVG: Tiefstellung über tspan.
function symbolSvg(s) {
  const m = s.match(/^(.*)_(.)$/);
  return m ? `${m[1]}<tspan dy="3" font-size="10">${m[2]}</tspan>` : s;
}
