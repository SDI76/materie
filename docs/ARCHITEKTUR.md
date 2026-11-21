# Architektur

Dieses Dokument legt die Verträge fest, an die sich alle Pakete halten. Wer einen Vertrag ändern
muss, ändert ihn hier und nennt die Änderung im Abschlussbericht.

## Grundsätze

- Eine Seite, ein WebGL-Renderer, ein Canvas. Ansichten und Szenen werden ein- und ausgehängt.
- Inhalte sind Daten: Texte in Markdown, Metadaten in JSON. Code liest sie über
  `import.meta.glob`, es gibt keine von Hand gepflegte Kapitel-Liste.
- Jedes Kapitel lebt in einem eigenen Ordner. So können mehrere Kapitel gleichzeitig entstehen,
  ohne dass zwei Pakete dieselbe Datei anfassen.
- Kein Framework, kein Zustands-Container. Der globale Zustand besteht aus zwei Werten: Look und
  Niveau.

## Verzeichnisse (Zielzustand)

```
index.html
scripts/check-content.js      Inhaltsprüfung für `npm run check`
src/
  main.js                     Start, Router, globaler Zustand (Look, Niveau)
  stage.js                    Renderer, Kamera, Steuerung, Bloom, Bildschleife
  looks.js                    Look-Tabelle: Farben, Hintergrund, Standard-Bloom
  ui.js                       kleine DOM-Helfer
  style.css                   Tokens pro Look, Layout, Komponenten
  views/
    map.js                    Skalenkarte (Startseite)
    path.js                   geführter Pfad
    chapter.js                Kapitelseite
    timeline.js               Zeitstrahl
    glossary.js               Glossar und Teilchen-Steckbriefe
    lab.js                    Labor: zeigt alle Baukasten-Teile (Entwicklungsseite)
  content/
    index.js                  sammelt Kapitel, Texte, Szenen und Glossar ein
    render.js                 Markdown nach HTML (Blöcke, Formeln, Begriffe)
    particles.json            Teilchendaten
    timeline.json             Zeitstrahl-Einträge
    chapters/
      04-atommodelle/
        chapter.json
        dalton.md             ein Abschnitt pro Datei
        glossary.json
        scenes/dalton.js      Szene zum Abschnitt, gleicher Name
  kit/                        Look-Baukasten (Paket 02) und gemeinsame Helfer der Kapitel
  scenes/orbital/             Orbital-Szene aus der Look-Studie
  physics/
    constants.js
    orbitals.js
```

## Globaler Zustand

| Wert | Mögliche Werte | Wo er steht |
|---|---|---|
| Look | `nebula`, `stardust`, `hologram` | `document.documentElement.dataset.look`, `localStorage.look` |
| Niveau | `anschaulich`, `physik` | `document.documentElement.dataset.niveau`, `localStorage.niveau` |

`main.js` besitzt `setLook(id)` und `setNiveau(id)`. Der Look-Wechsel ruft `stage.setLook(id)`
auf, die Bühne reicht ihn an die aktive Szene weiter. Das Niveau wirkt nur über CSS: Elemente mit
der Klasse `block-physik` sind bei `data-niveau="anschaulich"` ausgeblendet. Ein Niveau-Wechsel
baut nichts neu auf.

## Routen

Hash-Routen, damit die Seite ohne Server-Konfiguration überall läuft.

| Route | Ansicht |
|---|---|
| `#/` | Skalenkarte. Bis Paket 05 fertig ist, zeigt sie den Pfad. |
| `#/pfad` | geführter Pfad: alle Kapitel in Reihenfolge |
| `#/kapitel/<kapitel>` | Kapitelseite, erster Abschnitt |
| `#/kapitel/<kapitel>/<abschnitt>` | Kapitelseite, bestimmter Abschnitt |
| `#/zeitstrahl` | Zeitstrahl |
| `#/glossar` und `#/glossar/<begriff>` | Glossar, optional mit geöffnetem Begriff |
| `#/teilchen/<id>` | Steckbrief eines Teilchens |
| `#/labor` | Baukasten-Labor |

