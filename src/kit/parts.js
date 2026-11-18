import * as THREE from 'three';

// Kleine Helfer, die Szenen in vielen Kapiteln teilen (bis Paket 17 in Kapitel 2).

export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function at(object, x, y, z) {
  object.position.set(x, y, z);
  return object;
}

// Kanten eines Quaders mit den halben Seitenlängen hx, hy, hz: zwei Rechtecke und vier Stützen,
// als Punktlisten für line({ smooth: false }).
export function boxEdges(hx, hy, hz) {
  const rect = (y) => [v3(-hx, y, -hz), v3(hx, y, -hz), v3(hx, y, hz), v3(-hx, y, hz)];
  const posts = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([x, z]) => [v3(x, -hy, z), v3(x, hy, z)]);
  return [{ points: rect(-hy), closed: true }, { points: rect(hy), closed: true }, ...posts.map((points) => ({ points, closed: false }))];
}

// Gibt einer Szene aus defineScene eigene Bloom-Werte für einzelne Looks (Szenen-Vertrag:
// settings darf ein Getter sein und vom Look abhängen). byLook: { nebula: { strength, radius,
// threshold } }; Looks ohne Eintrag behalten die Werte der Look-Tabelle.
export function withBloom(create, byLook) {
  return () => {
    const scene = create();
    let id = null;
    const setLook = scene.setLook;
    scene.setLook = (look) => {
      id = look.id;
      setLook(look);
    };
    Object.defineProperty(scene, 'settings', { get: () => (byLook[id] ? { bloom: byLook[id] } : undefined) });
    return scene;
  };
}
