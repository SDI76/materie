# Paket 13: Kapitel 10, Messen und Entdecken

Es gilt `KAPITEL-VORLAGE.md`. Ordner: `src/content/chapters/10-messen/`.

Dieses Kapitel hat die meisten Experimente. Es nutzt `wavelengthToColor` aus
`src/physics/wavelength.js` (entsteht in Paket 04).

## Lernziel

Verstehen, wie man Dinge untersucht, die kleiner sind als jede Lichtwelle: über ihr Licht, über
Streuung, durch Abtasten und über die Spuren, die sie hinterlassen. Verstehen, wann eine
Beobachtung als Entdeckung gilt.

## Abschnitte

| id | Titel | Kernaussage | Physik-Zusatz | Modell-Hinweis |
|---|---|---|---|---|
| `aufloesung` | Die Grenze des Sehens | Mit einer Welle lässt sich nichts erkennen, das kleiner ist als ihre Wellenlänge. Sichtbares Licht hat 400 bis 700 nm, ein Atom 0,1 nm. Ein Lichtmikroskop zeigt Zellen, aber nie Atome. | Auflösungsgrenze rund 200 nm. Ausweg: kürzere Wellen, also Röntgenlicht oder schnelle Teilchen. | |
| `spektren` | Fingerabdrücke aus Licht | Jedes Element sendet Licht in ganz bestimmten Farben aus. Fraunhofer fand 1814 dunkle Linien im Sonnenlicht, Kirchhoff und Bunsen erkannten 1859, dass sie zu Elementen gehören. So weiss man, woraus Sterne bestehen. | Linien als Sprünge zwischen Energiestufen, $\lambda = hc/\Delta E$. Verweis auf Kapitel 4, Abschnitt `bohr`. | |
| `streuen` | Draufschiessen und zuschauen | Was man nicht sehen kann, beschiesst man und misst, wohin die Geschosse fliegen. Rutherford fand so 1911 den Kern, das SLAC 1968 die Quarks. Je höher die Energie, desto kürzer die Wellenlänge und desto feiner das Bild. | $\lambda = h/p$. Elektronen mit 100 eV: 0,12 nm (Atome). Mit 100 MeV: 12 fm (Kerne). Mit 20 GeV: 0,06 fm (Quarks). | |
| `rastertunnel` | Atome abtasten | Eine Nadelspitze fährt in weniger als einem Nanometer Abstand über eine Oberfläche. Zwischen Spitze und Oberfläche tunneln Elektronen. Der Strom hängt so empfindlich vom Abstand ab, dass sich einzelne Atome abzeichnen. Erfunden 1981 von Binnig und Rohrer bei IBM in Rüschlikon. | Strom proportional zu $e^{-2\kappa d}$. Ein Zehntel Nanometer mehr Abstand senkt den Strom auf rund ein Zehntel. | Das Bild zeigt die Verteilung der Elektronen an der Oberfläche, keine Kugeln. |
| `nebelkammer` | Spuren im Nebel | Ein geladenes Teilchen, das durch übersättigten Dampf fliegt, hinterlässt eine Spur aus Tröpfchen (Wilson 1911). Dicke, Länge und Krümmung im Magnetfeld verraten, was es war. So wurden Positron und Myon entdeckt. | Krümmungsradius im Magnetfeld $r = p/(qB)$: Die Richtung zeigt das Vorzeichen der Ladung, der Radius den Impuls. | |
| `beschleuniger` | Teilchen auf Touren bringen | Um kleine Strukturen aufzulösen und schwere Teilchen zu erzeugen, braucht man Energie. Im LHC kreisen Protonen in einem Ring von 27 km Umfang, gelenkt von Magneten und bei jedem Umlauf weiter beschleunigt, bis sie fast Lichtgeschwindigkeit haben. | 13,6 TeV Kollisionsenergie, Magnete mit 8,3 Tesla, 11'245 Umläufe pro Sekunde. Bei 6,8 TeV fehlen einem Proton nur 0,000001 Prozent zur Lichtgeschwindigkeit. | Der Ring ist nicht massstäblich und zeigt wenige statt Tausender Pakete. |
| `detektoren` | Zwiebelschalen um den Kollisionspunkt | Ein Detektor besteht aus Schichten. Jede Teilchensorte kommt verschieden weit und hinterlässt ein eigenes Muster. Neutrinos hinterlassen nichts, man erkennt sie nur daran, dass Energie fehlt. | Tabelle aus `FAKTEN.md`. 40 Millionen Strahlkreuzungen pro Sekunde. | Gezeigt ist ein Schnitt quer zum Strahl mit wenigen Teilchen. Echte Kollisionen erzeugen Hunderte. |
| `signifikanz` | Wann ist es eine Entdeckung? | Neue Teilchen zeigen sich als kleiner Überschuss über einem grossen Untergrund. Zufall kann einen solchen Überschuss vortäuschen. Als Entdeckung gilt er erst, wenn die Wahrscheinlichkeit dafür unter 1 zu 3,5 Millionen liegt. | Fünf Standardabweichungen. Signal wächst mit der Datenmenge, die Schwankung nur mit ihrer Wurzel. | Die Daten sind nachgestellt. |