Eine unbekannte Route zeigt den Pfad. Kapitelseite (mit KaTeX), Zeitstrahl, Glossar und Labor
lädt `main.js` erst beim ersten Aufruf nach (`import()`); Karte und Pfad sind sofort da. Jede Route
setzt den Seitentitel.

## Bühne (`stage.js`)

```js
const stage = createStage(canvas);
stage.setLook(id);        // setzt Hintergrund, reicht den Look an die Szene weiter
stage.setScene(scene);    // hängt die alte Szene aus (dispose) und die neue ein; null leert die Bühne
stage.renderer; stage.camera; stage.controls;
stage.composer;           // die Bausteine lesen daraus die Grösse des Bildpuffers
stage.tick(ms);           // nur im Entwicklungsserver: ein Bild von Hand rendern
```

Über dem Canvas liegt eine zweite Ebene (`.label-layer`, `CSS2DRenderer`) für Etiketten im Raum.
Sie fängt keine Mausereignisse ab.

Die Bühne besitzt Renderer, Kamera, `OrbitControls`, `EffectComposer` mit Bloom und die
Bildschleife. Sie setzt Bloom und Pixelverhältnis aus `scene.settings`, sonst Standardwerte aus
der Look-Tabelle. Auf breiten Fenstern verschiebt sie das Bild nach rechts, damit das Textpanel
die Szene nicht verdeckt (`camera.setViewOffset`, wie in der Studie).

## Szenen-Vertrag

Eine Szenendatei exportiert als Standard eine Funktion ohne Argumente:

```js
export default function createScene() {
  return {
    group,                 // THREE.Group, wird in die Bühne gehängt
    setLook(look) {},      // look = Eintrag aus LOOKS. Aufruf vor dem ersten Bild und bei jedem Wechsel
    update(t, dt, stage) {}, // pro Bild, Zeiten in Sekunden
    dispose() {},          // alle Geometrien, Materialien, Texturen und Listener freigeben

    // optional:
    settings: { bloom: { strength, radius, threshold }, pixelRatio },
    camera: { position: [x, y, z], autoRotate: true },
    ui: element,           // Bedienelemente der Szene, erscheinen im Textpanel
    hud: element,          // Messwerte, erscheinen unten rechts
  };
}
```

`settings` darf ein Getter sein und vom Look abhängen. Die einfachste Art, `setLook` zu erfüllen,
ist alles neu zu bauen. Der Baukasten liefert dafür `defineScene` (siehe Paket 02).

**Flache Szenen** für 2D-Experimente und Diagramme geben statt `group` ein DOM-Element zurück:

```js
return { flat: true, element, setLook(look) {}, update(t, dt) {}, dispose() {} };
```

Das Element füllt den Bühnenbereich neben dem Textpanel. Farben liest es aus dem übergebenen
`look`, nicht aus festen Werten.

## Baukasten (`src/kit/`)

So ist er gebaut (Stand Paket 18). Wie jeder Baustein pro Look aussieht, steht in `DESIGN.md`. Ein
Beispiel für jeden Teil steht in `src/views/lab.js` (`#/labor`).

```js
import {
  defineScene, dispose,                        // Szenen-Helfer
  body, point, cloud, sampleDensity, line, circle, surface, label,   // Bausteine
  slider, buttons, button, hud,                // Bedienelemente
} from '…/kit/index.js';

export default defineScene({
  camera: { position: [0, 0.6, 3.2], autoRotate: true },
  state: { selected: 'h2o' },            // wird kopiert, bleibt über Look-Wechsel erhalten
  build({ look, colors, group, state, stage, onFrame, onDispose, onPointer }) { … },
  ui({ state, rebuild }) { … },          // gibt ein Element zurück, wird einmal erzeugt
  hud({ state }) { … },                  // gibt ein Element zurück, wird einmal erzeugt (nach ui)
});
```

### Szenen-Helfer

