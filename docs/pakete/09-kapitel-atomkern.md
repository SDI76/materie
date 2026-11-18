# Paket 09: Kapitel 6, Atomkern

Es gilt `KAPITEL-VORLAGE.md`. Ordner: `src/content/chapters/06-atomkern/`.

## Lernziel

Verstehen, woraus Kerne bestehen, was sie gegen die elektrische Abstossung zusammenhält, warum
manche zerfallen und woher die Energie von Sonne und Kernkraftwerk kommt.

## Abschnitte

| id | Titel | Kernaussage | Physik-Zusatz | Modell-Hinweis |
|---|---|---|---|---|
| `nukleonen` | Protonen und Neutronen | Der Kern besteht aus positiven Protonen und ungeladenen Neutronen (Chadwick 1932). Die Zahl der Protonen legt das Element fest, die Zahl der Neutronen das Isotop. | Schreibweise mit Massenzahl. Kernradius $R = 1{,}2\,\mathrm{fm} \cdot A^{1/3}$: Das Volumen wächst mit der Zahl der Nukleonen, die Dichte ist in allen Kernen gleich. | Nukleonen sind keine festen Kugeln an festen Plätzen. |
| `kernkraft` | Was den Kern zusammenhält | Protonen stossen sich elektrisch ab. Dass Kerne trotzdem halten, liegt an einer zweiten Kraft, die auf kurzen Abstand viel stärker ist und nach rund zwei Femtometern verschwindet. Sie ist ein Rest der starken Kraft zwischen den Quarks. | Yukawa 1935: Reichweite $\hbar/(m_\pi c)$ = 1,4 fm aus der Masse des Pions. | Die gezeichnete Kurve ist schematisch. |
| `bindungsenergie` | Masse wird Energie | Ein Heliumkern ist leichter als zwei Protonen und zwei Neutronen einzeln, um 0,75 Prozent. Die fehlende Masse wurde beim Zusammenbau als Energie frei. Am festesten gebunden sind Kerne um Eisen und Nickel. | $E = mc^2$. Helium-4: 28,3 MeV insgesamt, 7,07 MeV pro Nukleon. Maximum 8,79 MeV bei Nickel-62. | |
| `radioaktivitaet` | Zerfall und Zufall | Manche Kerne wandeln sich von selbst um und senden dabei Strahlung aus: Alpha (ein Heliumkern), Beta (ein Elektron) oder Gamma (energiereiches Licht). Wann ein einzelner Kern zerfällt, ist reiner Zufall. Fest liegt nur die Halbwertszeit. | $N(t) = N_0 \cdot 2^{-t/T}$. Betazerfall auf Quark-Ebene: Ein Down-Quark wird zu einem Up-Quark. | In der Simulation dauert eine Halbwertszeit fünf Sekunden. |
| `spaltung-fusion` | Spaltung und Fusion | Schwere Kerne setzen Energie frei, wenn sie sich teilen, leichte, wenn sie verschmelzen. Beide Wege führen in Richtung Eisen. Pro Kern wird millionenfach mehr Energie frei als bei einer chemischen Reaktion pro Atom. | Uran-235: rund 200 MeV. Deuterium und Tritium: 17,6 MeV. Sonne: vier Protonen zu Helium-4, 26,7 MeV. | |
| `elemente-entstehung` | Woher die Elemente kommen | Wasserstoff und Helium entstanden kurz nach dem Urknall, im Massenverhältnis von rund drei zu eins. Alles bis zum Eisen wird in Sternen verschmolzen. Schwerere Elemente entstehen in Sternexplosionen und beim Zusammenstoss von Neutronensternen. | Warum die Fusion in Sternen bei Eisen endet: Danach kostet sie Energie. | |

## Szenen

### `nukleonen`

Ein Kern als dicht gepackter Haufen aus `body`: Protonen in `pos`, Neutronen in `neutral`.
Auswahl aus festen Kernen: Wasserstoff-1, Deuterium, Tritium, Helium-4, Kohlenstoff-12,
Kohlenstoff-14, Sauerstoff-16, Eisen-56, Uran-235, Uran-238. Messwerte: Protonen, Neutronen,
Massenzahl, Radius nach der Formel, bei instabilen Kernen die Halbwertszeit.

