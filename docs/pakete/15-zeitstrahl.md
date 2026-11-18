# Paket 15: Zeitstrahl

## Ziel

Der dritte Zugang zur Seite: die Entdeckungsgeschichte als bedienbarer Zeitstrahl. Jeder Eintrag
führt in den Abschnitt, der das Ereignis erklärt.

## Lesen

`CLAUDE.md`, `docs/ARCHITEKTUR.md`, `docs/DESIGN.md` (Abschnitt «Oberfläche»), `docs/INHALT.md`
(Ton, Rechtschreibung), `docs/FAKTEN.md` (Tabelle «Zeitstrahl»).

## Dateien

Neu: `src/views/timeline.js`. Ändern: `src/content/timeline.json` (Feld `text` ergänzen),
`src/main.js` (Route), `src/style.css`.

## Aufbau

Eine DOM-Ansicht ohne 3D-Szene. Die Bühne bleibt leer.

- **Zeitachse** von 1800 bis 2020, massstäblich, 14 Pixel pro Jahr, waagrecht scrollbar (Mausrad,
  Ziehen, Pfeiltasten). Jahrzehnte sind beschriftet.
- **Vorgeschichte:** Der Eintrag zu Demokrit steht links vor der Achse in einem eigenen Feld mit
  dem Hinweis «2200 Jahre früher».
- **Fünf Bahnen** übereinander, eine pro Thema: Atom, Quanten, Kern, Teilchen, Messen. Jede Bahn
  hat ihre Farbe aus dem aktiven Look (`pos`, `neg`, `boson`, `quark`, `lepton`, in dieser
  Reihenfolge) und ist am linken Rand beschriftet.
- **Einträge** sind Marken auf ihrer Bahn mit Jahr und Titel. Einträge desselben Jahrs in
  derselben Bahn stehen versetzt untereinander.
- **Karte:** Ein Klick auf einen Eintrag öffnet eine Karte mit Jahr, Titel, Personen, zwei Sätzen
  Text und dem Verweis «Zum Abschnitt». Gibt es den Abschnitt noch nicht, führt der Verweis zum
  Kapitel. Gibt es auch das Kapitel nicht, entfällt er.
- **Filter:** Knopfgruppe über der Achse, mit der sich Bahnen ein- und ausblenden lassen.
- **Dichte-Übersicht:** Über der Achse ein schmaler Streifen, der die ganze Zeitspanne auf
  Fensterbreite zeigt, mit einem Punkt pro Eintrag und einem Rahmen für den sichtbaren
  Ausschnitt. Ein Klick springt dorthin. Man sieht daran sofort, wie sich die Entdeckungen
  zwischen 1895 und 1935 drängen.
- **Start:** Die Ansicht öffnet bei 1890.

## Texte

Ergänze in `timeline.json` jeden Eintrag um `"text"`: zwei Sätze. Der erste sagt, was gefunden
oder vorgeschlagen wurde. Der zweite sagt, was sich dadurch geändert hat. Nur Angaben aus
`FAKTEN.md` und aus den fertigen Kapiteltexten. Keine neuen Zahlen.

## Abnahme

- [ ] `npm run build` und `npm run check` laufen fehlerfrei.
- [ ] Alle Einträge aus `timeline.json` erscheinen, jeder in der richtigen Bahn und beim
      richtigen Jahr.
- [ ] Jeder Verweis führt zu einem vorhandenen Abschnitt oder Kapitel. Kein toter Link.
- [ ] Filter, Dichte-Übersicht und Karte funktionieren mit Maus und Tastatur.
- [ ] Die Ansicht funktioniert in allen drei Looks und bei 800 Pixeln Breite.
- [ ] Jeder Eintrag hat einen Text aus zwei Sätzen ohne `ß`.
