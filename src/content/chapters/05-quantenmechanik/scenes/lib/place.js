import * as THREE from 'three';
import { fit } from '../../../02-stoffe/scenes/lib/fit.js';

// Wie fit aus Kapitel 2 (Hauptobjekt im freien Bereich halten), dazu unter 900 px: Die Messwert-
// Anzeige steht dann oben rechts (k4-hud). Das Objekt rückt in die Mitte des Streifens links von
// ihr und wird so weit verkleinert, dass es neben ihr Platz hat. In jedem Bild aufrufen.
export function place(object, stage, size, distance, lift = 0) {
  fit(object, stage, size, distance, lift);
  object.position.x = 0;
  if (window.innerWidth > 900) return;
  const box = document.querySelector('.hud.k4-hud')?.getBoundingClientRect();
  if (!box || !box.width) return;
  const w = window.innerWidth;
  const ppu = window.innerHeight / 2 / (Math.tan(THREE.MathUtils.degToRad(stage.camera.fov) / 2) * distance);
  const left = 16;
  const right = box.left - 12;
  const half = (right - left) / 2;
  const k = Math.min(1, half / (size[0] * 1.1 * ppu * object.scale.x));
  object.scale.multiplyScalar(k);
  object.position.x = ((left + right) / 2 - w / 2) / ppu;
}
