import * as THREE from 'three';
import { surface } from '../../../../../kit/index.js';

// Fläche aus dem Baukasten mit festem Farbbereich. Der Baustein passt die Helligkeit sonst der
// grössten Auslenkung an: Eine fast ruhige Fläche sähe dann so bewegt aus wie eine stark angeregte.
// range: Auslenkung, die als «voll» gilt (Berge darüber leuchten heller).
// Am Objekt wie surface: update(t), setGain(wert).
export function field({ range, ...options }) {
  const object = surface(options);
  const update = object.update;
  const uniforms = object.material.uniforms;
  object.update = (t) => {
    update(t);
    uniforms.uRange.value = range;
  };
  uniforms.uRange.value = range;
  return object;
}

// Schnittpunkt eines Klicks mit der waagrechten Ebene y = level im Koordinatensystem von view
// (view ist nur verschoben und gleichmässig skaliert). Gibt { x, z } zurück oder null.
const plane = new THREE.Plane();
const hit = new THREE.Vector3();
export function pick(raycaster, view, level = 0) {
  view.updateMatrixWorld();
  plane.set(new THREE.Vector3(0, 1, 0), -(view.position.y + level * view.scale.y));
  if (!raycaster.ray.intersectPlane(plane, hit)) return null;
  view.worldToLocal(hit);
  return { x: hit.x, z: hit.z, distance: raycaster.ray.origin.distanceTo(view.localToWorld(hit.clone())) };
}
