import * as THREE from 'three';
import { frame } from './common.js';

// Gibt ein Objekt mit allem darunter frei und hängt es aus: Geometrien, Materialien, Texturen in
// den Uniforms und die DOM-Elemente der Etiketten. Für Objekte, die eine Szene selbst wieder
// entfernt (Spuren, Lichtpakete). defineScene räumt beim Neubau mit derselben Funktion ab.
export function dispose(object) {
  object.traverse((o) => {
    o.geometry?.dispose();
    for (const m of [o.material].flat()) {
      if (!m) continue;
      for (const u of Object.values(m.uniforms ?? {})) if (u.value?.isTexture) u.value.dispose();
      m.map?.dispose();
      m.dispose();
    }
    // Etiketten: CSS2DObject entfernt sein Element nur, wenn es selbst ausgehängt wird.
    if (o.isCSS2DObject) o.element.remove();
  });
  object.removeFromParent();
}

// Szenen-Helfer: erfüllt den Szenen-Vertrag (docs/ARCHITEKTUR.md). build baut den Inhalt für den
// aktuellen Look; bei jedem Look-Wechsel und bei rebuild() wird alles abgeräumt und neu gebaut.
// state bleibt dabei erhalten. ui und hud werden einmal erzeugt.
//
// build bekommt ausser look, colors, group, state und onFrame:
// - stage: die Bühne (Kamera, Renderer, Canvas). Darum läuft der erste Aufbau erst mit dem ersten
//   Bild; danach baut ein Look-Wechsel sofort neu.
// - onDispose(fn): fn läuft beim Abräumen, also vor jedem Neubau und beim Aushängen der Szene.
// - onPointer(fn): meldet Klicks in die Szene. fn(raycaster, event) bekommt einen fertigen
//   THREE.Raycaster durch den Klickpunkt. Ein Klick zählt nur, wenn sich der Zeiger kaum bewegt
//   hat (sonst war es Drehen). Der Listener wird beim Abräumen selbst entfernt.
export function defineScene({ camera, state = {}, build, ui, hud }) {
  return function createScene() {
    const group = new THREE.Group();
    const sceneState = structuredClone(state);
    let look = null;
    let stage = null;
    let content = null;
    let frames = [];
    let cleanups = [];

    function clear() {
      for (const fn of cleanups) fn();
      cleanups = [];
      frames = [];
      if (!content) return;
      dispose(content);
      content = null;
    }

    function onPointer(fn) {
      const canvas = stage.renderer.domElement;
      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      let start = null;
      const down = (e) => { start = [e.clientX, e.clientY]; };
      const up = (e) => {
        if (!start) return;
        const moved = Math.hypot(e.clientX - start[0], e.clientY - start[1]);
        start = null;
        if (moved > 5) return;
        const rect = canvas.getBoundingClientRect();
        ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
        raycaster.setFromCamera(ndc, stage.camera);
        fn(raycaster, e);
      };
      canvas.addEventListener('pointerdown', down);
      canvas.addEventListener('pointerup', up);
      cleanups.push(() => {
        canvas.removeEventListener('pointerdown', down);
        canvas.removeEventListener('pointerup', up);
      });
    }

    function rebuild() {
      if (!look || !stage) return;
      clear();
      content = new THREE.Group();
      group.add(content);
      build({
        look,
        colors: look.colors,
        group: content,
        state: sceneState,
        stage,
        onFrame: (fn) => frames.push(fn),
        onDispose: (fn) => cleanups.push(fn),
        onPointer,
      });
    }

    return {
      group,
      camera,
      ui: ui?.({ state: sceneState, rebuild }),
      hud: hud?.({ state: sceneState }),
      setLook(next) {
        look = next;
        rebuild();
      },
      update(t, dt, s) {
        if (!stage) {
          stage = s;
          rebuild();
        }
        frame(t, s);
        for (const fn of frames) fn(t, dt, s);
      },
      dispose: clear,
    };
  };
}
