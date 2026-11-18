import * as THREE from 'three';
import { line, cloud } from '../../../../../kit/index.js';
import { v3 } from '../../../02-stoffe/scenes/lib/parts.js';

// Gerade Flussröhre zwischen zwei Punkten, die sich in jedem Bild bewegen dürfen. Gebaut wird sie
// einmal mit der Länge L0 entlang x; set(a, b) dreht, verschiebt und streckt sie nur entlang ihrer
// Achse, ohne neue Geometrie. Im Hologramm ist eine Linie ein Pixel breit; dort wird die Röhre ein
// Bündel aus fünf Linien. Um die Linie liegt ein schmaler Schleier aus Punkten: das Gluonfeld.
// field: Zahl der Punkte im Schleier (0 = keiner).
// Am Objekt: set(a, b), setGain(wert) (wirkt auf Linien und Schleier) und update(t, dt) für den
// Schleier, in jedem Bild aufrufen.
const L0 = 0.45;
const X = new THREE.Vector3(1, 0, 0);
const dir = new THREE.Vector3();

export function fluxTube({ look, color, width = 1, gain = 1, field = 0, fieldGain = 0.3, spread = 0.012 }) {
  const tube = new THREE.Group();
  const offsets = look.id === 'hologram' ? [[0, 0, 1], [spread, 0, 0.55], [-spread, 0, 0.55], [0, spread, 0.55], [0, -spread, 0.55]] : [[0, 0, 1]];
  const parts = offsets.map(([y, z, g]) => {
    const l = line({ look, color, points: [v3(0, y, z), v3(L0, y, z)], smooth: false, width, gain: gain * g });
    l.userData.base = g;
    tube.add(l);
    return l;
  });
  let sleeve = null;
  if (field) {
    const pos = new Float32Array(field * 3);
    for (let i = 0; i < field; i++) {
      const r = Math.abs(gauss()) * 0.03;
      const a = Math.random() * Math.PI * 2;
      pos.set([Math.random() * L0, Math.cos(a) * r, Math.sin(a) * r], i * 3);
    }
    sleeve = cloud({ look, color, positions: pos, reveal: false, gain: gain * fieldGain });
    sleeve.userData.base = fieldGain;
    tube.add(sleeve);
  }
  tube.set = (a, b) => {
    dir.subVectors(b, a);
    const len = Math.max(1e-4, dir.length());
    tube.position.copy(a);
    tube.quaternion.setFromUnitVectors(X, dir.divideScalar(len));
    tube.scale.set(len / L0, 1, 1);
    return tube;
  };
  tube.setGain = (value) => {
    for (const l of parts) l.setGain(value * l.userData.base);
    sleeve?.setGain(value * sleeve.userData.base);
    return tube;
  };
  tube.update = (t, dt) => sleeve?.update(t, dt);
  return tube;
}

function gauss() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}
