import { buttons } from '../../../../kit/index.js';
import { h } from '../../../../ui.js';
import { createPlot, text } from '../../05-quantenmechanik/scenes/lib/plot.js';

// Flache Szene: drei Feynman-Diagramme als SVG, Zeit von links nach rechts. Gerade Linien mit
// Pfeil sind Materieteilchen (Pfeil gegen die Zeit: Antiteilchen), Wellenlinien Kraftteilchen,
// Punkte Knoten. Fährt man über ein Stück (oder fokussiert es mit der Tastatur), erklärt ein
// Satz darunter, wofür es steht. Gezeichnet in einer Fläche von 520 × 300, die Schrift bleibt
// unabhängig von der Skalierung 13 px gross.

const W = 520;
const H = 300;
const HINT = 'Fahre mit der Maus über eine Linie oder einen Knoten.';

// kind: fermion (Pfeil mit der Zeit), anti (Pfeil gegen die Zeit), boson (Wellenlinie),
// spectator (unbeteiligtes Quark, schwach), vertex (Knoten). c: CSS-Variable der Farbe.
const DIAGRAMS = {
  moller: {
    name: 'Zwei Elektronen stossen sich ab',
    items: [
      { kind: 'fermion', c: 'lepton', from: [40, 50], to: [260, 85], label: ['e⁻', 'start'], info: 'Ein Elektron kommt herein. Gerade Linie: ein Materieteilchen, der Pfeil zeigt mit der Zeit.' },
      { kind: 'fermion', c: 'lepton', from: [260, 85], to: [480, 50], label: ['e⁻', 'end'], info: 'Das Elektron geht hinaus, in eine andere Richtung: Es wurde abgelenkt.' },
      { kind: 'fermion', c: 'lepton', from: [40, 250], to: [260, 215], label: ['e⁻', 'start'], info: 'Ein zweites Elektron kommt herein.' },
      { kind: 'fermion', c: 'lepton', from: [260, 215], to: [480, 250], label: ['e⁻', 'end'], info: 'Auch das zweite Elektron geht abgelenkt hinaus. Messbar sind nur die Elektronen, die herein- und hinausgehen.' },
      { kind: 'boson', c: 'boson', from: [260, 85], to: [260, 215], label: ['γ', 'side'], info: 'Wellenlinie: ein Photon zwischen den Knoten. Es ist ein virtuelles Teilchen, ein Term der Rechnung, kein Photon, das man messen könnte.' },
      { kind: 'vertex', at: [260, 85], info: 'Knoten: Hier wirkt die elektromagnetische Kraft. Jeder Knoten bringt einen Faktor der Ladung in die Rechnung.' },
      { kind: 'vertex', at: [260, 215], info: 'Knoten: Hier wirkt die elektromagnetische Kraft. Wo die Elektronen dazwischen sind, sagt das Diagramm nicht.' },
    ],
  },
  beta: {
    name: 'Betazerfall',
    items: [
      { kind: 'spectator', c: 'quark', from: [40, 225], to: [480, 225], label: ['u', 'both'], info: 'Ein Up-Quark läuft unverändert durch. Es nimmt am Vorgang nicht teil.' },
      { kind: 'spectator', c: 'quark', from: [40, 265], to: [480, 265], label: ['d', 'both'], info: 'Ein Down-Quark läuft unverändert durch. Es nimmt am Vorgang nicht teil.' },
      { kind: 'fermion', c: 'quark', from: [40, 185], to: [210, 185], label: ['d', 'start'], info: 'Ein Down-Quark des Neutrons kommt herein.' },
      { kind: 'fermion', c: 'quark', from: [210, 185], to: [480, 185], label: ['u', 'end'], info: 'Hinaus geht ein Up-Quark. Mit den beiden anderen Quarks bildet es jetzt ein Proton.' },
      { kind: 'boson', c: 'boson', from: [210, 185], to: [330, 95], label: ['W⁻', 'side'], info: 'Wellenlinie: ein W⁻-Boson, virtuell. Es trägt die Ladung −1 vom Quark zu den Leptonen. Ein echtes W wäre viel zu schwer für diesen Zerfall.' },
      { kind: 'fermion', c: 'lepton', from: [330, 95], to: [480, 35], label: ['e⁻', 'end'], info: 'Ein Elektron fliegt davon. Man kann es messen, es ist die Betastrahlung.' },
      { kind: 'anti', c: 'lepton', from: [330, 95], to: [480, 135], label: ['ν̄ₑ', 'end'], info: 'Ein Antineutrino fliegt davon. Sein Pfeil zeigt gegen die Zeit: So zeichnet man Antiteilchen.' },
      { kind: 'vertex', at: [210, 185], info: 'Knoten der schwachen Kraft: Das Down-Quark wird zum Up-Quark. Die Ladung stimmt: −1/3 = +2/3 − 1.' },
      { kind: 'vertex', at: [330, 95], info: 'Zweiter Knoten: Das W⁻ wird zu Elektron und Antineutrino. Die Ladung stimmt: −1 = −1 + 0.' },
    ],
    brackets: [['Neutron', 40], ['Proton', 480]],
  },
  annihilation: {
    name: 'Elektron und Positron vernichten sich',
    items: [
      { kind: 'fermion', c: 'lepton', from: [40, 50], to: [250, 90], label: ['e⁻', 'start'], info: 'Ein Elektron kommt herein.' },
      { kind: 'anti', c: 'lepton', from: [40, 250], to: [250, 210], label: ['e⁺', 'start'], info: 'Ein Positron kommt herein, das Antiteilchen des Elektrons. Sein Pfeil zeigt gegen die Zeit.' },
      { kind: 'fermion', c: 'lepton', from: [250, 210], to: [250, 90], label: null, info: 'Innere Linie: ein virtuelles Elektron. Es verbindet die beiden Knoten in der Rechnung, messen kann man es nicht.' },
      { kind: 'boson', c: 'boson', from: [250, 90], to: [480, 50], label: ['γ', 'end'], info: 'Ein Photon geht hinaus. Messbar sind am Ende zwei Photonen.' },
      { kind: 'boson', c: 'boson', from: [250, 210], to: [480, 250], label: ['γ', 'end'], info: 'Ein zweites Photon geht hinaus. Elektron und Positron sind verschwunden.' },
      { kind: 'vertex', at: [250, 90], info: 'Knoten: Ein Elektron und ein Photon treffen sich. Hier wirkt die elektromagnetische Kraft.' },
      { kind: 'vertex', at: [250, 210], info: 'Knoten: Auch hier treffen sich ein Elektron und ein Photon. Ladung bleibt erhalten: −1 + 1 = 0 + 0.' },
    ],
  },
};