## Szenen

### `aufloesung`

Flach. Ein Bild aus zwei benachbarten Punkten, betrachtet mit einer Welle einstellbarer Länge.
Regler von 700 nm bis 0,01 nm (logarithmisch). Auswahl des Gegenstands: Zelle, Virus, Molekül,
Atom. Das Bild ist scharf, wenn die Wellenlänge kleiner ist als der Gegenstand, sonst ein
einziger verwaschener Fleck. Die Anzeige nennt, welche Strahlung das ist (sichtbares Licht,
Ultraviolett, Röntgen).

### `spektren` (Experiment)

Spektrum-Streifen von 380 bis 750 nm.

- Auswahl «Element»: Wasserstoff, Helium, Natrium. Linien aus `FAKTEN.md`.
- Umschalter «leuchtendes Gas» (helle Linien auf Schwarz) und «durchleuchtetes Gas» (dunkle
  Linien im Regenbogen).
- Knopf «Unbekannte Probe»: zeigt die Linien eines zufälligen Elements oder einer Mischung aus
  zweien. Man tippt, welche Elemente drin sind, und sieht, ob es stimmt.

### `streuen` (bedienbar)

Ein Strahl trifft ein Ziel. Regler «Energie» in drei Bereichen, die Ansicht zoomt mit:

1. 100 eV: Das Ziel ist ein Atom, der Strahl wird an der Wolke gestreut.
2. 100 MeV: Der Strahl dringt ein und wird am Kern gestreut.
3. 20 GeV: Der Strahl dringt ins Proton ein und prallt an einzelnen Quarks ab.

Messwerte: Energie, Wellenlänge, was aufgelöst wird.

### `rastertunnel` (Experiment)

Eine Oberfläche aus Atomen, darüber eine Spitze. Knopf «Abtasten»: Die Spitze fährt Zeile für
Zeile, daneben baut sich das Bild als Höhenkarte (`surface`) auf.

- Auswahl «Probe»: regelmässiges Gitter, Gitter mit einer Fehlstelle, Gitter mit einem
  aufgesetzten Fremdatom.
- Regler «Abstand der Spitze»: Zu weit weg ergibt ein flaches Bild, zu nah lässt die Spitze
  anstossen (Warnung, Abbruch).
- Messwerte: Tunnelstrom im Verhältnis zum Höchstwert, Position.

### `nebelkammer` (Experiment)

Ein flacher Kasten mit Nebel, von schräg oben gesehen. In zufälligen Abständen erscheinen Spuren
(`line` mit `setProgress`, dazu `cloud` für die Tröpfchen) und verblassen nach einigen Sekunden.

