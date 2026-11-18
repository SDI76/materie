# Paket 02: Look-Baukasten

## Ziel

Sechs 3D-Bausteine, die jeweils alle drei Looks beherrschen, dazu ein Helfer für Szenen und eine
Laborseite, auf der man jeden Baustein in jedem Look ansehen kann. Danach können Kapitel-Pakete
Szenen zusammensetzen, ohne eigene Shader zu schreiben.

Dieses Paket entscheidet über die Bildqualität der ganzen Seite. Nimm dir Zeit für die
Abstimmung am Bildschirm.

## Lesen

`docs/DESIGN.md` vollständig, `docs/ARCHITEKTUR.md` (Szenen-Vertrag, Look-Tabelle, Leistung).
Als Vorbild für Shader, additive Überblendung und Bloom: `src/scenes/orbital/`.

## Dateien

Neu: `src/kit/` (eine Datei pro Baustein, `scene.js`, `index.js`), `src/views/lab.js`.
Ändern: `src/stage.js` (Etiketten-Ebene), `src/style.css` (Etiketten, Labor), bei Bedarf
`src/looks.js` und `docs/DESIGN.md` (Farbwerte).

## Szenen-Helfer

```js
import { defineScene, body, line } from '../../../../kit/index.js';

export default defineScene({
  camera: { position: [0, 0.6, 3.2], autoRotate: true },   // optional
  state: { selected: 'h2o' },                               // optional, bleibt über Look-Wechsel erhalten
  build({ look, colors, group, state, onFrame }) {
    const kern = body({ look, color: colors.nucleus, radius: 0.1 });
    group.add(kern);
    onFrame((t, dt, stage) => { kern.rotation.y = t * 0.2; });
  },
  ui({ state, rebuild }) { /* gibt ein Element zurück, wird einmal erzeugt */ },
  hud({ state }) { /* gibt ein Element zurück, wird einmal erzeugt */ },
});
```

`defineScene` erfüllt den Szenen-Vertrag: Es legt die Gruppe an, ruft `build` beim ersten
`setLook` und bei jedem Wechsel auf, räumt vorher alles ab (Geometrien, Materialien, Texturen,
Bildfunktionen) und gibt in `dispose` alles frei. `rebuild()` baut mit dem aktuellen Zustand neu.

## Bausteine

Jeder Baustein ist eine Funktion, die ein `THREE.Object3D` zurückgibt. Erste Angabe ist immer
`look` (Eintrag aus `LOOKS`), Farben werden übergeben. Wie jeder Baustein pro Look aussieht,
steht in der Tabelle in `DESIGN.md`.

| Funktion | Angaben | Zusatz am Objekt |
|---|---|---|
| `body({ look, color, radius })` | Radius in Szeneneinheiten | |
| `point({ look, color, size })` | Grösse des Hofs | |
| `cloud({ look, color, positions, colors?, reveal? })` | `positions`: Float32Array mit x, y, z. `colors`: optional pro Punkt. `reveal`: Punkte erscheinen nach und nach | `update(t, dt)` |
| `line({ look, color, points, closed? })` | `points`: Liste von `THREE.Vector3` | `setProgress(0…1)`: zeichnet nur den Anfang, für Spuren |
| `surface({ look, color, size, resolution, height })` | `height(x, z, t)` liefert die Höhe | `update(t)` |
| `label({ look, text, kind? })` | `kind`: `name` oder `value` | `setText(text)` |

Dazu ein Helfer `sampleDensity({ density, extent, count, maxDensity })`, der Punkte nach einer
Dichtefunktion zieht (Verwerfungsmethode wie in `src/scenes/orbital/stardust.js`) und das Array
für `cloud` liefert. Bei grossen Mengen arbeitet er in Portionen über mehrere Bilder.

Hinweise zur Umsetzung:

- `body` in Hologramm: Fresnel-Rand im Fragment-Shader, Scanlinien über die Höhe, additive
  Überblendung, keine Tiefenschreibung. In Sternenstaub: 400 bis 2000 Punkte, je nach Radius.