const CSS = `
.k8-feyn .k8-hit { fill: none; stroke: transparent; stroke-width: 22; pointer-events: stroke; cursor: help; }
.k8-feyn .k8-vhit { fill: transparent; pointer-events: all; cursor: help; }
.k8-feyn .k8-item { outline: none; }
.k8-feyn .k8-ln { fill: none; stroke: var(--c); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.k8-feyn .k8-spect { opacity: 0.45; }
.k8-feyn .k8-arrow { fill: var(--c); }
.k8-feyn .k8-vtx { fill: var(--text); }
.k8-feyn .k8-item.on .k8-ln { stroke-width: 3.2; }
.k8-feyn .k8-item.on .k8-vtx { fill: var(--accent); }
.k8-feyn .k8-item.on .k8-spect, .k8-feyn .k8-item.on.k8-spect { opacity: 1; }
.k8-feyn .k8-lab { fill: var(--text); font-family: var(--mono); }
.k8-feyn .k8-time { fill: var(--muted); font-family: var(--mono); }
.k8-feyn .k8-axis { stroke: var(--muted); stroke-width: 1; fill: none; }
.k8-feyn .k8-info { position: absolute; margin: 0; color: var(--text); font-size: 14px; line-height: 1.45; }
.k8-feyn .k8-info b { color: var(--accent); font-weight: 600; }
[data-look='nebula'] .k8-feyn .k8-ln { filter: drop-shadow(0 0 3px var(--c)) drop-shadow(0 0 8px var(--c)); }
[data-look='nebula'] .k8-feyn .k8-vtx { filter: drop-shadow(0 0 5px var(--text)); }
[data-look='stardust'] .k8-feyn .k8-ln { stroke-dasharray: 0 5; stroke-width: 2.6; }
[data-look='stardust'] .k8-feyn .k8-item.on .k8-ln { stroke-width: 3.6; }
[data-look='hologram'] .k8-feyn .k8-ln { stroke-width: 1.4; filter: drop-shadow(0 0 2px var(--c)); }
[data-look='hologram'] .k8-feyn .k8-vtx { fill: none; stroke: var(--text); stroke-width: 1.5; }
[data-look='hologram'] .k8-feyn .k8-item.on .k8-vtx { stroke: var(--accent); }
`;

