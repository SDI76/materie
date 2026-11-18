# Paket 12: Kapitel 9, Quantenfelder und Higgs

Es gilt `KAPITEL-VORLAGE.md`. Ordner: `src/content/chapters/09-quantenfelder/`.

Für dieses Thema gibt es im Netz kaum gute interaktive Darstellungen. Hier kann die Seite etwas
zeigen, das es so noch nicht gibt. Die Szenen bauen alle auf dem Baustein `surface` auf.

## Lernziel

Verstehen, dass Teilchen Anregungen von Feldern sind, die den ganzen Raum füllen, was das
Higgs-Feld tut und woher die Masse gewöhnlicher Materie tatsächlich kommt.

## Abschnitte

| id | Titel | Kernaussage | Physik-Zusatz | Modell-Hinweis |
|---|---|---|---|---|
| `felder` | Vom Teilchen zum Feld | Nach heutigem Verständnis ist der Raum von Feldern erfüllt, eines für jede Teilchensorte. Ein Teilchen ist eine Stelle, an der ein Feld angeregt ist: ein Wellenpaket, das durch das Feld läuft. Die Anregung gibt es nur in ganzen Portionen. | Feld als Grösse mit einem Wert an jedem Ort. Die Portionen heissen Quanten. | Die Fläche ist ein Bild. Echte Felder füllen den dreidimensionalen Raum, und ihr Wert ist keine Höhe. |
| `gleiche-teilchen` | Warum alle Elektronen gleich sind | Jedes Elektron im Universum hat exakt dieselbe Masse und Ladung. Das ist keine Fügung: Alle sind Anregungen desselben Felds. | Ununterscheidbarkeit als Grundlage des Pauli-Prinzips. | |
| `vakuum` | Das Vakuum ist nicht leer | Auch ohne ein einziges Teilchen sind die Felder da. In ihrem Grundzustand sind sie nicht völlig ruhig. Das lässt sich messen: Zwei Metallplatten im Vakuum werden schwach zusammengedrückt (Casimir-Effekt). | Nullpunktsschwankungen als Folge der Unschärferelation. Casimir 1948, gemessen 1997. Lamb-Verschiebung 1947. | «Teilchen, die ständig aus dem Nichts auftauchen und verschwinden» ist ein Bild für Terme einer Rechnung. Messbar sind nur die Auswirkungen. |
| `kopplung` | Felder sprechen miteinander | Eine Kraft entsteht, wenn zwei Felder gekoppelt sind. Eine Anregung im Elektron-Feld zieht eine Störung im Photon-Feld mit sich. Kommt eine zweite Anregung in diese Störung, wird sie abgelenkt. | Die Kopplungsstärke legt fest, wie stark die Kraft ist. Für die elektromagnetische Kraft ist das $\alpha = 1/137$. | |
| `higgs` | Das Higgs-Feld | Ein Feld ist anders als alle anderen: Es hat überall einen Wert, der nicht null ist. Teilchen, die an dieses Feld koppeln, sind träge, sie haben Masse. Je stärker die Kopplung, desto grösser die Masse. Das Photon koppelt nicht und ist masselos. | Wert des Felds: 246 GeV. Vorgeschlagen 1964, das zugehörige Teilchen 2012 gefunden. | Das Feld bremst nicht. Ein Teilchen in gleichförmiger Bewegung wird nicht langsamer. Masse zeigt sich nur als Widerstand gegen Beschleunigung. |
| `masse` | Woher Masse wirklich kommt | Die drei Quarks im Proton tragen nur rund ein Prozent seiner Masse. Der Rest ist die Energie des Gluonfelds und der Bewegung der Quarks. Fast die ganze Masse der Dinge um uns ist also gebundene Energie. | $E = mc^2$ rückwärts gelesen: $m = E/c^2$. Quarkmassen zusammen 9 MeV, Proton 938 MeV. | Die Angabe «ohne Higgs-Feld» ist ein Gedankenexperiment. |
| `entdeckung` | Wie man ein Feld nachweist | Ein Feld weist man nach, indem man es anregt. Am LHC stossen Protonen so heftig zusammen, dass gelegentlich ein Higgs-Boson entsteht. Es zerfällt sofort, zum Beispiel in zwei Photonen. 2012 fanden ATLAS und CMS einen Überschuss solcher Paare bei 125 GeV. | Lebensdauer rund 1,6 × 10⁻²² s. Zerfallsanteile aus `FAKTEN.md`. Verweis auf Kapitel 10, Abschnitte `detektoren` und `signifikanz`. | |

