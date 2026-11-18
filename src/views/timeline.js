import { chapters, timeline } from '../content/index.js';
import { h } from '../ui.js';

// Zeitstrahl: DOM-Ansicht ohne 3D-Szene. Bahnen, Einträge und Karte entstehen aus timeline.json.

const PX_PER_YEAR = 14;
const FIRST = 1800;
const LAST = 2020;
const START_YEAR = 1890;
const LAB = 92; // Breite der Bahnbeschriftung am linken Rand (muss zu --tl-lab im CSS passen)
const PRE_LEFT = LAB + 12; // Feld der Vorgeschichte
const PRE_W = 176;
const X0 = PRE_LEFT + PRE_W + 28; // x des Jahrs 1800
const WIDTH = X0 + (LAST - FIRST) * PX_PER_YEAR + 300;
const ROW = 22;
const LANE_PAD = 10;
const AXIS_H = 30;
const MARK_X = 6; // Die Marke beginnt so weit links vom Jahr, damit der Punkt auf dem Jahr sitzt.
const MARK_GAP = 10; // Mindestabstand zwischen zwei Beschriftungen in derselben Zeile

// Farbschlüssel in dieser Reihenfolge (docs/pakete/15-zeitstrahl.md); die Farben kommen als CSS-Variablen.
const LANES = [
  { id: 'atom', label: 'Atom', color: 'neg' },
  { id: 'quanten', label: 'Quanten', color: 'boson' },
  { id: 'kern', label: 'Kern', color: 'nucleus' },
  { id: 'teilchen', label: 'Teilchen', color: 'quark' },
  { id: 'messen', label: 'Messen', color: 'neutral' },
];

const xOf = (year) => X0 + (year - FIRST) * PX_PER_YEAR;
const yearLabel = (year) => (year < 0 ? `${-year} v. Chr.` : String(year));

// Verweis auf den Abschnitt, ersatzweise das Kapitel; sonst null.
function target(entry) {
  const chapter = chapters.find((c) => c.id === entry.chapter);
  if (!chapter) return null;
  if (chapter.sections.some((s) => s.id === entry.section)) {
    return { href: `#/kapitel/${chapter.id}/${entry.section}`, label: 'Zum Abschnitt' };
  }
  return { href: `#/kapitel/${chapter.id}`, label: 'Zum Kapitel' };
}

