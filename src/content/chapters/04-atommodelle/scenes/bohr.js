import * as THREE from 'three';
import { defineScene, body, point, line, circle, label, dispose, buttons, button, hud } from '../../../../kit/index.js';
import { h, de } from '../../../../ui.js';
import { wavelengthToColor, VISIBLE_MIN, VISIBLE_MAX } from '../../../../physics/wavelength.js';
import { at, v3 } from '../../../../kit/parts.js';
import { place } from '../../../../kit/fit.js';

// Bohr-Modell des Wasserstoffatoms mit Spektrum. Bahnradien r_n = n² a0 massstäblich
// (alle Bahnen im selben Massstab), der Kern nicht.
// Werte aus docs/FAKTEN.md: Rydberg-Energie 13,606 eV, hc = 1239,84 eV nm, a0 = 52,918 pm.

// Der Kern bewegt sich ein wenig mit (Proton 1836-mal so schwer wie das Elektron). Das senkt die
// Energien um den Faktor 1836/1837 und bringt die Linien auf wenige Zehntel nm an die gemessenen.
const RYDBERG = (13.606 * 1836) / 1837;
const HC = 1239.84;
const A0_PM = 52.918;
const LEVELS = 6;
const OUTER = 0.85; // Radius von Bahn 6 in Szeneneinheiten
const radius = (n) => (OUTER * n * n) / (LEVELS * LEVELS);
const energy = (n) => -RYDBERG / (n * n);
const OMEGA_1 = 4; // Winkelgeschwindigkeit auf Bahn 1 im Bild; im Bohr-Modell fällt sie mit 1/n³
const LIFT = 0.22; // Bahnebene liegt so weit über der Bildmitte (breite Fenster)
const CAMERA = [0, 1.25, 2.55];
const FLIGHT = 1.4; // Sekunden für ein Lichtpaket
const REACH = 1.7; // so weit fliegt es (Szeneneinheiten)

function band(nm) {
  if (nm < VISIBLE_MIN) return 'ultraviolett';
  if (nm > VISIBLE_MAX) return 'infrarot';
  return 'sichtbar';
}

const wavelengthText = (nm) => (nm >= 1000 ? `${de(nm / 1000, 2)} µm` : `${de(nm, 0)} nm`);

// --- Spektrum-Streifen (flach, in der Messwert-Anzeige) ---

const SW = 320; // Breite in px
const EDGE = 44; // Randfelder für ultraviolett und infrarot
const xOf = (nm) => EDGE + ((nm - VISIBLE_MIN) / (VISIBLE_MAX - VISIBLE_MIN)) * (SW - 2 * EDGE);

function createSpectrum() {
  const el = h(`
    <div class="wide k4-spectrum">
      <div class="k4-spectrum-labels"></div>
      <div class="k4-spectrum-strip">
        <span class="k4-edge uv"></span><span class="k4-visible"></span><span class="k4-edge ir"></span>
        <div class="k4-lines"></div>
      </div>
      <div class="k4-spectrum-scale">
        <span>ultraviolett</span><span>380 nm</span><span>750 nm</span><span>infrarot</span>
      </div>
    </div>`);
  el.style.setProperty('--w', `${SW}px`);
  el.style.setProperty('--edge', `${EDGE}px`);
  // Schwacher Regenbogen als Hintergrund des sichtbaren Bereichs.
  const stops = [];
  for (let nm = VISIBLE_MIN; nm <= VISIBLE_MAX; nm += 10) {
    stops.push(`${wavelengthToColor(nm)} ${(((nm - VISIBLE_MIN) / (VISIBLE_MAX - VISIBLE_MIN)) * 100).toFixed(1)}%`);
  }
  el.querySelector('.k4-visible').style.background = `linear-gradient(90deg, ${stops.join(', ')})`;

  const lines = el.querySelector('.k4-lines');
  const labels = el.querySelector('.k4-spectrum-labels');
  el.draw = (seen, current) => {
    lines.replaceChildren();
    labels.replaceChildren();
    const uv = [...seen].filter((nm) => nm < VISIBLE_MIN).sort((a, b) => a - b);
    const ir = [...seen].filter((nm) => nm > VISIBLE_MAX).sort((a, b) => a - b);
    const visible = [...seen].filter((nm) => nm >= VISIBLE_MIN && nm <= VISIBLE_MAX).sort((a, b) => a - b);
    const mark = (x, nm, cls) => {
      const m = h(`<i class="${cls}"></i>`);
      m.style.left = `${x}px`;
      if (cls === 'vis') m.style.setProperty('--c', wavelengthToColor(nm));
      if (Math.abs(nm - current) < 0.01) m.classList.add('now');
      lines.append(m);
    };
    // Randfelder: Striche gleichmässig verteilt, nach Wellenlänge geordnet.
    uv.forEach((nm, i) => mark(4 + ((i + 0.5) / uv.length) * (EDGE - 10), nm, 'out'));
    ir.forEach((nm, i) => mark(SW - EDGE + 6 + ((i + 0.5) / ir.length) * (EDGE - 10), nm, 'out'));
    let lastX = -Infinity;
    let row = 0;
    for (const nm of visible) {
      const x = xOf(nm);
      mark(x, nm, 'vis');
      row = x - lastX < 26 ? 1 - row : 0;
      lastX = x;
      const tag = h('<span></span>');
      tag.textContent = de(nm, 0);
      tag.style.left = `${x}px`;
      tag.classList.toggle('low', row === 1);
      if (Math.abs(nm - current) < 0.01) tag.classList.add('now');
      labels.append(tag);
    }
  };
  return el;
}

