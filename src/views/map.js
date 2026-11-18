import { h } from '../ui.js';
import { button } from '../kit/index.js';
import { zoomScene } from '../content/chapters/01-groessenordnungen/scenes/lib/zoom.js';

// Start bei rund 5 mm Bildbreite: Der Tropfen (2 mm) füllt das Bild und ist als Tropfen zu erkennen.
const createScene = zoomScene({ mode: 'map', start: -2.3 });

// Skalenkarte (Startseite): die Zoom-Szene im Vollbild, oben links ein kurzer Einstieg.
// Gibt eine Aufräumfunktion zurück, die die Szene aushängt.
export default function map(root, stage) {
  const intro = h(`
    <main class="map-intro">
      <h1>Woraus alles besteht</h1>
      <p class="lead">Ein Zoom vom Wassertropfen bis zum Quark, über siebzehn Zehnerpotenzen. Jede Station erscheint in ihrer wahren Grösse, gemessen an der Bildbreite.</p>
      <div class="map-actions"></div>
      <a class="map-path" href="#/pfad">Lieber der Reihe nach: zum geführten Pfad →</a>
    </main>`);

  const scene = createScene();
  const play = button({
    label: 'Zoom starten',
    toggle: true,
    onClick: (on) => {
      if (on) scene.hud.play(() => play.set(false));
      else scene.hud.stop();
    },
  });
  intro.querySelector('.map-actions').append(play);
  root.replaceChildren(intro);

  stage.setScene(scene);
  document.body.append(scene.hud);

  return () => {
    scene.hud.remove();
    stage.setScene(null);
  };
}