- `build` läuft bei jedem Look-Wechsel und bei `rebuild()`. Vorher räumt `defineScene` alles ab,
  auch die DOM-Elemente der Etiketten. Der erste Aufbau läuft mit dem ersten Bild, weil `build` die
  Bühne braucht; danach baut ein Look-Wechsel sofort neu.
- `stage`: die Bühne (`stage.camera`, `stage.renderer.domElement` ist der Canvas).
- `onFrame(fn)`: `fn(t, dt, stage)` in jedem Bild, Zeiten in Sekunden.
- `onDispose(fn)`: `fn()` läuft beim Abräumen, also vor jedem Neubau und beim Aushängen der Szene.
  Für eigene Listener oder Zeitgeber.
- `onPointer(fn)`: meldet Klicks in die Szene. `fn(raycaster, event)` bekommt einen fertigen
  `THREE.Raycaster` durch den Klickpunkt, etwa `raycaster.ray.intersectPlane(…)` oder
  `raycaster.intersectObjects(…)`. Ein Klick zählt nur, wenn sich der Zeiger um höchstens 5 px
  bewegt hat (sonst war es Drehen). Der Listener wird beim Abräumen selbst entfernt.
- `dispose(object)`: gibt ein Objekt frei, das die Szene selbst wieder entfernt (Spuren,
  Lichtpakete): Geometrien, Materialien, Texturen, Etiketten-Elemente, und hängt es aus. Was beim
  Neubau ohnehin abgeräumt wird, braucht kein `dispose`.
- Werte, die `ui` und `build` teilen müssen (etwa eine Funktion, die `build` anlegt und ein Knopf
  aufruft), legt `build` in `state` ab: `state.launch = launch`.

### Bausteine

Jeder Baustein nimmt `look` und gibt ein `THREE.Object3D` zurück. Alle nehmen `gain` und haben am
Objekt `setGain(wert)`.

| Baustein | Aufruf | Hinweise |
|---|---|---|
| `body` | `body({ look, color, radius, gain? })` | |
| `point` | `point({ look, color, size, gain? })` | immer zur Kamera gerichtet |
| `cloud` | `cloud({ look, color, positions, colors?, reveal?, gain?, layers? })` | `update(t, dt)` in jedem Bild über `onFrame` aufrufen. `reveal` ist `true` (6 s) oder eine Zahl in Sekunden und ohne Angabe nur in Sternenstaub an. In Nebula und Hologramm richtet sich die Helligkeit pro Punkt nach der dichtesten Stelle der Wolke (im Hologramm auch nach ihrer Grösse im Bild); `gain` stimmt danach nur noch fein ab. `layers: false` (Standard `true`) lässt im Hologramm die helleren Schichten weg, nur Volumen und Abtastebene bleiben: für Wolken, die in Blickrichtung dünn sind (Scheibe von vorn, gestauchte Kugel), wo jede Schicht zu einer Punktreihe zusammenfiele. Nebula und Sternenstaub beachten die Angabe nicht. |
| `sampleDensity` | `sampleDensity({ density, extent, count, maxDensity })` | gibt das Array für `cloud` zurück und füllt es über mehrere Bilder. `filled` nennt die Zahl der fertigen Punkte. |
| `line` | `line({ look, color, points, closed?, smooth?, width?, gain? })` | `smooth: true` (Standard) legt eine weiche Kurve durch alle Punkte, `false` verbindet sie gerade mit scharfen Ecken. `width` ist ein Faktor auf die Breite (Standard 1); nur Nebula und Sternenstaub haben eine Breite, die Hologramm-Linie bleibt ein Pixel. `setProgress(0…1)` zeichnet nur den Anfang. |
| `circle` | `circle(radius, plane?, segments?)` | Punkte für einen Kreis um den Ursprung, für `line({ closed: true })`. `plane` ist `'xz'` (waagrecht, Standard) oder `'xy'` (zur Kamera), `segments` Standard 96. |
| `surface` | `surface({ look, color, size, resolution, height, gain? })` | `update(t)` in jedem Bild über `onFrame` aufrufen. `height(x, z, t)` liefert die Höhe. |
| `label` | `label({ text, kind?, gain? })` | `kind` ist `name` oder `value`. `setText(text)` ändert den Text. |