// Wellenlinie von a nach b, in SVG-Koordinaten
function wave(a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const n = Math.max(2, Math.round(len / 16));
  const ux = dx / len;
  const uy = dy / len;
  let d = `M${a[0]} ${a[1]}`;
  for (let i = 1; i <= n * 8; i++) {
    const s = i / (n * 8);
    const off = 7 * Math.sin(s * n * 2 * Math.PI);
    d += `L${(a[0] + dx * s - uy * off).toFixed(1)} ${(a[1] + dy * s + ux * off).toFixed(1)}`;
  }
  return d;
}

// Pfeilspitze in der Mitte der Strecke, dir = 1 mit der Linie, −1 gegen sie
function arrow(a, b, dir) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + (dir < 0 ? Math.PI : 0);
  const p = (r, t) => `${(mx + Math.cos(ang + t) * r).toFixed(1)} ${(my + Math.sin(ang + t) * r).toFixed(1)}`;
  return `M${p(7, 0)}L${p(7, 2.5)}L${p(7, -2.5)}Z`;
}

export default function createScene() {
  const plot = createPlot('Feynman-Diagramm');
  const { element, svg } = plot;
  element.classList.add('k8-feyn');
  element.insertAdjacentHTML('afterbegin', `<style>${CSS}</style>`);
  const info = h('<p class="k8-info" aria-live="polite"></p>');
  element.append(info);
  let current = 'moller';
  let rect = null;

  function setInfo(item) {
    info.innerHTML = '';
    const b = document.createElement('b');
    b.textContent = `${DIAGRAMS[current].name}. `;
    info.append(b, item ? item.info : HINT);
  }

  function draw(r) {
    rect = r;
    const w = r.x1 - r.x0;
    const hgt = r.y1 - r.y0;
    // Breit und flach: Erklärung rechts neben dem Diagramm, sonst darunter.
    const side = w > 2.1 * hgt;
    const infoW = side ? Math.min(320, w * 0.38) : Math.min(560, w);
    const infoH = side ? 0 : 88;
    const k = Math.min(1.6, (side ? w - infoW - 24 : w) / W, (hgt - infoH - 24) / (H + 30));
    const dw = W * k;
    const dh = (H + 30) * k;
    const ox = r.x0 + (side ? (w - infoW - 24 - dw) / 2 : (w - dw) / 2);
    const oy = r.y0 + Math.max(0, (hgt - infoH - dh) / 2);
    const fs = 13 / k; // Schrift in Einheiten der Fläche, gezeichnet 13 px
    Object.assign(info.style, side
      ? { left: `${ox + dw + 24}px`, top: `${oy + dh / 2 - 40}px`, width: `${infoW}px`, textAlign: 'left' }
      : { left: `${r.x0 + (w - infoW) / 2}px`, top: `${oy + dh + 12}px`, width: `${infoW}px`, textAlign: 'center' });

    const d = DIAGRAMS[current];
    const parts = d.items.map((it, i) => {
      if (it.kind === 'vertex') {
        const [x, y] = it.at;
        return `<g class="k8-item" data-i="${i}" tabindex="0" role="button" aria-label="Knoten">
          <circle class="k8-vhit" cx="${x}" cy="${y}" r="14" />
          <circle class="k8-vtx" cx="${x}" cy="${y}" r="5" /></g>`;
      }
      const geo = it.kind === 'boson' ? wave(it.from, it.to) : `M${it.from[0]} ${it.from[1]}L${it.to[0]} ${it.to[1]}`;
      const head = it.kind === 'boson' ? '' : `<path class="k8-arrow${it.kind === 'spectator' ? ' k8-spect' : ''}" d="${arrow(it.from, it.to, it.kind === 'anti' ? -1 : 1)}" />`;
      let labels = '';
      if (it.label) {
        const [t, where] = it.label;
        const lab = (x, y, anchor) => text(x, y, t, 'k8-lab', anchor, `style="font-size: ${fs}px"`);
        const pad = 10;
        if (where === 'start' || where === 'both') labels += lab(it.from[0] - pad, it.from[1] + fs * 0.35, 'end');
        if (where === 'end' || where === 'both') labels += lab(it.to[0] + pad, it.to[1] + fs * 0.35, 'start');
        if (where === 'side') {
          const mx = (it.from[0] + it.to[0]) / 2;
          const my = (it.from[1] + it.to[1]) / 2;
          labels += lab(mx + 16, my + fs * 0.35, 'start');
        }
      }
      const name = it.label ? it.label[0] : 'innere Linie';
      return `<g class="k8-item${it.kind === 'spectator' ? ' k8-spect' : ''}" data-i="${i}" style="--c: var(--${it.c})" tabindex="0" role="button" aria-label="${name}">
        <path class="k8-ln" d="${geo}" />${head}
        <path class="k8-hit" d="${geo}" />${labels}</g>`;
    }).join('');
    const brackets = (d.brackets ?? []).map(([t, x]) => text(x, 296, t, 'k8-time', x < W / 2 ? 'start' : 'end', `style="font-size: ${fs}px"`)).join('');
    svg.innerHTML = `
      <g transform="translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${k.toFixed(4)})">
        ${parts}
        ${brackets}
        <path class="k8-axis" d="M40 ${H + 16}H480M472 ${H + 11}L480 ${H + 16}L472 ${H + 21}" />
        ${text(260, H + 16 + fs * 1.2, 'Zeit', 'k8-time', 'middle', `style="font-size: ${fs}px"`)}
      </g>`;
    for (const g of svg.querySelectorAll('.k8-item')) {
      const item = d.items[Number(g.dataset.i)];
      const on = () => {
        for (const o of svg.querySelectorAll('.k8-item.on')) o.classList.remove('on');
        g.classList.add('on');
        setInfo(item);
      };
      g.addEventListener('pointerenter', on);
      g.addEventListener('focus', on);
      g.addEventListener('click', on);
    }
    setInfo(null);
  }

  plot.onDraw(draw);

  const ui = h('<div class="scene-ui kit-ui"></div>');
  ui.append(buttons({
    label: 'Diagramm',
    entries: [['moller', 'Abstossung'], ['beta', 'Betazerfall'], ['annihilation', 'Vernichtung']],
    value: current,
    onPick: (key) => {
      current = key;
      if (rect) draw(rect);
    },
  }));

  return {
    flat: true,
    element,
    ui,
    setLook() { plot.redraw(); },
    update() { plot.update(); },
    dispose() {},
  };
}
