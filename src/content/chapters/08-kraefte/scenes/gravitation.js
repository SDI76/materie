import { button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { FORCES, pow10 } from './lib/forces.js';

// Flache Szene: zwei Protonen im Abstand 1 fm, darunter die beiden Kräfte als Balken auf einer
// logarithmischen Achse in Newton, eine Zehnerpotenz pro 110 px. Die Achse ist viel breiter als
// die Bühne: Man zieht sie, um vom Ende des Gravitationsbalkens zum Ende des elektrischen Balkens
// zu kommen. Eine feste Marke in der Mitte zählt die Zehnerpotenzen über der Gravitation.
// Elektrisch: 1,44 MeV fm / (1 fm)² = 1,44 MeV/fm = 230,7 N (FAKTEN.md: 1,440 MeV fm, 1 eV =
// 1,602 × 10⁻¹⁹ J). Gravitation: rund 10³⁶-mal schwächer (FAKTEN.md).

const F_E = (1.44e6 * 1.602e-19) / 1e-15; // N
const RATIO = 36; // Zehnerpotenzen
const LOG_E = Math.log10(F_E);
const LOG_G = LOG_E - RATIO;
const LOG_MIN = -36;
const LOG_MAX = 4;
const DEC = 110; // Pixel pro Zehnerpotenz
const WIDTH = (LOG_MAX - LOG_MIN) * DEC;
const COLOR = Object.fromEntries(FORCES.map((f) => [f.id, f.color]));

const CSS = `
.k8-grav { position: absolute; inset: 0; font-family: var(--mono); }
.k8-grav .k8-box { position: absolute; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.k8-grav svg { display: block; overflow: visible; }
.k8-grav text { fill: var(--muted); font-size: 12px; }
.k8-grav .k8-strong { fill: var(--text); }
.k8-grav .k8-view { position: relative; overflow: hidden; cursor: grab; touch-action: none; outline: none;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 40px, #000 calc(100% - 40px), transparent);
          mask-image: linear-gradient(to right, transparent, #000 40px, #000 calc(100% - 40px), transparent); }
.k8-grav .k8-view.drag { cursor: grabbing; }
.k8-grav .k8-view:focus-visible { box-shadow: inset 0 0 0 1px var(--accent); }
.k8-grav .k8-track { position: absolute; left: 0; top: 0; will-change: transform; }
.k8-grav .k8-mark { position: absolute; top: 0; bottom: 0; width: 0; border-left: 1px dashed var(--accent); pointer-events: none; }
.k8-grav .k8-count { text-align: center; font-size: 13px; color: var(--text); min-height: 2.6em; line-height: 1.35; }
.k8-grav .compact .k8-count { min-height: 1.4em; }
.k8-grav .k8-count b { color: var(--accent); font-weight: 500; }
.k8-grav .k8-names { position: absolute; left: 44px; top: 0; pointer-events: none; }
.k8-grav .k8-names span { position: absolute; left: 0; white-space: nowrap; font-size: 12px; color: var(--text); padding: 1px 6px; background: var(--bg); border-radius: 3px; }
.k8-grav .k8-bar { stroke: var(--c); stroke-width: 12; stroke-linecap: butt; }
.k8-grav .k8-grid { stroke: var(--line); stroke-width: 1; }
.k8-grav .k8-dot { fill: var(--c); }
[data-look='nebula'] .k8-grav .k8-bar { stroke-width: 10; stroke-linecap: round; filter: drop-shadow(0 0 4px var(--c)) drop-shadow(0 0 10px var(--c)); }
[data-look='nebula'] .k8-grav .k8-dot { filter: drop-shadow(0 0 6px var(--c)) drop-shadow(0 0 14px var(--c)); }
[data-look='stardust'] .k8-grav .k8-bar { stroke-dasharray: 0 6; stroke-width: 5; stroke-linecap: round; filter: drop-shadow(0 0 2px var(--c)); }
[data-look='stardust'] .k8-grav .k8-dot { filter: drop-shadow(0 0 3px var(--c)); }
[data-look='hologram'] .k8-grav .k8-bar { stroke-width: 10; stroke-opacity: 0.85; filter: drop-shadow(0 0 2px var(--c)); }
[data-look='hologram'] .k8-grav .k8-dot { fill: none; stroke: var(--c); stroke-width: 1.5; filter: drop-shadow(0 0 3px var(--c)); }
`;

const sci = (log) => {
  const e = Math.floor(log);
  const m = 10 ** (log - e);
  return `${de(m, 0)} × ${pow10(e)} N`;
};

export default function createScene() {
  const element = h(`
    <div class="k8-grav">
      <style>${CSS}</style>
      <div class="k8-box">
        <svg class="k8-protons" role="img" aria-label="Zwei Protonen im Abstand von 1 Femtometer"></svg>
        <div class="k8-count" aria-live="polite"></div>
        <div class="k8-view" tabindex="0" role="slider" aria-label="Achse verschieben" aria-valuemin="${LOG_MIN}" aria-valuemax="${LOG_MAX}">
          <svg class="k8-track"></svg>
          <div class="k8-names"><span class="k8-name-e">elektrische Abstossung</span><span class="k8-name-g">Gravitation</span></div>
          <div class="k8-mark"></div>
        </div>
      </div>
    </div>`);
  const box = element.querySelector('.k8-box');
  const protons = element.querySelector('.k8-protons');
  const count = element.querySelector('.k8-count');
  const view = element.querySelector('.k8-view');
  const track = element.querySelector('.k8-track');
  const mark = element.querySelector('.k8-mark');
  const names = element.querySelector('.k8-names');

  const ROW = { e: 22, g: 58 };
  const AXIS = 84;
  const X = (log) => (log - LOG_MIN) * DEC;
  let viewW = 600;
  let offset = null; // Lage der Achse: dieser Punkt liegt am linken Rand der Ansicht
  let target = null;
  const state = { mark: 0, refresh: null };

  // Die Achse wird einmal gezeichnet; verschoben wird sie mit transform.
  function drawTrack() {
    const ticks = [];
    for (let k = LOG_MIN; k <= LOG_MAX; k++) {
      ticks.push(`<line class="k8-grid" x1="${X(k)}" y1="4" x2="${X(k)}" y2="${AXIS}" />`);
      ticks.push(`<text x="${X(k)}" y="${AXIS + 16}" text-anchor="middle">${pow10(k)} N</text>`);
    }
    track.setAttribute('width', WIDTH);
    track.setAttribute('height', AXIS + 22);
    track.innerHTML = `
      ${ticks.join('')}
      <line class="k8-bar" style="--c: var(--${COLOR.em})" x1="0" y1="${ROW.e}" x2="${X(LOG_E)}" y2="${ROW.e}" />
      <line class="k8-bar" style="--c: var(--${COLOR.gravity})" x1="0" y1="${ROW.g}" x2="${X(LOG_G)}" y2="${ROW.g}" />
      <text class="k8-strong" x="${X(LOG_E) + 10}" y="${ROW.e + 4}">rund ${de(Math.round(F_E / 10) * 10, 0)} N</text>
      <text class="k8-strong" x="${X(LOG_G) + 10}" y="${ROW.g + 4}">rund ${sci(LOG_G)}</text>`;
    names.querySelector('.k8-name-e').style.top = `${ROW.e - 26}px`;
    names.querySelector('.k8-name-g').style.top = `${ROW.g - 26}px`;
  }
  drawTrack();

  function drawProtons(w, compact) {
    const hgt = compact ? 46 : 74;
    const r = compact ? 7 : 10;
    const gapPx = compact ? 90 : 130;
    const cx = w / 2;
    const y = compact ? 20 : 30;
    protons.setAttribute('width', w);
    protons.setAttribute('height', hgt);
    const arrow = (x, d) => `<path d="M${x} ${y}h${d * 26}m${-d * 7} -5l${d * 7} 5l${-d * 7} 5" style="fill: none; stroke: var(--${COLOR.em}); stroke-width: 1.6" />`;
    protons.innerHTML = `
      <circle class="k8-dot" style="--c: var(--pos)" cx="${cx - gapPx / 2}" cy="${y}" r="${r}" />
      <circle class="k8-dot" style="--c: var(--pos)" cx="${cx + gapPx / 2}" cy="${y}" r="${r}" />
      ${arrow(cx - gapPx / 2 - r - 6, -1)}${arrow(cx + gapPx / 2 + r + 6, 1)}
      <line class="k8-grid" x1="${cx - gapPx / 2}" y1="${y + r + 8}" x2="${cx + gapPx / 2}" y2="${y + r + 8}" style="stroke: var(--muted)" />
      <text x="${cx}" y="${y + r + 24}" text-anchor="middle">1 fm</text>
      <text class="k8-strong" x="${cx - gapPx / 2 - r - 42}" y="${y + 4}" text-anchor="end">Proton</text>
      <text class="k8-strong" x="${cx + gapPx / 2 + r + 42}" y="${y + 4}">Proton</text>`;
  }

  // Freier Bereich wie in lib/plot.js von Kapitel 5: über der Messwert-Anzeige, unter 900 px
  // links von ihr.
  let shown = '';
  function layout() {
    const w = element.clientWidth;
    const hgt = element.clientHeight;
    if (!w || !hgt) return;
    const own = element.getBoundingClientRect();
    const narrow = window.innerWidth <= 900;
    let x1 = w;
    let y1 = hgt;
    const box2 = document.querySelector('.hud')?.getBoundingClientRect();
    if (box2 && box2.width) {
      if (narrow) x1 = Math.min(x1, box2.left - own.left - 12);
      else y1 = Math.min(y1, box2.top - own.top - 14);
    }
    const key = `${w},${hgt},${x1},${y1}`;
    if (key === shown) return;
    shown = key;
    const compact = y1 < 260;
    box.classList.toggle('compact', compact);
    Object.assign(box.style, { left: '0px', top: '0px', width: `${x1}px`, height: `${y1}px` });
    drawProtons(x1, compact);
    viewW = x1;
    view.style.height = `${AXIS + 24}px`;
    mark.style.left = `${viewW / 2}px`;
    // Am Anfang steht die Marke am Ende des Gravitationsbalkens.
    if (offset === null) offset = X(LOG_G) - viewW / 2;
    place();
  }

  const clampOffset = (o) => Math.min(WIDTH - viewW / 2, Math.max(-viewW / 2, o));
  function place() {
    offset = clampOffset(offset);
    track.style.transform = `translateX(${-offset}px)`;
    const log = LOG_MIN + (offset + viewW / 2) / DEC;
    const above = Math.max(0, Math.round(log - LOG_G));
    count.innerHTML = `Marke bei <b>${pow10(Math.round(log))} N</b>${box.classList.contains('compact') ? ' · ' : '<br>'}${above === 0 ? 'beim Ende der Gravitation' : `${above} Zehnerpotenzen über der Gravitation`}`;
    view.setAttribute('aria-valuenow', String(Math.round(log)));
    state.mark = Math.round(log);
    state.refresh?.();
  }
  // Ziehen, Mausrad und Tasten verschieben die Achse.
  let drag = null;
  view.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, offset };
    target = null;
    view.setPointerCapture(e.pointerId);
    view.classList.add('drag');
  });
  view.addEventListener('pointermove', (e) => {
    if (!drag) return;
    offset = drag.offset - (e.clientX - drag.x);
    place();
  });
  const end = () => {
    drag = null;
    view.classList.remove('drag');
  };
  view.addEventListener('pointerup', end);
  view.addEventListener('pointercancel', end);
  view.addEventListener('wheel', (e) => {
    e.preventDefault();
    target = null;
    offset += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    place();
  }, { passive: false });
  view.addEventListener('keydown', (e) => {
    const step = { ArrowRight: DEC, ArrowLeft: -DEC, PageDown: 10 * DEC, PageUp: -10 * DEC }[e.key];
    if (!step) return;
    e.preventDefault();
    target = null;
    offset += step;
    place();
  });

  const display = hud([
    ['Abstand', '1 fm'],
    ['elektrisch', `rund ${de(Math.round(F_E / 10) * 10, 0)} N`],
    ['Gravitation', `rund ${sci(LOG_G)}`],
    ['Verhältnis', `rund ${pow10(RATIO)}`],
    ['Marke', ''],
    ['elektrisch genau', `${de(F_E, 1)} N`, 'physik'],
  ], 'Logarithmische Achse: ein Strich pro Zehnerpotenz.');
  display.classList.add('k4-hud');
  state.refresh = () => display.set('Marke', `${pow10(state.mark)} N`);

  const ui = h('<div class="scene-ui kit-ui"><p class="kit-caption">Springen zum Ende</p><div class="kit-row"></div></div>');
  const row = ui.querySelector('.kit-row');
  row.append(button({ label: 'Gravitation', onClick: () => { target = X(LOG_G) - viewW / 2; } }));
  row.append(button({ label: 'elektrisch', onClick: () => { target = X(LOG_E) - viewW / 2; } }));

  return {
    flat: true,
    element,
    ui,
    hud: display,
    setLook() { shown = ''; },
    update(t, dt) {
      layout();
      if (target === null) return;
      // gleitend zum Ziel, damit man die Zehnerpotenzen vorbeiziehen sieht
      const d = target - offset;
      if (Math.abs(d) < 1) {
        offset = target;
        target = null;
      } else offset += Math.sign(d) * Math.min(Math.abs(d), Math.max(60, Math.abs(d) * 2.5) * Math.min(dt, 0.05));
      place();
    },
    dispose() {},
  };
}