**`gain`** ist die Helligkeit, Standard 1. Alle Bausteine leuchten additiv, dunkler ist darum
dasselbe wie durchsichtiger: 0 macht unsichtbar, 0,3 dämpft eine Nebensache. Der Wert
multipliziert die fertige Farbe; Werte über 1 hellen auf (Kapitel 04 nutzt 1,125 für eine volle
Schale). `setGain(wert)` ändert ihn jederzeit, etwa in jedem Bild, um eine Spur verblassen zu
lassen, und gibt das Objekt zurück. Beim `label` wirkt `gain` als Deckkraft.

**Farben für Atomsorten:** `colors.elements` hat je eine Farbe für `H`, `C`, `N`, `O`, `Na`, `Cl`
und `other` (alle übrigen). Werte in `DESIGN.md`, CSS-Variablen `--element-h` usw.

### Bedienelemente (`controls.js`)

Die Bedienelemente einer Szene stehen in einem Behälter `<div class="scene-ui kit-ui">`, den `ui`
zurückgibt. Mehrere Knöpfe nebeneinander kommen in `<div class="kit-row">`. Das Aussehen pro Look
steht in `style.css` (Block «Baukasten: Bedienelemente»). Das Textpanel ist rund 310 px breit;
höchstens fünf Bedienelemente, zusammen höchstens rund 220 px hoch.

| Teil | Aufruf | Hinweise |
|---|---|---|
| `slider` | `slider({ label, min, max, step, value, unit?, format?, onInput })` | Regler mit Beschriftung, Wert und Einheit. Ohne `format` zeigt er den Wert mit `de()` und so vielen Nachkommastellen wie `step`; `format(wert)` liefert sonst den Text vor der Einheit. `onInput(wert)` bei jeder Bewegung. Am Element: `set(wert)` ohne `onInput`; `hidden` blendet ihn aus. |
| `buttons` | `buttons({ label, entries, value, onPick, showLabel? })` | Knopfgruppe mit Beschriftung darüber. `entries: [[schlüssel, text], …]`, `value` ist anfangs gedrückt. Ein Klick drückt den Knopf und ruft `onPick(schlüssel)` auf. `showLabel: false` blendet die Beschriftung aus (sie bleibt Name der Gruppe für Screenreader). Am Element: `set(schlüssel)` ohne `onPick`. |
| `button` | `button({ label, onClick, toggle? })` | Einzelner Knopf. Mit `toggle: true` ein Schalter mit `aria-pressed`: Ein Klick schaltet um und ruft `onClick(an)` auf. Am Element: `set(an)` ohne `onClick`. |
| `hud` | `hud(rows, note?)` | Messwert-Anzeige unten rechts, das Element gibt die Szene als `hud` ab. `rows: [[bezeichnung, wert], …]`; ein dritter Eintrag `'physik'` zeigt die Zeile nur im Niveau «Physik». `note` ist ein Hinweis über die ganze Breite. Am Element: `set(bezeichnung, wert)` ändert einen Wert, `fill(rows, note)` ersetzt alle Zeilen. Was die Szene selbst anhängt (Diagramm mit Klasse `wide`), bleibt am Ende stehen. |

Werte im Text formatiert die Szene mit `de(zahl, stellen)` aus `src/ui.js`; Einheiten hängt
`slider` mit festem Leerzeichen an.

### Gemeinsame Helfer der Kapitel

Hilfscode, den mindestens drei Kapitel brauchen, steht seit Paket 17 im Baukasten. Er wird direkt
aus seiner Datei geholt, nicht über `index.js` (etwa `import { place } from '…/kit/fit.js'`).
Was nur ein oder zwei Kapitel brauchen, bleibt in deren `scenes/lib/`.

