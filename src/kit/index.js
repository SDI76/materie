// Look-Baukasten: sechs Bausteine, die alle drei Looks beherrschen, der Szenen-Helfer und die
// Bedienelemente. Wie jeder Baustein pro Look aussieht, steht in docs/DESIGN.md («Look-Baukasten»).
//
// Jeder Baustein nimmt als erste Angabe look (Eintrag aus LOOKS) und gibt ein THREE.Object3D
// zurück. Bausteine mit update (cloud, surface) müssen in jedem Bild über onFrame aufgerufen werden.
// Jeder Baustein nimmt gain (Helligkeit 0 bis 1, Standard 1) und hat am Objekt setGain(wert).
export { defineScene, dispose } from './scene.js';
export { body } from './body.js';
export { point } from './point.js';
export { cloud, sampleDensity } from './cloud.js';
export { line, circle } from './line.js';
export { surface } from './surface.js';
export { label } from './label.js';
export { slider, buttons, button, hud } from './controls.js';