Instabil sind Tritium, Kohlenstoff-14, Uran-235 und Uran-238 (Werte in `FAKTEN.md`). Die anderen
in der Liste sind stabil.

### `kernkraft` (bedienbar)

Zwei Protonen, eines lässt sich verschieben. Darunter ein flaches Diagramm mit zwei Kurven über
dem Abstand: elektrische Abstossung (genau, $1{,}44\,\mathrm{MeV\,fm}/r$) und Kernkraft
(schematisch: tiefe Mulde um 1 fm, auslaufend bis 2,5 fm, steiler Anstieg unter 0,5 fm). Ein
Pfeil am Proton zeigt die Summe. Messwerte: Abstand in fm, Richtung der Gesamtkraft.

### `bindungsenergie`

Flaches Diagramm: Bindungsenergie pro Nukleon über der Massenzahl von 1 bis 240.

- Kurve aus der Tröpfchenformel für Kerne ab Massenzahl 12, mit den Koeffizienten 15,75 (Volumen),
  17,8 (Oberfläche), 0,711 (Coulomb) und 23,7 MeV (Asymmetrie), entlang der stabilsten
  Protonenzahl $Z = A / (2 + 0{,}015\,A^{2/3})$.
- Die Messpunkte aus `FAKTEN.md` als hervorgehobene Marken: Deuterium, Helium-4, Eisen-56,
  Nickel-62, Uran-238.
- Zwei Pfeile: «Fusion» von links zum Maximum, «Spaltung» von rechts zum Maximum.
- Ein Zeiger folgt der Maus und zeigt Massenzahl und Wert.

### `radioaktivitaet` (bedienbar)

Ein Feld von 400 Kernen. Jeder zerfällt mit fester Wahrscheinlichkeit pro Bild und wechselt dabei
die Farbe. Daneben ein flaches Diagramm: Zahl der verbliebenen Kerne über der Zeit, darüber die
berechnete Kurve.

- Auswahl «Isotop»: Radon-222, Iod-131, Kohlenstoff-14. Die Zeitachse ist in echten Einheiten
  beschriftet (Tage oder Jahre), eine Halbwertszeit dauert immer fünf Sekunden.
- Knopf «Neu starten».
- Umschalter «Nahaufnahme»: zeigt einen einzelnen Zerfall und was dabei herausfliegt, für Alpha,
  Beta und Gamma.

### `spaltung-fusion`

Zwei Abläufe, umschaltbar, jeweils mit Knopf «Auslösen».

- Spaltung: Ein Neutron trifft Uran-235, der Kern schnürt sich ein und teilt sich in Barium-141
  und Krypton-92, drei Neutronen fliegen davon. Umschalter «Kettenreaktion»: Die Neutronen
  treffen weitere Kerne.
- Fusion: Deuterium und Tritium nähern sich gegen die Abstossung, verschmelzen, heraus kommen
  Helium-4 und ein Neutron.
- Messwerte: freigesetzte Energie in MeV, zum Vergleich «chemische Reaktion: einige eV».

### `elemente-entstehung`

Das Diagramm aus `bindungsenergie` mit drei eingefärbten Bereichen: Urknall (Wasserstoff,
Helium), Sterne (bis Eisen), Explosionen und Neutronensterne (darüber). Ein Klick auf einen
Bereich zeigt zwei Sätze dazu.

## Glossar

Nukleon, Proton, Neutron, Isotop, Massenzahl, Kernkraft, Bindungsenergie, Massendefekt,
Radioaktivität, Halbwertszeit, Alphazerfall, Betazerfall, Gammastrahlung, Kernspaltung,
Kernfusion.

## Zusätzliche Abnahme

- [ ] Die Radien in `nukleonen` entsprechen der Formel (Gold wäre 7,0 fm, Kohlenstoff-12 2,7 fm).
- [ ] Die Kurve der Bindungsenergie hat ihr Maximum zwischen Massenzahl 55 und 65 und liegt bei
      Uran-238 nahe 7,6 MeV.
- [ ] Im Zerfallsfeld ist nach einer Halbwertszeit ungefähr die Hälfte zerfallen. Zwei Läufe
      hintereinander sehen verschieden aus.
- [ ] Der Text sagt ausdrücklich, dass der Zeitpunkt eines einzelnen Zerfalls keine Ursache hat.
