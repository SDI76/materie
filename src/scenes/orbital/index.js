import * as THREE from 'three';
import { ORBITALS, A0_PM } from '../../physics/orbitals.js';
import { h, choice, de } from '../../ui.js';
import { createNebula } from './nebula.js';
import { createStardust } from './stardust.js';
import { createHologram } from './hologram.js';

// Orbital-Szene aus der Look-Studie: das Wasserstoffatom mit fünf Orbitalen.
// Jeder Look hat eine eigene Darstellung; ein Look-Wechsel tauscht sie aus und behält das Orbital.
const VIEWS = { nebula: createNebula, stardust: createStardust, hologram: createHologram };

const NOTES = {
  nebula: 'Je heller die Wolke, desto wahrscheinlicher findest du das Elektron dort.',
  stardust: 'Jeder Punkt ist eine gedachte Messung des Elektrons. Wo viele Punkte liegen, findet man es oft.',
  hologram: 'Die Schalen verbinden Orte gleicher Wahrscheinlichkeit, wie Höhenlinien auf einer Karte.',
};

export default function createScene() {
  const group = new THREE.Group();
  let lookId = null;
  let view = null;
  let orbital = 0;

  const ui = h(`
    <div class="scene-ui">
      <p class="look-note"></p>
      <div class="orbitals" role="group" aria-label="Orbital wählen"></div>
      <p class="orbital-desc"></p>
      <ul class="legend">
        <li><i class="pos"></i>Welle positiv</li>
        <li><i class="neg"></i>Welle negativ</li>
      </ul>
    </div>`);
  const hud = h('<dl class="hud"></dl>');

  const setActive = choice(ui.querySelector('.orbitals'), ORBITALS.map((o, i) => [i, o.id]), (i) => {
    orbital = i;
    view.setOrbital(orbital, ORBITALS[orbital]);
    show();
  });

  function show() {
    const orb = ORBITALS[orbital];
    setActive(orbital);
    ui.querySelector('.look-note').textContent = NOTES[lookId];
    ui.querySelector('.orbital-desc').textContent = orb.desc;
    const widthNm = (2 * orb.extent * A0_PM) / 1000;
    hud.innerHTML = `
      <dt>Zustand</dt><dd>n = ${orb.n} · l = ${orb.l} · m = ${orb.m}</dd>
      <dt>Energie</dt><dd>${de(-13.606 / orb.n ** 2, 2)} eV</dd>
      <dt>Bildausschnitt</dt><dd>${de(widthNm, 2)} nm</dd>
      ${lookId === 'stardust' ? '<dt>Messungen</dt><dd class="measured">0</dd>' : ''}
      <div class="wide">Kern nicht massstäblich: real Zehntausende Male kleiner als das Atom</div>`;
  }

  function dropView() {
    group.remove(view.group);
    view.dispose();
  }

  return {
    group,
    ui,
    hud,
    camera: { position: [1.9, 0.9, 3.1], autoRotate: true },
    // Die Darstellungen bringen ihre eigenen, am Bildschirm abgestimmten Bloom- und Pixelwerte mit.
    get settings() {
      return { bloom: view.bloom, pixelRatio: view.pixelRatio };
    },
    setLook(look) {
      if (view) dropView();
      lookId = look.id;
      view = VIEWS[look.id](look.colors);
      group.add(view.group);
      view.setOrbital(orbital, ORBITALS[orbital]);
      show();
    },
    update(t, dt, stage) {
      view.update(t, dt, stage);
      const measured = hud.querySelector('.measured');
      if (measured) measured.textContent = view.measured.toLocaleString('de-CH');
    },
    dispose() {
      dropView();
    },
  };
}