## Szenen

### `felder` (bedienbar)

Eine ruhige Fläche (`surface`). Ein Klick auf die Fläche oder der Knopf «Teilchen erzeugen» setzt
ein Wellenpaket, das mit fester Geschwindigkeit weiterläuft und seine Form behält. Mehrere Pakete
laufen durcheinander hindurch. Messwerte: Zahl der Anregungen. Knopf «Leeren».

Die Anzeige zählt nur ganze Zahlen. Halbe Teilchen lassen sich nicht erzeugen, das ist die
Aussage.

### `gleiche-teilchen`

Mehrere durchscheinende Flächen übereinander, beschriftet (`label`): Elektron-Feld, Photon-Feld,
Up-Quark-Feld, Higgs-Feld. Jede in der Farbe ihrer Teilchenklasse. Ein Klick auf eine Fläche hebt
sie hervor und setzt zwei Anregungen hinein, die exakt gleich aussehen.

### `vakuum`

Eine Fläche ohne Anregung, die leicht zittert. Regler «Vergrösserung» macht das Zittern sichtbar.
Umschalter «Platten»: Zwei Wände schränken zwischen sich die langen Wellen ein. Aussen ist mehr
Bewegung als innen, zwei Pfeile zeigen den Druck nach innen.

### `kopplung` (bedienbar)

Zwei Flächen übereinander: oben das Elektron-Feld, unten das Photon-Feld. Zwei Anregungen im
oberen Feld laufen aufeinander zu. Jede trägt im unteren Feld eine Mulde mit sich. Wo sich die
Mulden überlagern, werden die Anregungen abgelenkt. Regler «Kopplung» von null (sie laufen
ungestört aneinander vorbei) bis stark.

### `higgs` (bedienbar)

Das Higgs-Feld als Fläche, die über einer Bezugsebene schwebt, um den Wert ungleich null zu
zeigen. Auswahl «Teilchen»: Photon, Elektron, Myon, Top-Quark. Das gewählte Teilchen (`point`)
ruht auf der Fläche und trägt einen Hof, dessen Grösse die Kopplung zeigt.

- Knopf «Anstossen» gibt jedem Teilchen denselben Stoss. Das Elektron kommt schnell in Fahrt, das
  Top-Quark kaum.
- Einmal in Bewegung, wird keines langsamer.
- Das Photon bewegt sich immer mit Lichtgeschwindigkeit und hat keinen Hof.
- Messwerte: Masse des Teilchens aus `particles.json`, Kopplung im Verhältnis zum Elektron.

### `masse`

Ein Proton (vereinfacht aus dem Baukasten: drei `point`, Flussröhren, Hülle), daneben ein Balken
mit 938 MeV, aufgeteilt in «Massen der Quarks» (9 MeV) und «Energie der starken Kraft» (der
Rest). Umschalter «Higgs-Feld aus (Gedankenexperiment)»: Der kleine Anteil verschwindet, der
Balken bleibt fast gleich lang. Ein Satz dazu: Ohne Higgs-Feld wären Protonen kaum leichter, aber
Elektronen masselos, und es gäbe keine Atome.

### `entdeckung`

Ein Higgs-Boson (`point` in `higgs`) entsteht in der Mitte und zerfällt nach kurzer Zeit in zwei
Lichtpakete, die auseinanderfliegen. Knopf «Noch eines». Die Zerfallsart wird nach den Anteilen
aus `FAKTEN.md` gewürfelt und benannt.

## Glossar

Quantenfeld, Anregung, Quant, Vakuum, Nullpunktsschwankung, virtuelles Teilchen, Casimir-Effekt,
Kopplung, Higgs-Feld, Higgs-Boson, Trägheit, Ruheenergie.

## Zusätzliche Abnahme

- [ ] Wellenpakete in `felder` behalten Form und Geschwindigkeit und durchdringen sich.
- [ ] In `kopplung` gibt es bei Kopplung null keine Ablenkung.
- [ ] In `higgs` wird kein bewegtes Teilchen von selbst langsamer.
- [ ] Der Balken in `masse` zeigt 9 von 938 MeV als Quarkmassen.
- [ ] Die Zerfälle in `entdeckung` treten über viele Versuche in den Anteilen aus `FAKTEN.md` auf.
- [ ] Alle vier Fehlvorstellungen zu Higgs und Vakuum aus `INHALT.md` sind im Text ausgeräumt.
- [ ] Alle Flächen-Szenen erfüllen den Qualitätsmassstab in allen drei Looks. Bildschirmfotos im
      Bericht.
