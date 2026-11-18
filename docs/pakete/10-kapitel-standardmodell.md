# Paket 10: Kapitel 7, Standardmodell

Es gilt `KAPITEL-VORLAGE.md`. Ordner: `src/content/chapters/07-standardmodell/`.

Teilchendaten kommen aus `src/content/particles.json` (über `content/index.js`). Die Datei wird
gelesen, nicht verändert.

## Lernziel

Die 17 Elementarteilchen kennen, ihre Ordnung in Quarks, Leptonen und Kraftteilchen verstehen und
wissen, woraus Proton und Neutron wirklich bestehen.

## Abschnitte

| id | Titel | Kernaussage | Physik-Zusatz | Modell-Hinweis |
|---|---|---|---|---|
| `teilchenzoo` | Vom Zoo zur Ordnung | Ab 1947 fand man in der kosmischen Strahlung und an Beschleunigern Dutzende neuer Teilchen. Die Ordnung dahinter: Fast alle sind aus wenigen Bausteinen zusammengesetzt. Heute genügen 17 Sorten für alles, was man je gemessen hat. | Einteilung nach Spin: Materieteilchen haben Spin 1/2, Kraftteilchen Spin 1, das Higgs Spin 0. | |
| `quarks` | Quarks | Protonen und Neutronen bestehen aus Quarks (Gell-Mann und Zweig 1964, nachgewiesen 1968 am SLAC). Quarks tragen Drittel-Ladungen und kommen nie einzeln vor. | Proton: zwei Up und ein Down, Ladung $\frac{2}{3}+\frac{2}{3}-\frac{1}{3} = 1$. Neutron: ein Up und zwei Down, Ladung 0. | Das Bild ist eine Momentaufnahme zur Veranschaulichung. Quarks haben keinen festen Ort, und wie viele Quark-Antiquark-Paare man sieht, hängt davon ab, wie genau man hinschaut. |
| `leptonen` | Leptonen | Das Elektron hat zwei schwere Verwandte, Myon und Tauon, die in Sekundenbruchteilen zerfallen. Dazu kommen drei Neutrinos: fast masselos, ungeladen und kaum aufzuhalten. Rund 60 Milliarden von der Sonne durchqueren pro Sekunde jeden Quadratzentimeter. | Massen von Elektron, Myon und Tauon. Lebensdauer des Myons 2,2 Mikrosekunden. Neutrino: 1930 von Pauli vorgeschlagen, 1956 nachgewiesen. | |
| `generationen` | Drei Generationen | Die Materieteilchen gibt es in drei Ausführungen, die sich nur in der Masse unterscheiden. Alle stabile Materie besteht aus der ersten: Up, Down, Elektron. Warum es drei gibt, weiss niemand. | Die Massen überspannen mehr als elf Zehnerpotenzen, vom Neutrino bis zum Top-Quark mit 172,6 GeV. | |
| `bosonen` | Kraftteilchen | Kräfte wirken, indem Teilchen andere Teilchen austauschen: das Photon für die elektromagnetische Kraft, acht Gluonen für die starke, W und Z für die schwache. Dazu kommt das Higgs-Boson, das zu einem Feld gehört, das Masse verleiht. | Photon und Gluon sind masselos, W und Z schwer (80,37 und 91,19 GeV). Verweis auf Kapitel 8 und 9. | «Austausch» ist ein Bild für eine Rechnung, siehe Kapitel 8. |
| `antimaterie` | Antimaterie | Zu jedem Materieteilchen gibt es ein Gegenstück mit entgegengesetzter Ladung. Dirac sagte das 1928 voraus, Anderson fand 1932 das Positron. Treffen Teilchen und Antiteilchen aufeinander, werden beide zu Licht. | Elektron und Positron ergeben zwei Photonen mit je 511 keV. Anwendung in der Medizin: Positronen-Emissions-Tomografie. | |
| `hadronen` | Baryonen und Mesonen | Quarks treten nur in zwei Kombinationen auf: zu dritt (Baryonen wie Proton und Neutron) oder als Paar aus Quark und Antiquark (Mesonen wie das Pion). In beiden Fällen heben sich die Farbladungen auf. | Farbladung: drei Sorten, die zusammen neutral sind. Massen einiger Hadronen aus `FAKTEN.md`. | Farbladung hat nichts mit sichtbarer Farbe zu tun. |

## Szenen

### Tabelle des Standardmodells (`scenes/lib/table.js`)

