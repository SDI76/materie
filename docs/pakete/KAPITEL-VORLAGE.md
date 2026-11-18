# Vorlage für Kapitel-Pakete

Gilt für die Pakete 04 bis 14. Das einzelne Paket nennt Lernziel, Abschnitte, Szenen und
Besonderheiten. Alles andere steht hier.

## Lesen

`CLAUDE.md`, `docs/INHALT.md` und `docs/FAKTEN.md` vollständig. `docs/DESIGN.md` vollständig.
`docs/ARCHITEKTUR.md`: Szenen-Vertrag und Inhalte. Als Muster: das fertige Kapitel
`src/content/chapters/04-atommodelle/` (ausser du baust es gerade) und das Labor `src/views/lab.js`.

## Dateien

Du arbeitest nur im Ordner deines Kapitels:

```
src/content/chapters/NN-name/
  chapter.json          Abschnittsliste eintragen
  <abschnitt>.md        ein Abschnitt pro Datei
  glossary.json
  scenes/<abschnitt>.js eine Szene pro Abschnitt
  scenes/lib/*.js       Hilfscode, den mehrere Szenen des Kapitels teilen
```

Dateien ausserhalb fasst du nur an, wenn dein Paket sie ausdrücklich nennt. Brauchst du einen
Baustein, den der Baukasten nicht hat, bau ihn in `scenes/lib/` und melde ihn im Bericht.

## Vorgehen

1. Abschnitte in `chapter.json` eintragen, in der Reihenfolge des Pakets.
2. Pro Abschnitt den Text schreiben, nach `INHALT.md`. Die Tabelle im Paket gibt Kernaussage,
   Physik-Zusatz und Modell-Hinweis vor. Du formulierst aus, du erfindest keine weiteren Fakten.
3. Pro Abschnitt die Szene bauen, mit `defineScene` und den Bausteinen aus `src/kit/`.
   Diagramme und 2D-Experimente als flache Szene.
4. `glossary.json` füllen: die im Paket genannten Begriffe, dazu jeder weitere Fachbegriff, den
   dein Text einführt. Steht ein Begriff schon im Glossar eines anderen Kapitels, legst du ihn
   nicht nochmals an, sondern verweist mit `[[Begriff]]` darauf und nennst ihn im Bericht.
5. `npm run check` und `npm run build`.
6. Jeden Abschnitt im Browser in allen drei Looks und beiden Niveaus ansehen.

## Prüfen im Browser

- Der Entwicklungsserver läuft auf http://localhost:5173. Starte keinen zweiten.
- Ist die Browser-Ansicht verborgen, hält der Browser die Bildschleife fast an, und Bildschirmfotos
  zeigen einen alten Stand. Rendere dann von Hand:
  `let t = performance.now(); for (let i = 0; i < 300; i++) { t += 16; __stage.tick(t); }`.
  Mach danach zwei Fotos und nimm das zweite.
- Echte Bilder pro Sekunde lassen sich so nicht messen. Miss stattdessen die Zeit für 60 Aufrufe
  von `__stage.tick` mit anschliessendem `gl.finish()` und nenne sie im Bericht.
- `__stage.renderer.info.memory` zählt nur, was schon gerendert wurde. Vor dem Ablesen einige
  Bilder rendern und immer im selben Look vergleichen.
- Look und Niveau stehen in `localStorage`. Setze beide vor jeder Prüfung ausdrücklich.
- Ausbrennen lässt sich messen: Lies das fertige Bild aus und zähle den Anteil reinweisser Pixel
  (alle Kanäle über 245). Flächen, nicht einzelne Funken, sind ein Mangel. Besonders gefährdet
  sind grosse `body`-Kugeln in Nebula und die hellen Kerne in Sternenstaub.
- Prüfe auch bei 800 × 600: Nichts Wichtiges darf hinter Textpanel oder Kopfzeile liegen.

## Regeln für Szenen

- Jeder Abschnitt hat eine Szene. Passt keine neue, zeigt er die des vorherigen Abschnitts weiter
  (Datei mit `export { default } from './vorheriger.js';`).
- Farben nur aus `look.colors`. Bedeutungen nach der Tabelle in `DESIGN.md`.
- Eine bedienbare Szene hat höchstens fünf Bedienelemente. Eine Knopfgruppe zählt als eines.
  Jeder Regler zeigt Wert und Einheit. Regler, Knopfgruppen und Messwerte kommen aus
  `src/kit/controls.js`, nicht aus eigenem Code.
- Die Bedienelemente stehen im Textpanel unter dem Text und bleiben sichtbar, während der Text
  scrollt. Halte sie darum niedrig: höchstens rund 220 Pixel.
- Die Szene bleibt unter der Kopfzeile und rechts vom Textpanel. Die Messwert-Anzeige unten rechts
  verdeckt bei kleinen Fenstern einen Teil der Bühne. Lege nichts Wichtiges in diese Ecke.
- Das Hauptobjekt ist in der Ausgangsansicht ganz zu sehen und liegt in der Mitte des freien
  Bereichs. Füllt es das ganze Bild, erkennt man seine Form nicht mehr. Was nicht mehr zum
  aktuellen Schritt gehört, ist ausgeblendet und läuft nicht als Linie oder Schleier durchs Bild.
- Prüfe die Helligkeit in jedem Look einzeln, in der Ausgangsansicht und in der hellsten
  Einstellung. Nebula brennt am schnellsten aus und wird bei kleinen Objekten am schnellsten
  unsichtbar.
- Atomsorten bekommen ihre Farbe aus `look.colors.elements`.
- Messwerte, die sich aus der Szene ergeben, stehen in der Messwert-Anzeige (`hud`).
- Simulationen rechnen mit den Werten aus `FAKTEN.md`. Wo die Darstellung nicht massstäblich ist,
  steht das in der Messwert-Anzeige oder im Modell-Hinweis.
- Zufall in Simulationen ist echter Zufall (`Math.random`), kein fester Ablauf, ausser das Paket
  verlangt es.

## Abnahme (für jedes Kapitel)

- [ ] `npm run check` und `npm run build` laufen fehlerfrei.
- [ ] Jeder Abschnitt hat Text, Szene und stimmt mit der Tabelle im Paket überein.
- [ ] Jede Zahl im Text steht in `FAKTEN.md` oder im Paket selbst (beide gelten als geprüft).
      Ausnahmen sind im Bericht aufgeführt.
- [ ] Die Fehlvorstellungen aus `INHALT.md`, die das Kapitel berühren, sind ausgeräumt.
- [ ] Jede Szene funktioniert in allen drei Looks und erfüllt den Qualitätsmassstab aus `DESIGN.md`.
- [ ] Der Grundtext ist ohne Physik-Blöcke vollständig und richtig.
- [ ] Durch alle Abschnitte vor und zurück klicken, dabei zweimal den Look wechseln: keine Fehler
      in der Konsole, `renderer.info.memory` wächst nicht.
- [ ] Bei 800 Pixeln Fensterbreite bedienbar.
- [ ] Status in `docs/PLAN.md` nachgeführt.

## Bericht

- Was gebaut ist, Abschnitt für Abschnitt in einem Satz.
- Was du am Bildschirm geprüft hast und was nicht.
- Zahlen oder Aussagen, die nicht aus `FAKTEN.md` stammen.
- Hilfscode in `scenes/lib/`, der sich für den Baukasten eignen würde.
- Stellen, an denen du vom Paket abgewichen bist, mit Grund.