- `point` ist immer bildschirmgerichtet (Sprite oder Punkt) und hat keine erkennbare Oberfläche.
- `line` in Nebula: Rohrgeometrie mit weichem Rand oder mehrere überlagerte Linien, damit der
  Bloom einen Schlauch daraus macht. Die Linienbreite von WebGL ist immer 1 Pixel, darauf kann
  man sich nicht verlassen.
- `surface` rechnet die Höhen auf der CPU (bei `resolution` 96 sind das 9216 Werte pro Bild).
- `label` nutzt `CSS2DRenderer` aus den Three.js-Addons. Die Bühne bekommt dafür eine zweite
  Ebene über dem Canvas, die keine Mausereignisse abfängt.
- Kein Baustein blockiert das Bild länger als 8 ms.

## Auflösung

`EffectComposer` übernimmt das Pixelverhältnis nur beim Erstellen. In `stage.js` entsteht er vor
dem ersten `setPixelRatio` und rendert darum immer mit Faktor 1, das Bild wird danach auf die
Leinwand hochskaliert. Die Orbital-Szene ist darauf abgestimmt (siehe Kommentar in `stage.js`).

Für dünne Linien und feine Punkte der Bausteine kann das zu grob sein. Entscheide am Bildschirm:

- Reicht die Schärfe, bleibt alles, wie es ist.
- Reicht sie nicht, folgt der Composer dem Pixelverhältnis des Renderers. Dann musst du die
  Orbital-Szene in allen drei Looks nachstimmen (Bloom, Punktgrösse, Alpha), bis sie wieder
  aussieht wie vorher, und im Bericht Bildschirmfotos von vorher und nachher zeigen.

Die Kernfarbe, das Bodenraster und der ferne Staub der Orbital-Szene stehen noch fest im Code.
Stelle sie auf `colors.nucleus`, `colors.accent` und `colors.neutral` um, wenn das Bild dabei
gleich bleibt.

## Labor (`#/labor`)

Eine Szene mit Knopfgruppe: `body`, `point`, `cloud`, `line`, `surface`, `label`, «Alle». Jede
Auswahl zeigt den Baustein in sinnvoller Anordnung:

- `body`: drei Kugeln verschiedener Grösse in den Farben `pos`, `neg`, `nucleus`.
- `point`: je ein Punkt in `quark`, `lepton`, `boson`, `higgs` und in `red`, `green`, `blue`,
  beschriftet.
- `cloud`: eine Kugelwolke mit Gauss-Verteilung, 30 000 Punkte, mit `reveal`.
- `line`: eine Spirale, die sich über `setProgress` aufbaut, und ein geschlossener Kreis.
- `surface`: eine Fläche mit laufendem Wellenpaket.
- `label`: Etiketten an drei Punkten im Raum, beide Arten.
- «Alle»: ein kleines Atom-Schaubild aus allen Bausteinen.

Unter der Knopfgruppe steht eine Farbtafel: alle Farbschlüssel des aktiven Looks als Feld mit
Namen.

## Abnahme

- [ ] `npm run build` läuft fehlerfrei.
- [ ] Jeder Baustein erscheint im Labor in allen drei Looks und entspricht der Beschreibung in
      `DESIGN.md`.
- [ ] Die drei Looks unterscheiden sich bei jedem Baustein in der Machart, nicht nur in der Farbe.
- [ ] `quark`, `lepton`, `boson` und `higgs` sind in jedem Look auf einen Blick unterscheidbar.
      Falls nicht: Werte in `looks.js`, `style.css` und `DESIGN.md` anpassen und im Bericht nennen.
- [ ] Helle Stellen brennen nicht aus. Der Qualitätsmassstab aus `DESIGN.md` ist erfüllt.
- [ ] «Alle» läuft mit mindestens 50 Bildern pro Sekunde.
- [ ] Look-Wechsel im Labor zwanzigmal hintereinander: `renderer.info.memory` wächst nicht.
- [ ] Die Orbital-Szene im Kapitel «Atommodelle» sieht in allen drei Looks aus wie vorher.
- [ ] Etiketten stehen an der richtigen Stelle, auch nach Drehen, Zoomen und Ändern der
      Fenstergrösse.
- [ ] Im Bericht: Bildschirmfotos oder eine klare Aussage, welche Punkte nicht am Bildschirm
      geprüft werden konnten.