| Datei | Aufruf | Hinweise |
|---|---|---|
| `parts.js` | `v3(x, y, z)`, `at(object, x, y, z)`, `boxEdges(hx, hy, hz)`, `withBloom(create, byLook)` | `boxEdges` liefert die Kanten eines Quaders für `line({ smooth: false })`. `withBloom` gibt einer Szene eigene Bloom-Werte für einzelne Looks. |
| `fit.js` | `fit(object, stage, size, distance, lift?)`, `place(…)` mit denselben Angaben | in jedem Bild aufrufen. Hält das Hauptobjekt im freien Bereich rechts vom Textpanel, unter 900 px zwischen Kopfzeile und Textpanel. `place` rückt es unter 900 px zusätzlich links neben die Messwert-Anzeige (Klasse `k4-hud`). |
| `plot.js` | `createPlot(ariaLabel)`, `path`, `area`, `corners`, `text` | flache SVG-Diagramme mit Strichart pro Look (Klassen `k5-*`, weil sie aus Kapitel 5 stammen). `text` setzt bei Symbolen und Zahlen mit Einheit die Klasse `keep-case`. |
| `chart.js` | `chart(width, height, ariaLabel)` | kleines SVG-Diagramm in der Messwert-Anzeige (Klasse `wide k6-chart`). |
| `flux.js` | `fluxTube({ look, color, width?, gain?, field?, fieldGain?, spread? })` | gerade Flussröhre mit Gluon-Schleier; `set(a, b)` und `update(t, dt)` in jedem Bild. |

Etiketten mit Teilchensymbolen brauchen keinen eigenen Helfer mehr: `label` und die
Bedienelemente behalten über `keepCase()` aus `src/ui.js` die Schreibung von Symbolen und Zahlen
mit Einheit, auch wo der Look Grossbuchstaben setzt.

## Look-Tabelle (`looks.js`)

```js
export const LOOKS = {
  hologram: {
    id: 'hologram',
    label: 'Hologramm',
    background: '#020d10',
    bloom: { strength: 0.7, radius: 0.5, threshold: 0.1 },
    pixelRatio: 1.5,
    colors: {
      accent, pos, neg, neutral, nucleus, quark, lepton, boson, higgs, red, green, blue,
      elements: { H, C, N, O, Na, Cl, other },   // Atomsorten
    },
  },
  nebula: { … },
  stardust: { … },
};
```

Die Farbwerte stehen in `DESIGN.md`. Dieselben Werte stehen als CSS-Variablen in `style.css`
(`--accent`, `--pos`, …), damit Oberfläche und Szene übereinstimmen.

## Inhalte

### Kapitel

`chapter.json`:

```json
{
  "id": "atommodelle",
  "number": 4,
  "title": "Atommodelle",
  "teaser": "Von der unteilbaren Kugel zur Wahrscheinlichkeitswolke.",
  "scale": 1e-10,
  "sections": ["dalton", "thomson", "rutherford", "bohr", "orbitale", "schalen"]
}
```

- `id` ist der URL-Teil: Kleinbuchstaben, ohne Umlaute, ohne Leerzeichen.
- `scale` ist die typische Länge in Metern. Die Skalenkarte nutzt sie für die Verknüpfung.
- Jeder Eintrag in `sections` braucht eine Datei `<abschnitt>.md` im Kapitelordner. Liegt in
  `scenes/` eine Datei `<abschnitt>.js`, ist sie die Szene des Abschnitts. Fehlt sie, bleibt die
  Bühne leer.

### Abschnitt (Markdown)

```md
# Rutherford: der Kern

Anschaulicher Text. Er ist immer sichtbar und kommt ohne Formeln aus.
Ein Fachbegriff wie [[Atomkern]] verweist ins Glossar.

::: physik
Zusatz für das Niveau «Physik», mit Formeln: $E_n = -13{,}6\,\mathrm{eV}/n^2$.
:::

::: modell
Was an diesem Bild vereinfacht ist.
:::

::: experiment
So bedienst du das Experiment und darauf solltest du achten.
:::
```

- Die erste Zeile `# …` ist der Titel des Abschnitts.
- `$…$` ist eine Formel im Text, `$$…$$` eine abgesetzte Formel (KaTeX).
- `[[Begriff]]` oder `[[Begriff|sichtbarer Text]]` verlinkt ins Glossar.
- `[[teilchen:higgs]]` verlinkt auf einen Steckbrief.