export default defineScene({
  camera: { position: CAMERA, autoRotate: true },
  state: { n: 2, seen: [], last: null },

  build({ look, colors, group: scene, state, stage, onFrame, onPointer }) {
    // Etwas nach oben, damit die Messwert-Anzeige mit dem Spektrum die Bahnen nicht verdeckt.
    const group = new THREE.Group();
    scene.add(group);
    // Unter 900 px in den Streifen zwischen Kopfzeile, Textpanel und Messwert-Anzeige (wie rutherford).
    const distance = Math.hypot(...CAMERA);
    onFrame(() => {
      if (window.innerWidth > 900) {
        group.scale.setScalar(1);
        group.position.set(0, LIFT, 0);
      }
      else place(group, stage, [0.9, 0.5], distance);
    });
    group.add(body({ look, color: colors.nucleus, radius: 0.012 }));
    const marks = [];
    for (let n = 1; n <= LEVELS; n++) {
      // Bahnen als zurückhaltende Hilfslinien; das Elektron und das Licht sind die Sache.
      group.add(line({ look, color: colors.neutral, points: circle(radius(n), 'xz', 48 + n * 16), closed: true, gain: look.id === 'nebula' ? 0.35 : 0.6 }));
      if (n >= 2) {
        const a = -Math.PI * 0.25;
        const mark = at(label({ look, text: `n = ${n}`, kind: 'value' }), Math.cos(a) * radius(n), 0.01, Math.sin(a) * radius(n));
        group.add(mark);
        marks.push(mark);
      }
    }

    // Unter 900 px liegen die Marken der inneren Bahnen übereinander. Von aussen nach innen bleibt
    // jede Marke stehen, die keine schon stehende überdeckt; die übrigen sind ausgeblendet.
    const size = { w: 0, h: 0 };
    const anchor = new THREE.Vector3();
    onFrame(() => {
      const narrow = window.innerWidth <= 900;
      const shown = [];
      for (const mark of [...marks].reverse()) {
        if (!narrow) {
          mark.visible = true;
          continue;
        }
        if (mark.visible && mark.element.offsetWidth) {
          size.w = Math.max(size.w, mark.element.offsetWidth);
          size.h = Math.max(size.h, mark.element.offsetHeight);
        }
        mark.getWorldPosition(anchor).project(stage.camera);
        const x = ((anchor.x + 1) / 2) * window.innerWidth;
        const y = ((1 - anchor.y) / 2) * window.innerHeight;
        const box = [x - size.w / 2 - 2, y - size.h - 2, x + size.w / 2 + 2, y + 2];
        mark.visible = !shown.some((b) => box[0] < b[2] && b[0] < box[2] && box[1] < b[3] && b[1] < box[3]);
        if (mark.visible) shown.push(box);
      }
    });

    const electron = point({ look, color: colors.neg, size: look.id === 'nebula' ? 0.1 : 0.075 });
    group.add(electron);
    let angle = Math.random() * Math.PI * 2;
    const photons = [];

    // Lichtpaket: Wellenlinie, die radial davonfliegt (out) oder hereinkommt (in).
    function photon(nm, direction, onArrive) {
      const col = wavelengthToColor(nm);
      const dir = v3(Math.cos(angle), 0, Math.sin(angle));
      const side = v3(0, 1, 0);
      const r0 = radius(state.n);
      const path = (u) => {
        // u = 0 am Elektron, u = 1 weit draussen
        const r = r0 + u * REACH;
        return dir.clone().multiplyScalar(r).addScaledVector(side, 0.035 * Math.sin(u * 46));
      };
      const pts = [];
      for (let i = 0; i <= 120; i++) pts.push(path(i / 120));
      const wave = line({ look, color: col, points: pts });
      const packet = point({ look, color: col, size: 0.07 });
      const tag = label({ look, text: wavelengthText(nm), kind: 'value' });
      group.add(wave, packet, tag);
      photons.push({ wave, packet, tag, path, direction, t: 0, onArrive });
    }

    function jump(target) {
      if (target === state.n || photons.length) return;
      const from = state.n;
      const dE = Math.abs(energy(target) - energy(from));
      const nm = HC / dE;
      state.last = { from, to: target, dE, nm };
      if (target < from) {
        // nach innen: Sprung, dann fliegt das Licht davon
        state.n = target;
        state.seen = [...new Set([...state.seen, nm])];
        photon(nm, 'out');
      } else {
        // nach aussen: Licht kommt herein, dann der Sprung
        photon(nm, 'in', () => {
          state.n = target;
          state.seen = [...new Set([...state.seen, nm])];
          state.refresh();
        });
      }
      state.refresh();
    }
    state.jump = jump;

    // Klick: Schnittpunkt mit der Bahnebene, dann die nächste Bahn (Toleranz wächst mit dem Radius).
    onPointer((raycaster) => {
      const hit = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -group.position.y), hit)) return;
      group.worldToLocal(hit);
      const r = Math.hypot(hit.x, hit.z);
      let best = null;
      let bestDist = Infinity;
      for (let n = 1; n <= LEVELS; n++) {
        const d = Math.abs(r - radius(n));
        if (d < bestDist) {
          bestDist = d;
          best = n;
        }
      }
      if (bestDist < Math.max(0.04, radius(best) * 0.12)) jump(best);
    });

    onFrame((t, dt) => {
      dt = Math.min(dt, 0.1);
      angle += (OMEGA_1 / state.n ** 3) * dt;
      const r = radius(state.n);
      electron.position.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
      for (let i = photons.length - 1; i >= 0; i--) {
        const p = photons[i];
        p.t += dt / FLIGHT;
        const u = Math.min(1, p.t);
        if (p.direction === 'out') {
          p.wave.setProgress(u);
          p.packet.position.copy(p.path(u));
        } else {
          // Die Welle zieht sich von aussen zum Elektron zusammen.
          p.wave.setProgress(1 - u);
          p.packet.position.copy(p.path(1 - u));
        }
        p.tag.position.copy(p.packet.position).add(v3(0, 0.06, 0));
        if (p.t >= 1) {
          dispose(p.wave);
          dispose(p.packet);
          dispose(p.tag);
          photons.splice(i, 1);
          p.onArrive?.();
        }
      }
    });
  },

  ui({ state }) {
    const ui = h('<div class="scene-ui kit-ui"><div class="kit-row"></div></div>');
    // Ein Klick springt nur, wenn gerade kein Lichtpaket unterwegs ist. Gedrückt bleibt darum die
    // Bahn, auf der das Elektron ist; refresh führt sie nach.
    const levels = buttons({
      label: 'Bahn wählen',
      entries: Array.from({ length: LEVELS }, (_, i) => [i + 1, `n = ${i + 1}`]),
      value: state.n,
      onPick: (n) => {
        levels.set(state.n);
        state.jump?.(n);
      },
    });
    state.showLevel = levels.set;
    ui.prepend(levels);
    ui.querySelector(':scope > .kit-row').append(button({
      label: 'Spektrum leeren',
      onClick: () => {
        state.seen = [];
        state.refresh();
      },
    }));
    return ui;
  },

  hud({ state }) {
    const display = hud(
      [['Zustand', ''], ['Energie', ''], ['Bahnradius', ''], ['Übergang', ''], ['Energiedifferenz', ''], ['Wellenlänge', '']],
      'Bahnen massstäblich, Kern nicht. Bohr-Modell: historisch.',
    );
    display.classList.add('k4-hud');
    const spectrum = createSpectrum();
    display.append(spectrum);
    state.refresh = () => {
      state.showLevel?.(state.n);
      const last = state.last;
      display.set('Zustand', `n = ${state.n}`);
      display.set('Energie', `${de(energy(state.n), 2)} eV`);
      display.set('Bahnradius', `${de(state.n ** 2 * A0_PM, 0)} pm`);
      display.set('Übergang', last ? `${last.from} → ${last.to}` : '–');
      display.set('Energiedifferenz', last ? `${de(last.dE, 2)} eV` : '–');
      display.set('Wellenlänge', last ? `${wavelengthText(last.nm)} · ${band(last.nm)}` : '–');
      spectrum.draw(state.seen, last ? last.nm : null);
    };
    state.refresh();
    return display;
  },
});