- Drei Sorten nach `FAKTEN.md`: Alphateilchen, Elektron, Myon. Selten ein Positron.
- Umschalter «Magnetfeld»: Elektronen- und Positronspuren krümmen sich in entgegengesetzte
  Richtung, Myonen kaum, Alphateilchen nicht sichtbar.
- Ein Klick auf eine Spur verrät, was es war und woran man es erkennt.
- Messwerte: gezählte Spuren pro Sorte.

### `beschleuniger`

Ein Ring mit umlaufenden Paketen (`point`). Regler «Energie» von 450 GeV bis 6,8 TeV. Die Pakete
werden kaum schneller, die Anzeige zeigt die Geschwindigkeit als Anteil der Lichtgeschwindigkeit
mit vielen Nachkommastellen und daneben die Energie. Zwei Arten von Bauteilen sind markiert:
Magnete (lenken) und Beschleunigungsstrecken (schieben an). Knopf «Kollidieren» lenkt zwei
gegenläufige Pakete ineinander.

Geschwindigkeit: $v/c = \sqrt{1 - (m c^2/E)^2}$ mit $mc^2$ = 0,938 GeV.

### `detektoren` (Experiment: Kollision im Detektor)

Schnitt quer zum Strahl: vier Ringe für Spurdetektor, elektromagnetisches Kalorimeter,
Hadron-Kalorimeter und Myonkammern, beschriftet.

- Knopf «Kollision»: Aus der Mitte fliegen vier bis acht zufällige Teilchen (Elektron, Photon,
  Myon, geladenes Pion, Neutron, Neutrino). Geladene ziehen im Spurdetektor eine gekrümmte Spur,
  dann hinterlässt jedes sein Muster nach der Tabelle in `FAKTEN.md`: Energie als Balken im
  richtigen Kalorimeter, das Myon bis ganz nach aussen.
- Ein Neutrino ist unsichtbar. Ein gestrichelter Pfeil «fehlende Energie» zeigt in seine Richtung.
- Ein Klick auf eine Spur oder einen Balken fragt «Was war das?» mit Auswahl und Auflösung.
- Umschalter «Higgs-Kandidat»: ein Ereignis mit zwei Photonen, also zwei Balken im
  elektromagnetischen Kalorimeter ohne Spur.

### `signifikanz` (bedienbar)

Flach. Ein Histogramm der Masse von Photonpaaren zwischen 100 und 160 GeV. Knopf «Daten sammeln»
fügt Ereignisse hinzu: ein glatt abfallender Untergrund und ein schmaler Überschuss bei 125,2 GeV
mit rund 1,7 GeV Breite, der anfangs im Rauschen untergeht. Messwerte: Zahl der Ereignisse,
Überschuss in Standardabweichungen, mit einer Marke bei fünf. Beschriftung «nachgestellt».

## Glossar

Auflösung, Wellenlänge, Spektrum, Emissionslinie, Absorptionslinie, Rastertunnelmikroskop,
Tunnelstrom, Nebelkammer, Beschleuniger, Kollisionsenergie, Detektor, Kalorimeter, fehlende
Energie, Untergrund, Standardabweichung.

## Zusätzliche Abnahme

- [ ] Die Linien in `spektren` liegen bei den Wellenlängen aus `FAKTEN.md`.
- [ ] Die drei Wellenlängen in `streuen` stimmen (0,12 nm, 12 fm, 0,06 fm).
- [ ] Bei 6,8 TeV zeigt `beschleuniger` 0,99999999 der Lichtgeschwindigkeit.
- [ ] In `detektoren` hinterlässt jedes Teilchen genau das Muster aus der Tabelle. Photon und
      Neutron haben keine Spur im Spurdetektor.
- [ ] In `nebelkammer` krümmen sich Elektron und Positron entgegengesetzt.
- [ ] In `signifikanz` ist der Überschuss nach wenigen Klicks nicht zu erkennen und überschreitet
      nach vielen die Marke bei fünf.
