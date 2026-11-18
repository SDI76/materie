import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { LOOKS } from './looks.js';

// Die Bühne: ein Renderer, eine Kamera, Steuerung, Bloom und die Bildschleife für die ganze Seite.
// Szenen werden mit setScene ein- und ausgehängt (Vertrag in docs/ARCHITEKTUR.md).
export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const world = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 100);
  camera.position.set(1.9, 0.9, 3.1);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 1.4;
  controls.maxDistance = 7;
  controls.autoRotateSpeed = 0.5;
  controls.enabled = false;
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  // Der Composer entsteht vor dem ersten setPixelRatio und übernimmt es nie, wie in der Studie.
  // Die Bloom-Werte und Punktgrössen der Orbital-Szene sind auf genau dieses Verhalten abgestimmt.
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(world, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 1, 1, 0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // Etiketten-Ebene über dem Canvas für HTML-Etiketten im Raum (Baustein label). Sie fängt keine
  // Mausereignisse ab, Drehen und Zoomen gehen an den Canvas.
  const labels = new CSS2DRenderer();
  labels.domElement.className = 'label-layer';
  canvas.after(labels.domElement);

  // Flache Szenen hängen ihr Element hier ein.
  const flatHost = document.createElement('div');
  flatHost.className = 'flat-stage';
  canvas.after(flatHost);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let look = null;
  let scene = null;

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    labels.setSize(w, h);
    camera.aspect = w / h;
    // Auf breiten Fenstern rückt das Bild nach rechts, damit das Textpanel es nicht verdeckt.
    if (w > 900) camera.setViewOffset(w, h, -190, 0, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.2, w, h);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);

  // Bloom und Pixelverhältnis: von der Szene, sonst aus der Look-Tabelle.
  function applySettings() {
    const settings = scene?.settings;
    Object.assign(bloom, settings?.bloom ?? look.bloom);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, settings?.pixelRatio ?? look.pixelRatio));
    resize();
  }

  function setLook(id) {
    look = LOOKS[id];
    world.background = new THREE.Color(look.background);
    scene?.setLook(look);
    applySettings();
  }

  function setScene(next) {
    if (scene) {
      if (scene.flat) scene.element.remove();
      else world.remove(scene.group);
      scene.dispose();
    }
    scene = next;
    controls.enabled = Boolean(scene && !scene.flat);
    if (scene) {
      scene.setLook(look);
      if (scene.flat) flatHost.append(scene.element);
      else world.add(scene.group);
      const cam = scene.camera ?? {};
      camera.position.set(...(cam.position ?? [1.9, 0.9, 3.1]));
      controls.target.set(0, 0, 0);
      controls.autoRotate = Boolean(cam.autoRotate) && !reducedMotion.matches;
    }
    applySettings();
  }

  // composer: die Bausteine lesen daraus die Grösse des Bildpuffers für ihre Punktgrössen.
  const stage = { renderer, camera, controls, composer, setLook, setScene };

  let last = null;
  function tick(ms) {
    const t = ms / 1000;
    const dt = last === null ? 0 : Math.max(0, t - last);
    last = t;
    controls.update();
    scene?.update(t, dt, stage);
    composer.render();
    labels.render(world, camera);
  }
  renderer.setAnimationLoop(tick);
  // Nur zum Prüfen im Entwicklungsserver: Bilder von Hand weiterschalten, auch wenn der Browser
  // die Bildschleife in einem verborgenen Tab anhält.
  if (import.meta.env.DEV) stage.tick = tick;

  return stage;
}
