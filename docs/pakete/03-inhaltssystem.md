# Paket 03: Inhaltssystem und Daten

## Ziel

Abschnitte werden aus Markdown mit Formeln, Blöcken und Glossar-Verweisen dargestellt. Die
zentralen Daten (Teilchen, Zeitstrahl, Konstanten) liegen als Dateien vor. `npm run check` prüft
alle Inhalte.

## Lesen

`docs/ARCHITEKTUR.md` (Abschnitte «Inhalte» und «Inhaltsprüfung»), `docs/INHALT.md`,
`docs/FAKTEN.md`, `docs/DESIGN.md` (Abschnitt «Oberfläche»).

## Abhängigkeiten

`marked`, `katex`, `marked-katex-extension`. Sonst keine.

## Dateien

Neu: `src/content/render.js`, `src/content/particles.json`, `src/content/timeline.json`,
`src/physics/constants.js`, `scripts/check-content.js`.
Ändern: `src/content/index.js`, `src/views/chapter.js`, `src/style.css`, `package.json`
(Skript `check`).

## Markdown (`render.js`)

`renderSection(markdown)` gibt `{ title, html }` zurück.

1. Die erste Zeile `# …` wird zum Titel und aus dem Text entfernt.
2. Blöcke `::: physik`, `::: modell`, `::: experiment` bis zur Zeile `:::` werden zu
   `<div class="block-physik">` und entsprechend. Ihr Inhalt ist wieder Markdown. `modell` und
   `experiment` bekommen eine Kopfzeile «Modell-Hinweis» und «Experiment».
3. `$…$` und `$$…$$` rendert KaTeX (über `marked-katex-extension`, Fehler in Formeln brechen den
   Build nicht ab, sondern zeigen die Formel rot).
4. `[[Begriff]]` und `[[Begriff|Text]]` werden zu
   `<a class="term" href="#/glossar/<slug>" data-term="<slug>">`. `[[teilchen:higgs]]` wird zu
   einem Link auf `#/teilchen/higgs` mit dem Namen des Teilchens als Text.
5. Alles andere ist gewöhnliches Markdown (Absätze, Hervorhebung, Listen, Tabellen).

Das KaTeX-Stylesheet wird einmal in `main.js` eingebunden.

## Glossar-Verweise im Text

Fährt man über einen Begriff oder setzt den Fokus darauf, erscheint eine kleine Karte mit `term`
und `short`. Ein Klick führt ins Glossar. Die Karte ist ein einziges Element, das verschoben
wird, kein Element pro Begriff.

## Darstellung der Blöcke

Nach `DESIGN.md`, Abschnitt «Oberfläche», in allen drei Looks. Formeln nehmen die Textfarbe des
Looks an. Abgesetzte Formeln dürfen im schmalen Panel waagrecht scrollen, statt es zu sprengen.

## Daten

- `particles.json`: alle 17 Teilchen aus der Tabelle «Elementarteilchen» in `FAKTEN.md`, dazu die
  sechs zusammengesetzten Teilchen. Felder pro Eintrag:

  ```json
  {
    "id": "up", "name": "Up-Quark", "symbol": "u",
    "class": "quark", "generation": 1,
    "mass": { "ev": 2.2e6, "text": "2,2 MeV/c²" },
    "charge": { "value": 0.6667, "text": "+2/3" },
    "spin": "1/2",
    "forces": ["stark", "elektromagnetisch", "schwach", "gravitation"],
    "discovered": { "year": 1968, "place": "SLAC, Stanford", "people": "" },
    "note": "ein Satz, was dieses Teilchen besonders macht"
  }
  ```

  `class` ist `quark`, `lepton`, `boson`, `higgs` oder `hadron`. Hadronen haben zusätzlich
  `"quarks": ["up", "up", "down"]`. Antiquarks heissen `anti-up`, `anti-down` und so weiter. Das
  neutrale Pion ist eine Mischung und hat darum `"quarks": ["up", "anti-up"]` und
  `"mixedWith": ["down", "anti-down"]`. Bei Neutrinos ist `mass.ev` die Obergrenze und
  `mass.text` «kleiner als 1 eV/c²». Kraftteilchen haben zusätzlich `"mediates"` mit der Kraft,
  die sie übertragen. `forces` nennt bei allen Teilchen die Kräfte, die das Teilchen selbst spürt.

- `timeline.json`: alle Zeilen der Tabelle «Zeitstrahl» in `FAKTEN.md`:
  `{ "year": 1897, "title": "…", "people": "…", "topic": "teilchen", "chapter": "atommodelle", "section": "thomson" }`.

- `constants.js`: die Tabelle «Naturkonstanten» als benannte Exporte in SI-Einheiten, plus
  `A0_PM`, `HC_EV_NM`, `RYDBERG_EV`.

Alle Werte wörtlich aus `FAKTEN.md` übernehmen. Die Sätze in `note` schreibst du selbst, kurz und
ohne neue Zahlen.

## Inhaltsprüfung

`scripts/check-content.js` nach `ARCHITEKTUR.md`. Ausgabe: eine Zeile pro Fund mit Datei und
Grund, am Ende die Zahl der Fehler und Warnungen.

## Abnahme

- [ ] `npm run build` und `npm run check` laufen fehlerfrei.
- [ ] Der Abschnitt «Das Wasserstoffatom» zeigt im Niveau «Physik» gesetzte Formeln statt
      HTML-Hochstellungen. Passe `orbitale.md` dafür an.
- [ ] Ein Testabschnitt mit allen drei Blockarten, einer abgesetzten Formel, einer Tabelle, einem
      Glossar-Verweis und einem Teilchen-Verweis sieht in allen drei Looks sauber aus. Den
      Testabschnitt danach wieder entfernen.
- [ ] Die Begriffskarte erscheint bei Maus und bei Tastaturfokus und verschwindet wieder.
- [ ] `npm run check` meldet einen Fehler, wenn man probeweise einen unbekannten `[[Begriff]]`,
      ein `ß` oder einen Abschnitt ohne Markdown-Datei einbaut.
- [ ] `particles.json` hat 23 Einträge, `timeline.json` so viele wie die Tabelle Zeilen hat.
      Stichprobe von zehn Werten gegen `FAKTEN.md` stimmt.
