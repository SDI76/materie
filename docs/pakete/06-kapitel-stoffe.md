# Paket 06: Kapitel 2, Stoffe und Moleküle

Es gilt `KAPITEL-VORLAGE.md`. Ordner: `src/content/chapters/02-stoffe/`.

## Lernziel

Verstehen, dass alle Stoffe aus wenigen Atomsorten bestehen, dass Moleküle eine feste Gestalt
haben und dass fest, flüssig und gasförmig sich nur darin unterscheiden, wie stark sich die
Teilchen bewegen.

## Abschnitte

| id | Titel | Kernaussage | Physik-Zusatz | Modell-Hinweis |
|---|---|---|---|---|
| `elemente` | Elemente, Verbindungen, Gemische | Rund 90 Atomsorten kommen in der Natur vor. Ein Element besteht aus einer Sorte, eine Verbindung aus mehreren in festem Verhältnis, ein Gemisch aus beliebig vermengten Stoffen. | Das Mol als Zählmass: 18 g Wasser enthalten 6,022 × 10²³ Moleküle. | Die Teilchen sind stark vergrössert und viel zu wenige. |
| `molekuele` | Moleküle haben eine Gestalt | Atome verbinden sich in festen Abständen und Winkeln. Wasser ist gewinkelt, Kohlendioxid gestreckt, Methan ein Tetraeder. Die Gestalt bestimmt, wie sich ein Stoff verhält. | Elektronenpaare stossen sich ab und suchen grösstmöglichen Abstand. Freie Elektronenpaare drücken den Winkel von 109,5° auf 107° und 104,5°. | Kugeln und Stäbe gibt es nicht. Der Stab steht für Elektronen, die beide Atome teilen. |
| `zustaende` | Fest, flüssig, gasförmig | Dieselben Teilchen, verschieden viel Bewegung. Im Festkörper schwingen sie am Platz, in der Flüssigkeit gleiten sie aneinander vorbei, im Gas fliegen sie frei. | Wettstreit von Bindungsenergie und Wärmeenergie $k_B T$. Bei Zimmertemperatur ist $k_B T$ = 0,025 eV. | Zweidimensional und mit wenigen hundert Teilchen. Die Temperaturskala ist nicht geeicht. |
| `kristalle` | Kristalle | In Kristallen sitzen die Teilchen in einem regelmässigen Gitter. Dieselben Atome ergeben je nach Anordnung ganz verschiedene Stoffe: Diamant und Graphit bestehen beide aus Kohlenstoff. Röntgenstrahlen machen das Gitter seit 1912 sichtbar. | Beugungsbedingung $n\lambda = 2d \sin\theta$. | Das Gitter setzt sich in alle Richtungen fort, gezeigt ist ein Ausschnitt. |
| `temperatur` | Temperatur ist Bewegung | Ein Staubkorn im Wasser zittert, weil unsichtbare Moleküle es anstossen. Einstein berechnete das 1905, Perrin mass es 1908 nach. Seither gelten Atome als bewiesen. | Mittlere Bewegungsenergie $\frac{3}{2} k_B T$. Stickstoffmoleküle bei 20 °C: rund 510 m/s. | Das Korn ist im Verhältnis zu den Molekülen viel zu klein gezeichnet. |

## Szenen

### `elemente`

Ein Behälter mit Teilchen aus `body`. Umschalter: «Element» (nur O₂), «Verbindung» (nur H₂O),
«Gemisch» (Luft: vier N₂ auf ein O₂). Die Teilchen treiben langsam. Die Messwert-Anzeige zählt
die Atomsorten und Molekülsorten.

Luft besteht zu 78 % aus Stickstoff, zu 21 % aus Sauerstoff und zu 1 % aus Argon.

### `molekuele`

Molekül-Betrachter, drehbar. Auswahl: H₂, O₂, N₂, H₂O, CO₂, NH₃, CH₄. Geometrie aus `FAKTEN.md`.

- Darstellung umschaltbar: «Kugel und Stab» (`body` und `line`) oder «raumfüllend» (grosse,
  überlappende `body`).
- Messwerte: Bindungslänge in pm, Winkel in Grad.
- Etiketten (`label`) an den Atomen mit dem Elementsymbol.
- Radien für «Kugel und Stab»: H 31 pm, C 76 pm, N 71 pm, O 66 pm. Für «raumfüllend»: H 120 pm,
  C 170 pm, N 155 pm, O 152 pm.

### `zustaende` (bedienbar)

Rund 300 Teilchen in einer Ebene mit Lennard-Jones-Wechselwirkung, Verlet-Verfahren, periodische
Ränder. Ein Regler «Temperatur» von kalt bis heiss skaliert die Geschwindigkeiten. Kalt bildet
sich ein Dreiecksgitter, in der Mitte eine Flüssigkeit, heiss ein Gas. Die Anzeige nennt den
Zustand («fest», «flüssig», «gasförmig»), bestimmt aus der mittleren Zahl naher Nachbarn.

### `kristalle`

Gitter-Betrachter mit Umschalter: Kochsalz (Würfelgitter, 564 pm, zwei Farben für Na und Cl),
Diamant (C–C 154 pm), Graphit (Schichten, C–C in der Schicht 142 pm, Schichtabstand 335 pm).

### `temperatur`

Ein grosses Korn (`body`) wird von vielen kleinen, schnellen Teilchen gestossen und zieht eine
Zickzack-Spur (`line`). Umschalter «Moleküle zeigen»: aus zeigt nur das zitternde Korn, wie man
es im Mikroskop sieht, an zeigt die Ursache. Regler «Temperatur».

## Glossar

Stoff, Element, Verbindung, Gemisch, Molekül, Mol, Bindungswinkel, Aggregatzustand,
Kristallgitter, Temperatur, Brownsche Bewegung, Wärmeenergie.

## Zusätzliche Abnahme

- [ ] Die Bindungslängen und Winkel im Betrachter stimmen mit `FAKTEN.md` überein.
- [ ] Die Zustands-Simulation zeigt bei tiefster Temperatur ein Gitter und bei höchster ein Gas
      und bleibt über fünf Minuten stabil (keine davonfliegenden Teilchen, keine Energiedrift).
- [ ] Im Abschnitt `temperatur` ist bei ausgeschalteten Molekülen nur das Korn zu sehen.
