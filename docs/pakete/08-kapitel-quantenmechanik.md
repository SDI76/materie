# Paket 08: Kapitel 5, Quantenmechanik

Es gilt `KAPITEL-VORLAGE.md`. Ordner: `src/content/chapters/05-quantenmechanik/`.

## Lernziel

Die vier Grundgedanken verstehen, ohne die Atome und Teilchen nicht zu erklären sind: Energie
kommt in Portionen, Teilchen verhalten sich wie Wellen, die Welle gibt nur Wahrscheinlichkeiten
an, und nicht alle Grössen sind gleichzeitig scharf.

## Abschnitte

| id | Titel | Kernaussage | Physik-Zusatz | Modell-Hinweis |
|---|---|---|---|---|
| `quanten` | Licht in Portionen | Planck nimmt 1900 an, dass Energie nur in Paketen abgegeben wird. Einstein erklärt 1905 damit den Photoeffekt: Licht schlägt Elektronen nur dann aus einem Metall, wenn jedes einzelne Lichtpaket genug Energie hat. Mehr Helligkeit hilft nicht, nur eine höhere Frequenz. | $E = hf$. Austrittsarbeit von Natrium rund 2,3 eV, das entspricht einer Grenzwellenlänge von 540 nm. | |
| `materiewellen` | Teilchen als Wellen | De Broglie schlägt 1924 vor, dass auch Materie eine Wellenlänge hat. 1927 zeigen Davisson und Germer, dass Elektronen an einem Kristall gebeugt werden wie Licht. Bei Alltagsdingen ist die Wellenlänge unmessbar klein. | $\lambda = h/p$. Elektron mit 100 eV: 0,123 nm, so gross wie ein Atom. Fussball mit 20 m/s: rund 10⁻³⁴ m. | Die gezeichnete Welle ist nicht das Teilchen, sondern beschreibt, wo es zu finden wäre. |
| `doppelspalt` | Der Doppelspalt | Einzelne Elektronen, nacheinander durch zwei Spalte geschickt, treffen als Punkte auf. Viele Punkte ergeben ein Streifenmuster wie bei Wellen. Misst man, durch welchen Spalt jedes Elektron geht, verschwinden die Streifen. | Streifenabstand $\Delta x = \lambda L / d$. Erster Versuch mit Elektronen: Jönsson 1961. | Die Spalte und Abstände sind nicht massstäblich gezeichnet. |
| `wellenfunktion` | Welle und Zufall | Die Welle sagt nicht, wo das Teilchen ist, sondern wie wahrscheinlich man es wo findet. Die einzelne Messung ist zufällig, die Verteilung vieler Messungen ist genau vorhersagbar. | $\lvert\psi\rvert^2$ als Wahrscheinlichkeitsdichte (Born 1926). Teilchen im Kasten: nur bestimmte Wellen passen hinein, daher nur bestimmte Energien, $E_n \propto n^2$. | Ein Kasten mit unendlich hohen Wänden ist eine Rechenhilfe. |
| `unschaerfe` | Unschärfe | Ein Teilchen mit scharfem Ort hat einen unbestimmten Impuls und umgekehrt. Das liegt nicht an ungenauen Messgeräten, sondern an der Wellennatur: Eine kurze Welle hat keine eindeutige Wellenlänge. | $\Delta x \cdot \Delta p \ge \hbar/2$ (Heisenberg 1927). Folge: Ein Elektron, das man auf Kerngrösse einsperrt, hätte zu viel Bewegungsenergie, um dort zu bleiben. | |
| `tunneleffekt` | Durch die Wand | Eine Welle endet nicht schlagartig an einer Barriere, sie klingt darin ab. Ist die Barriere dünn, kommt ein Teil dahinter an: Das Teilchen wird mit einer gewissen Wahrscheinlichkeit jenseits gefunden. Darauf beruhen der Alphazerfall, die Fusion in der Sonne und das Rastertunnelmikroskop. | Durchlasswahrscheinlichkeit rund $e^{-2\kappa d}$ mit $\kappa = \sqrt{2m(V-E)}/\hbar$. | Das Teilchen «gräbt» sich nicht durch. Es gibt keinen Weg durch die Barriere, nur eine Wahrscheinlichkeit dahinter. |
| `spin` | Spin und Pauli-Prinzip | Stern und Gerlach schicken 1922 Silberatome durch ein Magnetfeld. Statt eines verschmierten Flecks entstehen zwei getrennte. Teilchen haben eine eingebaute Drehgrösse mit nur zwei Einstellungen. Teilchen mit halbzahligem Spin können nicht denselben Zustand besetzen. Das gibt den Atomen ihre Schalen und der Materie ihre Festigkeit. | Fermionen (Spin 1/2) und Bosonen (ganzzahlig). Pauli 1925. | Nichts dreht sich wirklich. Spin ist eine Eigenschaft wie Ladung, die sich wie ein Drehimpuls verhält. |