Flache Szene: die 17 Teilchen im üblichen Raster (drei Spalten Generationen, je zwei Zeilen
Quarks und Leptonen, daneben die vier Kraftteilchen, aussen das Higgs). Jede Kachel zeigt Symbol,
Name und Masse, gefärbt nach Klasse (`quark`, `lepton`, `boson`, `higgs`). Ein Klick öffnet eine
kleine Karte mit Ladung, Spin und Entdeckung und einem Verweis auf `#/teilchen/<id>`.

Die Funktion nimmt eine Angabe, welche Teilchen hervorgehoben sind. Verwendung:

- `teilchenzoo`: alle gleich hell.
- `generationen`: Umschalter «1», «2», «3» hebt eine Spalte hervor. Darunter eine logarithmische
  Massenachse von 0,1 eV bis 1000 GeV mit allen Teilchen als Marken.
- `bosonen`: nur die Kraftteilchen und das Higgs hell.

### `quarks`

Das Innere eines Protons in 3D. Dies ist eine Schlüsselszene der Seite.

- Drei Valenzquarks (`point`) in `red`, `green`, `blue`. Sie bewegen sich unruhig in einem Bereich
  von rund 1,7 fm Durchmesser.
- Zwischen ihnen Flussröhren (`line`), die sich in der Mitte zu einem Y treffen.
- Die Farben wechseln laufend zwischen den Quarks, jeweils begleitet von einem Lichtpuls entlang
  der Röhre. Zu jedem Zeitpunkt ist jede Farbe genau einmal vergeben.
- Kurzlebige Quark-Antiquark-Paare (zwei `point`, dicht beieinander) blitzen auf und verschwinden.
- Eine schwache Hülle (`cloud`) deutet die Ausdehnung an.
- Umschalter «Proton» und «Neutron». Etiketten u und d an den Valenzquarks.
- Regler «Auflösung»: Bei geringer Auflösung sieht man nur drei Quarks, bei hoher immer mehr
  Paare und Gluonen.
- Messwerte: Ladungen der drei Quarks und ihre Summe, Durchmesser.

### `leptonen`

Elektron, Myon und Tauon als drei `point` nebeneinander, darunter Balken für die Masse im
Verhältnis 1 zu 207 zu 3477. Myon und Tauon zerfallen nach einer zufälligen Zeit sichtbar und
erscheinen neu. Im Hintergrund zieht ein gleichmässiger Strom blasser Neutrino-Punkte durch das
ganze Bild, ohne auf irgendetwas zu reagieren.

### `antimaterie`

Elektron und Positron (`point` in `neg` und `pos`) nähern sich und verschwinden in zwei
Lichtpaketen, die in entgegengesetzte Richtungen davonfliegen. Knopf «Umkehren»: Aus einem
energiereichen Lichtpaket entsteht ein Paar. Messwerte: Energie vorher und nachher.

### `hadronen` (bedienbar)

Hadron-Baukasten. Aus den Quarks u, d, s, c und ihren Antiquarks wählt man entweder drei Quarks
oder ein Quark und ein Antiquark. Die Szene zeigt das Gebilde mit Farbladungen und nennt die
Gesamtladung. Steht die Kombination in `particles.json` (Felder `quarks` und beim neutralen Pion
zusätzlich `mixedWith`, Antiquarks als `anti-up` und so weiter), erscheint der Name (Proton,
Neutron, Pion, Kaon, J/ψ). Sonst steht dort «Diese Kombination ist erlaubt. Ihr Name steht nicht in
unserer Liste.» Unerlaubte Kombinationen (zwei Quarks, vier Quarks) lassen sich nicht bauen, mit
einem Satz zur Begründung.

## Glossar

Elementarteilchen, Quark, Lepton, Neutrino, Myon, Generation, Boson, Antiteilchen, Positron,
Annihilation, Hadron, Baryon, Meson, Farbladung, Valenzquark.

## Zusätzliche Abnahme

- [ ] Die Tabelle zeigt 17 Teilchen mit den Werten aus `particles.json`.
- [ ] Im Proton ist zu jedem Zeitpunkt jede Farbe genau einmal vergeben.
- [ ] Die Ladungssumme ist beim Proton 1 und beim Neutron 0.
- [ ] Der Baukasten erkennt alle zusammengesetzten Teilchen aus `particles.json`.
- [ ] Die Szene `quarks` erfüllt den Qualitätsmassstab aus `DESIGN.md` in allen drei Looks.
      Bildschirmfotos im Bericht.