### Glossar

`glossary.json` im Kapitelordner: eine Liste von `{ "term": "Orbital", "short": "ein Satz" }`,
optional mit `"long"` für einen Absatz. `content/index.js` führt alle Listen zusammen. Kommt ein
Begriff doppelt vor, gilt der aus dem Kapitel mit der kleineren Nummer, und `npm run check` warnt.

### Zentrale Daten

`particles.json` und `timeline.json` entstehen in Paket 03 aus `docs/FAKTEN.md`. Kapitel-Pakete
lesen sie, ändern sie aber nicht.

### Sammelstelle (`content/index.js`)

```js
export const chapters;            // sortiert nach number, je mit sections: [{ id, title, markdown, loadScene }]
export const glossary;            // Map slug -> { term, short, long, chapter }
export const particles;           // Liste aus particles.json
export const timeline;            // Liste aus timeline.json, sortiert nach Jahr
export function slug(term);       // 'Atomkern' -> 'atomkern', Umlaute zu ae/oe/ue
```

## Inhaltsprüfung (`npm run check`)

`scripts/check-content.js` läuft in Node ohne Vite und prüft im Dateisystem:

- Jedes Kapitel hat ein gültiges `chapter.json`, eindeutige `id` und `number`.
- Zu jedem Abschnitt gibt es eine Markdown-Datei, die mit `# ` beginnt.
- Jeder `[[Begriff]]` steht im Glossar, jedes `[[teilchen:id]]` in `particles.json`.
- Jeder Verweis in `timeline.json` zeigt auf ein vorhandenes Kapitel. Fehlt der Abschnitt, ist das
  eine Warnung, kein Fehler.
- Kein `ß` in Inhaltsdateien.

Fehler beenden das Skript mit Code 1.

## Leistung

- Ziel: 60 Bilder pro Sekunde auf einem Laptop mit integrierter Grafik, nie unter 30.
- Raymarching höchstens 150 Schritte pro Pixel und nur für die Fläche, die es braucht.
- Höchstens 200 000 Punkte pro Szene.
- Teure Vorberechnungen in Portionen über mehrere Bilder verteilen (Beispiel: `measure` in
  `stardust.js`), nie das Bild länger als etwa 8 ms blockieren.
- Beim Aushängen alles freigeben. Nach zehnmal Hin- und Herwechseln darf der Speicher nicht
  wachsen.
- Zum Messen ist die Bühne im Entwicklungsserver als `window.__stage` erreichbar, zum Beispiel
  `__stage.renderer.info.memory`. Die Zahl der Geometrien hängt vom Look ab, verglichen wird
  darum immer im selben Look.

## Bedienbarkeit

- Alle Schalter sind echte `<button>`-Elemente mit `aria-pressed`, alle Verweise echte Links.
- Bei `prefers-reduced-motion: reduce` dreht sich nichts von selbst, und der Schmuck der Bausteine
  (Abtaststreifen, laufende Striche, `uTime`) steht still. Die Abfrage steht als `reducedMotion` in
  `src/ui.js`; eine Szene, die sich selbst wiegt, fragt `reducedMotion.matches`.
- Wo CSS Grossbuchstaben setzt (Hologramm, Beschriftungen der Bedienelemente und Messwerte),
  behalten Symbole ihre Schreibung: `keepCase(element, text)` aus `src/ui.js` gibt Texten mit
  griechischen Buchstaben, Hoch- und Tiefzahlen, `=` oder `/` und Elementsymbolen wie `Na` die
  Klasse `keep-case`. `label`, `slider`, `buttons`, `button` und `hud` tun das selbst.
- Jedes Bedienelement zeigt bei Tastaturfokus einen Rahmen (`:focus-visible` in `style.css`).
- Fehlt WebGL 2, zeigt `main.js` einen Hinweis statt der Seite.
- Unter 900 Pixeln Breite rückt das Textpanel nach unten, die Szene nach oben (wie in der Studie).
