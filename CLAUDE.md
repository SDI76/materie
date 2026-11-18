# Materie: interaktive Lernseite

Eine Lernseite auf Deutsch, die erklärt und zeigt, woraus Materie besteht: von Stoffen über Atome
und Kerne bis zu Elementarteilchen und Quantenfeldern. Dazu gehört, wie man auf die Modelle
gekommen ist und wie man das alles misst.

## Zuerst lesen

1. `docs/PLAN.md`: Überblick, getroffene Entscheidungen, Arbeitspakete und ihr Stand.
2. Das Arbeitspaket, das du umsetzt: `docs/pakete/NN-*.md`.
3. Was das Paket verlangt: `docs/ARCHITEKTUR.md` (Code-Verträge), `docs/DESIGN.md` (Looks und
   Darstellung), `docs/INHALT.md` (Schreibregeln), `docs/FAKTEN.md` (geprüfte Zahlen und Daten).

## Befehle

- `npm run dev`: Entwicklungsserver auf Port 5173.
- `npm run build`: Produktionsbuild. Muss am Ende jedes Pakets fehlerfrei durchlaufen.
- `npm run check`: Inhaltsprüfung (gibt es ab Paket 03).

## Regeln

- Setze genau ein Arbeitspaket um. Fasse keine Dateien an, die das Paket nicht nennt. Fällt dir
  ausserhalb etwas auf, schreib es in deinen Abschlussbericht.
- Keine neuen Abhängigkeiten ausser denen, die das Paket nennt.
- Jede Szene muss in allen drei Looks funktionieren (Nebula, Sternenstaub, Hologramm). Farben
  kommen aus der Look-Tabelle, nie fest im Szenencode.
- Zahlen und Jahreszahlen nur aus `docs/FAKTEN.md` oder aus dem Paket selbst. Fehlt ein Wert,
  erfinde keinen: lass ihn weg oder markiere ihn im Bericht als ungeprüft.
- Die Darstellung zeigt, was die Physik sagt. Wo ein Bild vereinfacht, steht ein Modell-Hinweis
  (siehe `docs/DESIGN.md`, Abschnitt «Ehrliche Bilder»).
- Sprache: Inhalte und Kommentare auf Deutsch in Schweizer Schreibweise (ss, nie ß). Bezeichner im
  Code auf Englisch.
- Einfach halten: keine Abstraktion für einen einzigen Anwendungsfall, keine Optionen, die niemand
  verlangt hat.

## Abschluss eines Pakets

1. `npm run build` (und ab Paket 03 `npm run check`) laufen fehlerfrei.
2. Die Abnahmepunkte des Pakets sind einzeln geprüft, wenn möglich im Browser in allen drei Looks.
3. Status in der Tabelle von `docs/PLAN.md` nachführen.
4. Kurzer Bericht: was gebaut ist, was geprüft ist, was nicht geprüft werden konnte, was offen ist.
