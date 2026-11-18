# Paket 16: Glossar und Teilchen-Steckbriefe

## Ziel

Ein Nachschlagebereich: alle Fachbegriffe der Seite an einem Ort und zu jedem Teilchen ein
Steckbrief.

## Lesen

`CLAUDE.md`, `docs/ARCHITEKTUR.md`, `docs/DESIGN.md`, `docs/INHALT.md` (Abschnitt
«Glossar-Einträge»), `docs/FAKTEN.md` (Elementarteilchen).

## Dateien

Neu: `src/views/glossary.js`, `src/scenes/particle.js`. Ändern: `src/main.js` (Routen),
`src/style.css`.

## Glossar (`#/glossar`)

- Zwei Reiter: «Begriffe» und «Teilchen».
- **Begriffe:** alphabetische Liste aus `glossary` (alle Kapitel zusammengeführt). Jeder Eintrag
  zeigt Begriff, Kurzerklärung, bei Bedarf den längeren Text und das Kapitel, aus dem er stammt,
  als Verweis.
- **Suche:** ein Eingabefeld filtert die Liste beim Tippen nach Begriff und Erklärung.
- **Buchstabenleiste** zum Springen.
- `#/glossar/<begriff>` öffnet die Liste, scrollt zum Begriff und hebt ihn hervor.
- **Teilchen:** die 17 Elementarteilchen im Raster des Standardmodells, darunter die
  zusammengesetzten Teilchen. Jede Kachel führt zum Steckbrief.

## Steckbrief (`#/teilchen/<id>`)

Links das Textpanel, rechts eine kleine 3D-Szene.

**Panel:**

- Name, Symbol, Klasse (mit Farbe der Klasse).
- Tabelle: Masse, Ladung, Spin, Generation (bei Materieteilchen), Kräfte, die es spürt
  (`forces`), bei Kraftteilchen zusätzlich die Kraft, die es überträgt (`mediates`).
- Vergleich der Masse als Satz: Vielfaches der Elektronmasse oder der Protonmasse, je nachdem,
  was näher liegt.
- Entdeckung: Jahr, Ort, Personen. Passt ein Eintrag aus `timeline.json` (gleiches Jahr und
  Teilchenname im Titel), wird er verlinkt.
- Der Satz aus `note`.
- Verweise auf die Kapitel, in denen das Teilchen vorkommt (Suche nach `[[teilchen:id]]` in den
  Kapiteltexten).
- Blättern zum vorherigen und nächsten Teilchen.

**Szene (`src/scenes/particle.js`):**

- Elementarteilchen: ein `point` in der Farbe seiner Klasse. Quarks zusätzlich mit langsam
  wechselnder Farbladung. Der Hof ist für alle gleich gross, weil keines eine messbare
  Ausdehnung hat. Das steht als Hinweis dabei.
- Zusammengesetzte Teilchen: ihre Quarks als `point`, verbunden durch Flussröhren (`line`),
  umgeben von einer schwachen Hülle (`cloud`).
- Geladene Teilchen zeigen einige Feldlinien, ungeladene keine.

## Abnahme

- [ ] `npm run build` und `npm run check` laufen fehlerfrei.
- [ ] Jeder `[[Begriff]]` in jedem Kapiteltext führt zu einem Eintrag, der beim Öffnen sichtbar
      und hervorgehoben ist.
- [ ] Die Suche findet Begriffe auch über Wörter aus der Erklärung und ohne Rücksicht auf
      Gross- und Kleinschreibung.
- [ ] Alle 23 Steckbriefe öffnen sich. Stichprobe von acht Steckbriefen gegen `FAKTEN.md` stimmt.
- [ ] Die Kräfte im Steckbrief stimmen: Neutrinos spüren keine elektromagnetische und keine
      starke Kraft, geladene Leptonen keine starke.
- [ ] Die Steckbrief-Szene funktioniert in allen drei Looks.
- [ ] Glossar und Steckbriefe sind bei 800 Pixeln Breite bedienbar.
