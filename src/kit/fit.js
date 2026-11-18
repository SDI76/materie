import * as THREE from 'three';

// Hält das Hauptobjekt im freien Bereich der Bühne: rechts vom Textpanel auf breiten Fenstern,
// zwischen Kopfzeile und Textpanel unter 900 px. In jedem Bild aufrufen (über onFrame).
//
// object: die Gruppe mit dem Hauptobjekt, Mitte im Ursprung.
// size: halbe Breite und halbe Höhe des Objekts in Szeneneinheiten ([x, y]); bei Szenen, die sich
//   drehen, beide gleich dem Radius der umhüllenden Kugel.
// distance: Abstand der Kamera in der Ausgangsansicht. Gerechnet wird mit diesem Abstand, nicht mit
//   dem aktuellen, damit Zoomen mit dem Mausrad weiter wirkt.
// lift: auf breiten Fenstern so viele Szeneneinheiten nach oben, damit die Messwert-Anzeige unten
//   rechts nichts verdeckt (Standard 0).
//
// Unter 900 px verkleinert die Funktion das Objekt, bis es in den Streifen zwischen Kopfzeile und
// Textpanel passt, und schiebt es in dessen Mitte. Auf breiten Fenstern verkleinert sie es nur,
// wenn es sonst über den Rand ragen würde; die Lage bleibt die der Bühne.
export function fit(object, stage, size, distance, lift = 0) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const half = Math.tan(THREE.MathUtils.degToRad(stage.camera.fov) / 2) * distance;
  const ppu = h / 2 / half; // Pixel pro Szeneneinheit im Ursprung
  const bar = document.querySelector('.topbar')?.getBoundingClientRect();
  const panel = document.querySelector('.panel')?.getBoundingClientRect();
  const top = (bar ? bar.bottom : 0) - 24; // die Kopfzeile läuft unten in einen Verlauf aus
  const margin = 1.2;
  let scale;
  let shift = 0;
  if (w > 900) {
    const left = (panel ? panel.right : 404) + 16;
    const cx = w / 2 + 190; // so verschiebt die Bühne das Bild (camera.setViewOffset)
    const halfW = Math.min(cx - left, w - 16 - cx);
    const halfH = Math.min(h / 2 - top - lift * ppu, h / 2 - 16 + lift * ppu);
    scale = Math.min(1, halfW / (size[0] * margin * ppu), halfH / (size[1] * margin * ppu));
    shift = lift;
  } else {
    const bottom = (panel ? panel.top : h * 0.54) - 8;
    const halfH = Math.max(20, (bottom - top) / 2);
    const halfW = w / 2 - 16;
    scale = Math.min(1, halfW / (size[0] * margin * ppu), halfH / (size[1] * margin * ppu));
    // Die Bühne setzt den Ursprung auf 30 % der Höhe; die Mitte des Streifens liegt meist tiefer.
    shift = -((top + bottom) / 2 - 0.3 * h) / ppu;
  }
  object.scale.setScalar(scale);
  object.position.y = shift;
}

// Wie fit (Hauptobjekt im freien Bereich halten), dazu unter 900 px: Die Messwert-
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
