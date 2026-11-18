import * as THREE from 'three';

// Ziehen in der Ebene z = 0 eines Objekts, nach dem Muster aus Kapitel 3 (scenes/energie.js).
// Schaltet Drehen und die Hinweiszeile der Bühne ab. down(q) bekommt den Punkt im
// Koordinatensystem von object und gibt true zurück, wenn das Ziehen beginnen soll; move(q) folgt
// dem Zeiger, up() beim Loslassen. Listener werden über onDispose entfernt.
export function dragInPlane({ stage, object, onDispose, down, move, up = () => {}, cursor = 'grab' }) {
  stage.controls.enabled = false;
  stage.controls.autoRotate = false;
  const canvas = stage.renderer.domElement;
  canvas.style.cursor = cursor;
  const hint = document.querySelector('.hint');
  if (hint) hint.hidden = true;

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  let active = false;
  function local(e) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, stage.camera);
    if (!raycaster.ray.intersectPlane(plane, hit)) return null;
    return object.worldToLocal(hit.clone());
  }
  const onDown = (e) => {
    const q = local(e);
    if (!q || !down(q)) return;
    active = true;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!active) return;
    const q = local(e);
    if (q) move(q);
  };
  const onUp = () => {
    if (!active) return;
    active = false;
    up();
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  onDispose(() => {
    canvas.style.cursor = '';
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointercancel', onUp);
  });
}
