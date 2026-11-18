# Paket 07: Kapitel 3, Chemische Bindung

Es gilt `KAPITEL-VORLAGE.md`. Ordner: `src/content/chapters/03-bindung/`.

## Lernziel

Verstehen, dass Atome sich binden, weil sie zusammen weniger Energie haben als getrennt, dass es
dafür vier Spielarten gibt und dass hinter allen dieselbe Kraft steckt: die elektrische.

## Abschnitte

| id | Titel | Kernaussage | Physik-Zusatz | Modell-Hinweis |
|---|---|---|---|---|
| `energie` | Warum Atome sich binden | Zwei Atome ziehen sich bei mittlerem Abstand an und stossen sich bei kleinem ab. Dazwischen liegt ein Abstand mit der geringsten Energie: die Bindungslänge. Um die Bindung zu lösen, muss man diese Energie wieder hineinstecken. | Morse-Potential, Kraft als Steigung der Kurve. Für H₂: Tiefe 4,75 eV bei 74 pm. | Die Kurve beschreibt zwei Atome für sich allein, ohne Nachbarn. |
| `kovalent` | Geteilte Elektronen | Zwei Atome teilen sich Elektronen. Die Wolke verdichtet sich zwischen den Kernen und zieht beide an. So halten H₂, Wasser und Diamant zusammen. | Überlagerung zweier Atomorbitale: Summe ergibt den bindenden, Differenz den lockernden Zustand. | Gezeigt ist die einfachste Näherung aus zwei 1s-Orbitalen. |
| `ionisch` | Abgegebene Elektronen | Natrium gibt ein Elektron leicht ab, Chlor nimmt eines gern auf. Übrig bleiben zwei entgegengesetzt geladene Ionen, die sich anziehen und zu einem Gitter ordnen. | Elektronegativität: Na 0,93, Cl 3,16. Anziehungsenergie zweier Ionen im Abstand 282 pm: 5,1 eV. | Der Übergang ist nicht vollständig, auch im Kochsalz bleibt etwas Teilen. |
| `metallisch` | Elektronen für alle | Im Metall geben alle Atome Elektronen in einen gemeinsamen Vorrat. Diese Elektronen bewegen sich frei durch das Gitter. Darum leiten Metalle Strom und Wärme, glänzen und lassen sich verformen. | Bild des freien Elektronengases. Bei Stromfluss driften die Elektronen nur mit Bruchteilen eines Millimeters pro Sekunde. | Die Elektronen sind keine Kügelchen, die um Ionen herumlaufen, sondern ausgedehnte Wellen im ganzen Kristall. |
| `schwache-bindungen` | Schwache Bindungen | Auch fertige Moleküle ziehen sich an: über Wasserstoffbrücken und Van-der-Waals-Kräfte. Sie sind zwanzig- bis tausendmal schwächer als eine kovalente Bindung und reissen bei Zimmertemperatur ständig und bilden sich neu. Darum ist Wasser flüssig. | Vergleich der Energien: kovalent 2 bis 10 eV, Wasserstoffbrücke 0,2 eV, Van-der-Waals 0,005 bis 0,05 eV, Wärmeenergie bei Zimmertemperatur 0,025 eV. | Die gestrichelten Linien sind keine festen Verbindungen, sondern kurzlebige Anziehung. |
| `elektromagnetisch` | Eine Kraft für alles | Jede chemische Bindung ist elektrische Anziehung zwischen Elektronen und Kernen. Was die Bindungsarten unterscheidet, ist nur, wie sich die Elektronen verteilen. Dass Materie fest ist und man nicht durch den Tisch fällt, liegt am Pauli-Prinzip und an der elektrischen Abstossung. | Coulomb-Gesetz. Ausblick: Im Kern geht es um Millionen eV statt um einige eV. | |

## Szenen

### `energie` (Experiment: Bindungspotential)

Zwei Atome (`body`) auf einer Achse, darunter die Energiekurve als flaches Diagramm mit einem
Punkt, der den aktuellen Abstand markiert.

- Ein Atom lässt sich ziehen. Beim Loslassen schwingen beide um die Bindungslänge und kommen
  durch Dämpfung zur Ruhe.
- Umschalter «Paar»: Wasserstoff (Morse-Potential) oder Argon (Lennard-Jones). Die Kurve für
  Argon ist rund 450-mal flacher. Die Achsen passen sich an und zeigen ihre Skala.
- Messwerte: Abstand in pm, Energie in eV, Kraft als «anziehend», «abstossend» oder «im
  Gleichgewicht».
- Knopf «Bindung lösen»: gibt genau die Bindungsenergie hinein, die Atome trennen sich.

### `kovalent`

Zwei Kerne im Abstand 74 pm. Elektronenwolke (`cloud` mit `sampleDensity`) aus der Summe oder
Differenz zweier 1s-Funktionen. Umschalter «bindend» und «lockernd». Regler für den Abstand
(50 bis 300 pm). Im lockernden Zustand ist zwischen den Kernen eine Lücke zu sehen.

### `ionisch`

Ablauf in drei Schritten mit Knopf «Weiter»: Na und Cl nebeneinander, ein Elektron (`point`)
wechselt hinüber, die Ionen ziehen sich an. Danach «Gitter bilden»: Viele Ionenpaare ordnen sich
zum Würfelgitter. Farben: Kation `pos`, Anion `neg`.

### `metallisch`

Gitter aus positiven Ionen (`body`), dazwischen viele Elektronen (`point`) in ungeordneter
Bewegung. Umschalter «Spannung»: Die Elektronen driften zusätzlich langsam in eine Richtung.
Knopf «Verformen»: Eine Gitterebene gleitet um einen Platz weiter, der Zusammenhalt bleibt.

### `schwache-bindungen`

Rund 30 Wassermoleküle in einer Ebene. Zwischen passend ausgerichteten Nachbarn erscheinen
gestrichelte Wasserstoffbrücken (`line`). Regler «Temperatur»: Bei Kälte ordnet sich ein offenes
Sechseckmuster (Eis), bei Wärme reissen und entstehen Brücken laufend, bei Hitze lösen sich die
Moleküle voneinander.

### `elektromagnetisch`

Flaches Diagramm: Bindungsenergien auf einer logarithmischen Achse. Van-der-Waals,
Wasserstoffbrücke, kovalent, ionisch und zum Vergleich ganz rechts die Bindung im Atomkern
(rund 8 MeV pro Nukleon). Ein Klick auf einen Eintrag zeigt ein Beispiel.

## Glossar

Bindungsenergie, Bindungslänge, Potential, kovalente Bindung, Molekülorbital, Ion, Ionenbindung,
Elektronegativität, Metallbindung, Wasserstoffbrücke, Van-der-Waals-Kraft, Coulomb-Kraft.

## Zusätzliche Abnahme

- [ ] Das Minimum der Wasserstoff-Kurve liegt bei 74 pm und −4,75 eV, das der Argon-Kurve bei
      382 pm und −0,0104 eV.
- [ ] Losgelassene Atome schwingen um das Minimum und fliegen nicht davon.
- [ ] Im lockernden Zustand ist die Dichte auf der Mittelebene null.
- [ ] Die Energie zweier Ionen im Abstand 282 pm wird mit 5,1 eV angezeigt.