## Szenen

### `quanten`

Licht fällt auf eine Metallplatte. Regler «Farbe» (Wellenlänge 250 bis 700 nm) und «Helligkeit».
Unter der Grenzwellenlänge lösen sich Elektronen (`point`), darüber nie, egal wie hell.
Umschalter «Metall»: Natrium (2,3 eV) oder Zink (4,3 eV). Messwerte: Energie eines Lichtpakets
in eV, Austrittsarbeit, Energie der Elektronen.

### `materiewellen`

Ein Wellenzug (`line`) läuft durchs Bild. Auswahl «Teilchen» (Elektron, Proton, Fussball) und
Regler «Geschwindigkeit». Die Wellenlänge wird angezeigt und mit einem Atom daneben verglichen.
Für den Fussball zeigt die Anzeige die Zahl und den Satz «zu klein, um sie zu zeichnen».

### `doppelspalt` (Experiment)

Quelle links, Wand mit zwei Spalten, Schirm rechts.

- Umschalter «Was fliegt?»: «Kugeln» (zwei Streifen), «Wellen» (durchgehendes Wellenbild als
  `surface`, Streifen auf dem Schirm), «Elektronen» (einzelne Treffer als Punkte, die sich zum
  Streifenmuster aufbauen).
- Umschalter «Detektor am Spalt»: Im Elektronen-Modus verschwindet das Streifenmuster, es
  bleiben zwei breite Streifen.
- Regler: Spaltabstand (0,5 bis 3 µm), Wellenlänge (2 bis 10 pm). Schirmabstand fest 1 m.
- Trefferverteilung: $\cos^2(\pi d x/\lambda L)$ mal Einzelspalt-Hüllkurve. Treffer per
  Verwerfungsmethode ziehen.
- Messwerte: Zahl der Elektronen, Streifenabstand in µm.
- Knöpfe: «Eines», «Dauerfeuer», «Zurücksetzen».

### `wellenfunktion`

Teilchen im Kasten, flach. Oben die Welle, unten ihr Quadrat. Regler für die Nummer des Zustands
(1 bis 6). Knopf «Messen» setzt einen Punkt an eine Stelle, gezogen nach der Verteilung. Nach
vielen Messungen zeichnen die Punkte die untere Kurve nach.

### `unschaerfe`

Flach, zwei Diagramme nebeneinander: Verteilung des Orts und Verteilung des Impulses eines
Wellenpakets. Ein einziger Regler für die Breite im Ort. Wird das eine schmal, wird das andere
breit. Darüber das Wellenpaket selbst. Die Anzeige zeigt das Produkt der beiden Breiten in
Einheiten von $\hbar$.

### `tunneleffekt`

Ein Wellenpaket läuft auf eine Barriere zu, ein Teil wird zurückgeworfen, ein Teil kommt durch.

- Zeitabhängige Schrödinger-Gleichung in einer Dimension, Gitter mit 1024 Punkten, Verfahren nach
  Visscher (Real- und Imaginärteil um einen halben Zeitschritt versetzt).
- Regler: Höhe und Breite der Barriere, Energie des Pakets. Knopf «Neu starten».
- Messwerte: Anteil hinter der Barriere aus der Simulation und der Wert der Formel zum Vergleich.

### `spin`

Atomstrahl durch einen Magneten auf einen Schirm. Umschalter «Erwartung» (verschmierter Fleck)
und «Messung» (zwei Flecken). Die Treffer bauen sich einzeln auf.

## Glossar

Quant, Photon, Photoeffekt, Materiewelle, Interferenz, Wellenfunktion, Wahrscheinlichkeitsdichte,
Messung, Unschärferelation, Impuls, Tunneleffekt, Spin, Fermion, Boson.

## Zusätzliche Abnahme

- [ ] Photoeffekt: Bei Natrium lösen sich Elektronen unter 540 nm und nie darüber, unabhängig
      von der Helligkeit.
- [ ] Doppelspalt: Der angezeigte Streifenabstand entspricht $\lambda L/d$ und dem Bild.
- [ ] Doppelspalt: Nach 20 Elektronen ist kein Muster zu erkennen, nach 2000 ein klares.
- [ ] Tunneleffekt: Die Simulation bleibt stabil und der simulierte Anteil liegt in der
      Grössenordnung der Formel.
- [ ] Unschärfe: Das Produkt der Breiten fällt nie unter 0,5.