export default function timelineView(root) {
  const view = h(`
    <main class="tl">
      <div class="tl-bar">
        <h1>Zeitstrahl</h1>
        <div class="tl-filter" role="group" aria-label="Bahnen ein- und ausblenden"></div>
      </div>
      <div class="tl-overview" tabindex="0" role="slider" aria-label="Dichte-Übersicht: sichtbarer Ausschnitt der Zeitachse"
           aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext=""></div>
      <div class="tl-scroll" tabindex="0" role="region" aria-label="Zeitachse, mit den Pfeiltasten scrollen">
        <div class="tl-canvas">
          <div class="tl-axis"></div>
          <div class="tl-grid"></div>
          <section class="tl-pre" aria-label="Vorgeschichte">
            <p class="tl-pre-note">2200 Jahre früher</p>
          </section>
        </div>
      </div>
      <div class="tl-card" role="dialog" aria-label="Eintrag" tabindex="-1" hidden>
        <p class="tl-card-year"></p>
        <h2 class="tl-card-title"></h2>
        <p class="tl-card-people"></p>
        <p class="tl-card-text"></p>
        <a class="tl-card-link"></a>
        <button type="button" class="tl-close" aria-label="Karte schliessen">×</button>
      </div>
    </main>`);

  const bar = view.querySelector('.tl-filter');
  const overview = view.querySelector('.tl-overview');
  const scroller = view.querySelector('.tl-scroll');
  const canvas = view.querySelector('.tl-canvas');
  const card = view.querySelector('.tl-card');
  const pre = view.querySelector('.tl-pre');
  view.style.setProperty('--tl-lab', `${LAB}px`);
  canvas.style.width = `${WIDTH}px`;
  canvas.style.setProperty('--tl-x0', `${X0}px`);
  canvas.style.setProperty('--tl-axis', `${AXIS_H}px`);

  // Jahrzehntbeschriftung und Raster
  const axis = view.querySelector('.tl-axis');
  for (let year = FIRST; year <= LAST; year += 10) {
    const tick = document.createElement('span');
    tick.textContent = year;
    tick.style.left = `${xOf(year)}px`;
    axis.append(tick);
  }
  pre.style.left = `${PRE_LEFT}px`;
  pre.style.width = `${PRE_W}px`;
  const grid = view.querySelector('.tl-grid');
  grid.style.width = `${(LAST - FIRST) * PX_PER_YEAR + 1}px`;

  // Bahnen und Einträge
  const lanes = LANES.map((lane) => {
    const el = h(`<div class="tl-lane" data-lane="${lane.id}"><span class="tl-lane-name"></span></div>`);
    el.style.setProperty('--lane', `var(--${lane.color})`);
    el.querySelector('.tl-lane-name').textContent = lane.label;
    canvas.append(el);
    return { ...lane, el, marks: [] };
  });

  const marks = timeline.map((entry, index) => {
    const lane = lanes.find((l) => l.id === entry.topic);
    const mark = h('<button type="button" class="tl-mark"><i class="tl-dot"></i><b></b><span></span></button>');
    mark.querySelector('b').textContent = yearLabel(entry.year);
    mark.querySelector('span').textContent = entry.title;
    mark.setAttribute('aria-label', `${yearLabel(entry.year)}: ${entry.title}`);
    mark.setAttribute('aria-haspopup', 'dialog');
    mark.dataset.index = index;
    const item = { entry, mark, lane };
    if (entry.year < FIRST) {
      mark.classList.add('tl-mark-pre');
      mark.style.setProperty('--lane', `var(--${lane.color})`);
      pre.append(mark);
    } else {
      mark.style.left = `${xOf(entry.year) - MARK_X}px`;
      lane.el.append(mark);
    }
    lane.marks.push(item);
    return item;
  });

  // Filter
  const hidden = new Set();
  for (const lane of LANES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tl-filter-btn';
    b.style.setProperty('--lane', `var(--${lane.color})`);
    b.setAttribute('aria-pressed', 'true');
    b.textContent = lane.label;
    b.addEventListener('click', () => {
      const off = !hidden.has(lane.id);
      if (off) hidden.add(lane.id);
      else hidden.delete(lane.id);
      b.setAttribute('aria-pressed', String(!off));
      applyFilter();
    });
    bar.append(b);
  }

  // Dichte-Übersicht: ein Punkt pro Eintrag über die ganze Breite (Vorgeschichte inklusive).
  const frame = h('<div class="tl-frame"></div>');
  const dots = marks.map(({ entry, lane }) => {
    const dot = h('<i class="tl-ov-dot"></i>');
    dot.style.setProperty('--lane', `var(--${lane.color})`);
    dot.style.top = `${lanes.indexOf(lane) * 20 + 10}%`;
    overview.append(dot);
    return dot;
  });
  overview.append(frame);

  const markX = (item) => (item.entry.year < FIRST ? PRE_LEFT + 14 : xOf(item.entry.year));

  function applyFilter() {
    for (const lane of lanes) lane.el.hidden = hidden.has(lane.id);
    for (const [i, item] of marks.entries()) dots[i].hidden = hidden.has(item.lane.id);
    pre.classList.toggle('tl-off', hidden.has('atom'));
    layout();
  }

  // Zeilen innerhalb einer Bahn: Beschriftungen, die sich in x berühren würden, stehen übereinander.
  // Die Breite wird am fertigen Element gemessen, sie hängt von der Schrift des Looks ab.
  function layout() {
    let top = AXIS_H;
    for (const lane of lanes) {
      lane.el.style.top = `${top}px`;
      const ends = [];
      for (const item of lane.marks) {
        if (item.entry.year < FIRST) {
          item.mark.style.top = '';
          continue;
        }
        const x = xOf(item.entry.year) - MARK_X;
        const width = item.mark.offsetWidth;
        let row = ends.findIndex((end) => end <= x);
        if (row < 0) row = ends.push(0) - 1;
        ends[row] = x + width + MARK_GAP;
        item.mark.style.top = `${LANE_PAD + row * ROW}px`;
      }
      let height = LANE_PAD * 2 + Math.max(ends.length, 1) * ROW;
      if (lane.id === 'atom') {
        pre.style.height = 'auto';
        height = Math.max(height, pre.offsetHeight);
      }
      lane.el.style.height = `${height}px`;
      if (lane.id === 'atom') {
        // Das Feld der Vorgeschichte reicht über die Bahn Atom, dort steht Demokrit.
        pre.style.top = `${top}px`;
        pre.style.height = `${height}px`;
      }
      if (!lane.el.hidden) top += height;
    }
    canvas.style.height = `${top + 14}px`;
    syncOverview();
  }

  // Ausschnitt in der Übersicht
  function syncOverview() {
    const total = scroller.scrollWidth;
    const w = overview.clientWidth;
    const left = (scroller.scrollLeft + LAB) / total;
    const right = (scroller.scrollLeft + scroller.clientWidth) / total;
    frame.style.left = `${left * w}px`;
    frame.style.width = `${Math.max(6, (right - left) * w)}px`;
    for (const [i, item] of marks.entries()) dots[i].style.left = `${(markX(item) / total) * w}px`;
    const max = total - scroller.clientWidth;
    const now = max > 0 ? Math.round((scroller.scrollLeft / max) * 100) : 0;
    overview.setAttribute('aria-valuenow', String(now));
    const first = Math.round(FIRST + (scroller.scrollLeft + LAB - X0) / PX_PER_YEAR);
    const last = Math.round(FIRST + (scroller.scrollLeft + scroller.clientWidth - X0) / PX_PER_YEAR);
    overview.setAttribute('aria-valuetext', scroller.scrollLeft + LAB < X0 - 8 ? 'Vorgeschichte und Anfang' : `etwa ${first} bis ${Math.min(last, LAST)}`);
  }

  // Übersicht bedienen: Klick und Ziehen springen, Pfeiltasten verschieben, Pos1/Ende gehen an die Enden.
  const jumpTo = (clientX) => {
    const rect = overview.getBoundingClientRect();
    const x = Math.min(Math.max(0, clientX - rect.left), rect.width);
    const centre = (x / rect.width) * scroller.scrollWidth;
    scroller.scrollLeft = centre - (scroller.clientWidth + LAB) / 2;
  };
  overview.addEventListener('pointerdown', (e) => {
    overview.setPointerCapture(e.pointerId);
    jumpTo(e.clientX);
  });
  overview.addEventListener('pointermove', (e) => {
    if (overview.hasPointerCapture(e.pointerId)) jumpTo(e.clientX);
  });
  overview.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, PageUp: -5, PageDown: 5 }[e.key];
    if (step) scroller.scrollLeft += step * 14 * 10;
    else if (e.key === 'Home') scroller.scrollLeft = 0;
    else if (e.key === 'End') scroller.scrollLeft = scroller.scrollWidth;
    else return;
    e.preventDefault();
  });
  scroller.addEventListener('scroll', syncOverview, { passive: true });

  // Mausrad scrollt waagrecht, Umschalt plus Rad senkrecht (bei kleinen Fenstern sind die Bahnen höher als der Platz).
  scroller.addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;
    e.preventDefault();
    if (e.shiftKey) scroller.scrollTop += e.deltaY || e.deltaX;
    else scroller.scrollLeft += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  }, { passive: false });

  // Ziehen mit der Maus; ein Klick auf einen Eintrag bleibt ein Klick.
  let drag = null;
  scroller.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('.tl-mark')) return;
    drag = { x: e.clientX, y: e.clientY, left: scroller.scrollLeft, top: scroller.scrollTop };
    scroller.setPointerCapture(e.pointerId);
    scroller.classList.add('tl-dragging');
  });
  scroller.addEventListener('pointermove', (e) => {
    if (!drag) return;
    scroller.scrollLeft = drag.left - (e.clientX - drag.x);
    scroller.scrollTop = drag.top - (e.clientY - drag.y);
  });
  const endDrag = () => {
    drag = null;
    scroller.classList.remove('tl-dragging');
  };
  scroller.addEventListener('pointerup', endDrag);
  scroller.addEventListener('pointercancel', endDrag);

  // Karte
  let open = null;
  function showCard(item) {
    open = item;
    const { entry } = item;
    card.querySelector('.tl-card-year').textContent = yearLabel(entry.year);
    card.querySelector('.tl-card-title').textContent = entry.title;
    card.querySelector('.tl-card-people').textContent = entry.people;
    card.querySelector('.tl-card-text').textContent = entry.text;
    card.style.setProperty('--lane', `var(--${item.lane.color})`);
    const link = card.querySelector('.tl-card-link');
    const to = target(entry);
    link.hidden = !to;
    if (to) {
      link.href = to.href;
      link.textContent = `${to.label} →`;
    }
    card.hidden = false;
    for (const m of marks) m.mark.setAttribute('aria-expanded', String(m === item));
    placeCard(item.mark);
    card.focus({ preventScroll: true });
  }

  function placeCard(anchor) {
    const r = anchor.getBoundingClientRect();
    const w = card.offsetWidth;
    const hgt = card.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const left = Math.min(Math.max(12, r.left), vw - w - 12);
    const below = r.bottom + 10 + hgt <= vh - 12;
    const top = below ? r.bottom + 10 : Math.max(12, r.top - 10 - hgt);
    card.style.left = `${left}px`;
    card.style.top = `${Math.min(top, vh - hgt - 12)}px`;
  }

  function closeCard(restoreFocus) {
    if (!open) return;
    const { mark } = open;
    open = null;
    card.hidden = true;
    mark.setAttribute('aria-expanded', 'false');
    if (restoreFocus) mark.focus({ preventScroll: true });
  }

  for (const item of marks) {
    item.mark.addEventListener('click', () => {
      if (open === item) closeCard(false);
      else showCard(item);
    });
  }
  card.querySelector('.tl-close').addEventListener('click', () => closeCard(true));

  const onKey = (e) => {
    if (e.key === 'Escape' && open) closeCard(true);
  };
  const onDown = (e) => {
    if (open && !card.contains(e.target) && !e.target.closest('.tl-mark')) closeCard(false);
  };
  const onResize = () => {
    if (open) placeCard(open.mark);
    syncOverview();
  };
  document.addEventListener('keydown', onKey);
  document.addEventListener('pointerdown', onDown);
  window.addEventListener('resize', onResize);
  scroller.addEventListener('scroll', () => open && placeCard(open.mark), { passive: true });

  root.replaceChildren(view);
  applyFilter();
  scroller.scrollLeft = xOf(START_YEAR) - LAB;
  syncOverview();

  // Schriften laden nach und Look-Wechsel ändern die Breiten: Zeilen neu berechnen.
  document.fonts?.ready.then(() => layout());
  const looks = new MutationObserver(() => requestAnimationFrame(layout));
  looks.observe(document.documentElement, { attributes: true, attributeFilter: ['data-look'] });

  return () => {
    looks.disconnect();
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('pointerdown', onDown);
    window.removeEventListener('resize', onResize);
  };
}
