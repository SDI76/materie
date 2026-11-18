# Faktenblatt

Die Zahlen hier sind die einzige Quelle für Inhalte und Simulationen. Paket 17 hat sie am
18. November 2026 geprüft: Naturkonstanten gegen CODATA 2022 (physics.nist.gov, die neueste
Ausgleichung), Teilchendaten gegen die Review of Particle Physics 2026 (Particle Data Group,
pdg.lbl.gov, Datenstand 30. Mai 2026), gerundet. Quarkmassen hängen vom Rechenschema ab und sind
Richtwerte. Werte, die nicht aus diesen beiden Quellen stammen, nennen ihre Quelle im Abschnitt
«Weitere geprüfte Werte» am Ende.

In `particles.json` steht ein Tiefstrich vor einem tiefgestellten Zeichen (`ν_μ`); die Ansichten
setzen ihn als Tiefstellung.

## Naturkonstanten

| Grösse | Symbol | Wert |
|---|---|---|
| Lichtgeschwindigkeit | $c$ | 299'792'458 m/s |
| Planck-Konstante | $h$ | 6,626 × 10⁻³⁴ J s |
| reduzierte Planck-Konstante | $\hbar$ | 1,055 × 10⁻³⁴ J s |
| Elementarladung | $e$ | 1,602 × 10⁻¹⁹ C |
| Boltzmann-Konstante | $k_B$ | 1,381 × 10⁻²³ J/K |
| Avogadro-Konstante | $N_A$ | 6,022 × 10²³ pro Mol |
| elektrische Feldkonstante | $\varepsilon_0$ | 8,854 × 10⁻¹² F/m |
| Feinstrukturkonstante | $\alpha$ | 1/137,036 |
| Bohr-Radius | $a_0$ | 52,918 pm |
| Rydberg-Energie | | 13,606 eV |
| Rydberg-Konstante | $R_\infty$ | 1,097 × 10⁷ pro Meter |
| Elektronenvolt | 1 eV | 1,602 × 10⁻¹⁹ J |
| atomare Masseneinheit | 1 u | 1,6605 × 10⁻²⁷ kg = 931,494 MeV/c² |
| nützlich | $hc$ | 1239,84 eV nm |
| nützlich | $e^2/(4\pi\varepsilon_0)$ | 1,440 eV nm = 1,440 MeV fm |

## Grössen

| Objekt | Länge |
|---|---|
| Wassertropfen | 2 mm |
| menschliches Haar, Durchmesser | 70 µm |
| rotes Blutkörperchen | 7 µm |
| Bakterium (E. coli), Länge | 2 µm |
| Grippevirus | 100 nm |
| sichtbares Licht, Wellenlänge | 400 bis 700 nm |
| DNA-Doppelhelix, Durchmesser | 2 nm |
| Wassermolekül | 0,28 nm |
| Wasserstoffatom, Durchmesser | 0,11 nm (zweimal der Bohr-Radius) |
| Goldatom, Durchmesser | 0,29 nm |
| Goldkern, Durchmesser | 14 fm |
| Proton, Ladungsradius | 0,84 fm |
| Elektron, Quark | keine Ausdehnung messbar, kleiner als 10⁻¹⁸ m |

Einheiten: 1 µm = 10⁻⁶ m, 1 nm = 10⁻⁹ m, 1 pm = 10⁻¹² m, 1 fm = 10⁻¹⁵ m.

Verhältnis Atom zu Kern: rund 60'000 zu 1 beim Wasserstoff, rund 20'000 zu 1 bei Gold. Als
Faustregel: Der Kern ist Zehntausende Male kleiner als das Atom. Vergleich: Ist das
Wasserstoffatom ein Stadion von 200 m Durchmesser, misst das Proton 3 mm.

Kernradius: $R = r_0 A^{1/3}$ mit $r_0 = 1{,}2\,\mathrm{fm}$ und der Massenzahl $A$.

## Massen

| Teilchen | Masse | in kg |
|---|---|---|
| Elektron | 0,511 MeV/c² | 9,109 × 10⁻³¹ |
| Proton | 938,272 MeV/c² | 1,6726 × 10⁻²⁷ |
| Neutron | 939,565 MeV/c² | 1,6749 × 10⁻²⁷ |

- Ein Proton ist 1836-mal so schwer wie ein Elektron.
- Über 99,9 Prozent der Masse eines Atoms sitzen im Kern.
- Die drei Valenzquarks des Protons (zwei Up, ein Down) haben zusammen rund 9 MeV/c², also rund
  ein Prozent der Protonmasse.

## Elementarteilchen

Spin: Quarks und Leptonen 1/2, Photon, Gluon, W und Z 1, Higgs 0.

| id | Name | Symbol | Klasse | Gen. | Masse | Ladung | Entdeckt | Ort, Personen |
|---|---|---|---|---|---|---|---|---|
| `up` | Up-Quark | u | Quark | 1 | 2,2 MeV | +2/3 | 1968 | SLAC, Stanford |
| `down` | Down-Quark | d | Quark | 1 | 4,7 MeV | −1/3 | 1968 | SLAC, Stanford |
| `charm` | Charm-Quark | c | Quark | 2 | 1,27 GeV | +2/3 | 1974 | SLAC (Richter) und Brookhaven (Ting) |
| `strange` | Strange-Quark | s | Quark | 2 | 93 MeV | −1/3 | 1968 | SLAC; «seltsame» Teilchen seit 1947 bekannt |
| `top` | Top-Quark | t | Quark | 3 | 172,6 GeV | +2/3 | 1995 | Fermilab (CDF, DØ) |
| `bottom` | Bottom-Quark | b | Quark | 3 | 4,19 GeV | −1/3 | 1977 | Fermilab (Lederman) |
| `electron` | Elektron | e⁻ | Lepton | 1 | 0,511 MeV | −1 | 1897 | Cambridge (J. J. Thomson) |
| `muon` | Myon | μ⁻ | Lepton | 2 | 105,7 MeV | −1 | 1936 | Caltech (Anderson, Neddermeyer) |
| `tau` | Tauon | τ⁻ | Lepton | 3 | 1776,9 MeV | −1 | 1975 | SLAC (Perl) |
| `nu-e` | Elektron-Neutrino | νₑ | Lepton | 1 | kleiner als 1 eV | 0 | 1956 | Savannah River (Cowan, Reines) |
| `nu-mu` | Myon-Neutrino | ν<sub>μ</sub> | Lepton | 2 | kleiner als 1 eV | 0 | 1962 | Brookhaven (Lederman, Schwartz, Steinberger) |
| `nu-tau` | Tau-Neutrino | ν<sub>τ</sub> | Lepton | 3 | kleiner als 1 eV | 0 | 2000 | Fermilab (DONUT) |
| `photon` | Photon | γ | Boson | | 0 | 0 | 1905 | Einstein (Lichtquanten); bestätigt 1923 durch Compton |
| `gluon` | Gluon | g | Boson | | 0 | 0 | 1979 | DESY, Hamburg (PETRA) |
| `w` | W-Boson | W± | Boson | | 80,36 GeV | ±1 | 1983 | CERN (UA1, UA2) |
| `z` | Z-Boson | Z⁰ | Boson | | 91,19 GeV | 0 | 1983 | CERN (UA1, UA2) |
| `higgs` | Higgs-Boson | H | Higgs | | 125,1 GeV | 0 | 2012 | CERN (ATLAS, CMS) |

Weitere Angaben für die Steckbriefe:

- Kraft, die auf das Teilchen wirkt: Quarks spüren alle vier. Geladene Leptonen spüren die
  elektromagnetische, die schwache und die Gravitation. Neutrinos spüren nur die schwache und die
  Gravitation.
- Gluonen tragen Farbladung, es gibt acht Sorten.
- Myon: mittlere Lebensdauer 2,2 Mikrosekunden. Tauon: 2,9 × 10⁻¹³ s.
- Higgs-Boson: Lebensdauer rund 1,6 × 10⁻²² s. Zerfälle: zwei Bottom-Quarks 58 %, zwei W 21 %,
  zwei Gluonen 8 %, zwei Tauonen 6 %, zwei Z 2,6 %, zwei Photonen 0,23 %. Entdeckt wurde es in den
  Kanälen zwei Photonen und zwei Z.
- Freies Neutron: mittlere Lebensdauer rund 880 s, also knapp 15 Minuten.
- Zu jedem Quark und Lepton gibt es ein Antiteilchen mit entgegengesetzter Ladung.
- Von der Sonne treffen rund 60 Milliarden Neutrinos pro Sekunde auf jeden Quadratzentimeter der
  Erde.

- Was die Kraftteilchen selbst spüren: das Photon nur die Gravitation, das Gluon die starke Kraft
  und die Gravitation, das W-Boson die elektromagnetische, die schwache und die Gravitation, das
  Z-Boson und das Higgs-Boson die schwache und die Gravitation.
- Was sie übertragen: Photon die elektromagnetische Kraft, Gluon die starke, W und Z die schwache.
  Das Higgs-Boson überträgt keine der vier Kräfte.

Zusammengesetzte Teilchen (sie spüren alle vier Kräfte):

| Teilchen | Aufbau | Masse | Ladung | Spin | Entdeckt | Ort, Personen |
|---|---|---|---|---|---|---|
| Proton | u u d | 938,272 MeV | +1 | 1/2 | 1919 | Manchester (Ernest Rutherford) |
| Neutron | u d d | 939,565 MeV | 0 | 1/2 | 1932 | Cambridge (James Chadwick) |
| Pion π⁺ | u und Anti-d | 139,6 MeV | +1 | 0 | 1947 | Bristol (Powell, Lattes, Occhialini) |
| Pion π⁰ | Mischung aus u-Anti-u und d-Anti-d | 135,0 MeV | 0 | 0 | 1950 | Berkeley |
| Kaon K⁺ | u und Anti-s | 493,7 MeV | +1 | 0 | 1947 | Manchester (Rochester, Butler) |
| J/ψ | c und Anti-c | 3096,9 MeV | 0 | 1 | 1974 | SLAC (Richter) und Brookhaven (Ting) |

## Die vier Kräfte

Die relativen Stärken sind Grössenordnungen. Sie hängen von Abstand und Energie ab.

| Kraft | relative Stärke | Reichweite | Überträger | wirkt auf |
|---|---|---|---|---|
| starke Kraft | 1 | rund 10⁻¹⁵ m | Gluonen | Farbladung (Quarks, Gluonen) |
| elektromagnetische Kraft | 10⁻² | unbegrenzt | Photon | elektrische Ladung |
| schwache Kraft | 10⁻⁶ | rund 10⁻¹⁸ m | W und Z | alle Quarks und Leptonen |
| Gravitation | 10⁻³⁸ | unbegrenzt | Graviton (hypothetisch) | Masse und Energie |

- Zwischen zwei Protonen ist die Gravitation rund 10³⁶-mal schwächer als die elektrische
  Abstossung.
- Die Kraft zwischen zwei Quarks nimmt mit dem Abstand nicht ab. Die Spannung der Flussröhre
  beträgt rund 1 GeV pro Femtometer.
- Die Gravitation gehört nicht zum Standardmodell.

## Wasserstoff und Atombau

- Energie der Zustände: $E_n = -13{,}6\,\mathrm{eV}/n^2$. Bahnradius im Bohr-Modell: $r_n = n^2 a_0$.
- Balmer-Linien (Übergänge nach $n = 2$): von 3: 656,3 nm (rot), von 4: 486,1 nm (blaugrün),
  von 5: 434,0 nm (violett), von 6: 410,2 nm (violett).
- Lyman-Alpha (2 nach 1): 121,6 nm, ultraviolett.
- Wellenlänge aus Energie: $\lambda = hc/\Delta E$.
- Eine Schale mit der Hauptquantenzahl $n$ fasst $2n^2$ Elektronen.
- Verhältnis Ladung zu Masse beim Elektron: 1,759 × 10¹¹ C/kg.
- Weitere Spektrallinien: Natrium 589,0 und 589,6 nm. Helium 447,1, 501,6, 587,6 und 667,8 nm.

Rutherford-Streuung:

- Alphateilchen aus Radium mit rund 5 MeV auf Goldfolie von rund 0,4 µm Dicke.
- Geiger und Marsden 1909: etwa eines von 8000 Alphateilchen wird um mehr als 90 Grad abgelenkt.
- Streuformel: Die Häufigkeit ist proportional zu $1/\sin^4(\theta/2)$.
- Kleinster Abstand bei zentralem Stoss mit 5 MeV auf Gold (Kernladungszahl 79): 45 fm.

## Moleküle und Bindungen

| Molekül | Gestalt | Bindungslänge | Winkel |
|---|---|---|---|
| H₂ | linear | 74 pm | |
| O₂ | linear | 121 pm | |
| N₂ | linear | 110 pm | |
| H₂O | gewinkelt | O–H 96 pm | 104,5° |
| CO₂ | linear | C=O 116 pm | 180° |
| NH₃ | Pyramide | N–H 101 pm | 107° |
| CH₄ | Tetraeder | C–H 109 pm | 109,5° |

- Kochsalz (NaCl): Würfelgitter, Kantenlänge der Elementarzelle 564 pm.
- Diamant: C–C 154 pm. Benzol: C–C 139 pm.
- Bindungsenergie H–H: 4,52 eV (436 kJ/mol).
- Morse-Potential für H₂: Tiefe 4,75 eV, Gleichgewichtsabstand 74 pm, Breitenparameter 19,4 pro nm.
- Lennard-Jones-Potential für Argon: Tiefe 0,0104 eV, $\sigma$ = 340 pm, Minimum bei 382 pm.
- Typische Stärken: kovalente Bindung 2 bis 10 eV, Wasserstoffbrücke rund 0,2 eV, Van-der-Waals
  0,005 bis 0,05 eV.
- Elektronegativität nach Pauling: Na 0,93, Cl 3,16, H 2,20, O 3,44, C 2,55.
- Typische Geschwindigkeit von Stickstoffmolekülen bei 20 °C (quadratisches Mittel): rund 510 m/s.
- 118 Elemente sind bekannt, rund 90 kommen in der Natur vor.

## Quantenmechanik

- Energie eines Lichtquants: $E = hf$. Materiewelle: $\lambda = h/p$.
- Unschärferelation: $\Delta x \cdot \Delta p \ge \hbar/2$.
- Ein Elektron mit 100 eV Bewegungsenergie hat eine Wellenlänge von 0,123 nm.
- Auflösungsgrenze eines Lichtmikroskops: rund 200 nm.

## Atomkern

- Bindungsenergie pro Nukleon: Deuterium 1,1 MeV, Helium-4 7,07 MeV, Eisen-56 8,790 MeV,
  Nickel-62 8,795 MeV (das Maximum aller Kerne), Uran-238 7,57 MeV. Gerundet haben Eisen-56 und
  Nickel-62 beide 8,79 MeV.
- Halbwertszeiten: Kohlenstoff-14 5700 ± 30 Jahre (NNDC/ENSDF; der ältere Libby-Cambridge-Wert 5730 ist überholt), Uran-238 4,47 Milliarden Jahre, Uran-235 704
  Millionen Jahre, Radon-222 3,8 Tage, Iod-131 8 Tage, Tritium 12,3 Jahre.
- Betazerfall: Neutron wird zu Proton, Elektron und Antineutrino. Auf Quark-Ebene: Ein Down-Quark
  wird über ein W-Boson zu einem Up-Quark.
- Fusion: Deuterium und Tritium ergeben Helium-4 (3,5 MeV) und ein Neutron (14,1 MeV), zusammen
  17,6 MeV.
- Sonne: Vier Protonen werden zu einem Helium-4-Kern, dabei werden 26,7 MeV frei.
- Spaltung von Uran-235: rund 200 MeV pro Kern.
- Chemische Reaktionen setzen pro Atom einige eV frei, Kernreaktionen einige Millionen eV.

## Felder und Higgs

- Das Higgs-Feld hat überall den Wert 246 GeV.
- Ein Teilchen ist umso schwerer, je stärker es an das Higgs-Feld koppelt.
- Casimir-Effekt: 1948 vorhergesagt, 1997 genau gemessen (Lamoreaux).
- Lamb-Verschiebung: 1947 gemessen.

## Messen

- Large Hadron Collider (LHC), CERN bei Genf: Ring mit 27 km Umfang, Protonen mit 13,6 TeV
  Kollisionsenergie (2022 bis Ende Juni 2026), 40 Millionen Strahlkreuzungen pro Sekunde, Magnete
  mit 8,3 Tesla bei 1,9 Kelvin. Ein Paket umrundet den Ring 11'245-mal pro Sekunde. Seit Juli 2026
  ruht der Betrieb für den Umbau (Long Shutdown 3).
- Entdeckungsschwelle in der Teilchenphysik: fünf Standardabweichungen. Ein Zufallsergebnis dieser
  Grösse tritt mit einer Wahrscheinlichkeit von rund 1 zu 3,5 Millionen auf.
- Rastertunnelmikroskop: 1981, Gerd Binnig und Heinrich Rohrer, IBM Rüschlikon bei Zürich.
  Nobelpreis 1986. Auflösung seitlich rund 0,1 nm.
- Schichten eines Detektors von innen nach aussen: Spurdetektor, elektromagnetisches Kalorimeter,
  Hadron-Kalorimeter, Myonkammern.

| Teilchen | Spurdetektor | elektromagn. Kalorimeter | Hadron-Kalorimeter | Myonkammern |
|---|---|---|---|---|
| Elektron | Spur | gestoppt | | |
| Photon | keine Spur | gestoppt | | |
| Proton, geladenes Pion | Spur | etwas Energie | gestoppt | |
| Neutron | keine Spur | | gestoppt | |
| Myon | Spur | wenig Energie | wenig Energie | Spur |
| Neutrino | nichts, erkennbar nur als fehlende Energie | | | |

Spuren in der Nebelkammer: Alphateilchen kurz, dick und gerade (wenige Zentimeter). Elektronen
dünn und verschlungen. Myonen dünn, lang und gerade.

## Offene Fragen (Stand 2026)

- Zusammensetzung des Universums: gewöhnliche Materie rund 5 %, dunkle Materie rund 27 %, dunkle
  Energie rund 68 %.
- Neutrinos haben Masse (Oszillationen, nachgewiesen 1998), das Standardmodell sagte null voraus.
- Auf rund eine Milliarde Teilchen-Antiteilchen-Paare im frühen Universum kam ein überzähliges
  Materieteilchen.
- Der Ausbau des LHC zu höherer Kollisionsrate (High-Luminosity LHC) läuft seit Juli 2026 und soll
  im Juni 2030 in Betrieb gehen (Quelle: CERN, Zeitplan für Long Shutdown 3).

## Zeitstrahl

Spalten: Jahr, Ereignis, Personen, Thema, Verweis (Kapitel/Abschnitt). Themen: `atom`, `quanten`,
`kern`, `teilchen`, `messen`.

| Jahr | Ereignis | Personen | Thema | Verweis |
|---|---|---|---|---|
| −400 | Idee unteilbarer Teilchen: «atomos» | Leukipp, Demokrit | atom | atommodelle/dalton |
| 1803 | Atomhypothese erklärt feste Mengenverhältnisse | John Dalton | atom | atommodelle/dalton |
| 1814 | Dunkle Linien im Sonnenspektrum | Joseph von Fraunhofer | messen | messen/spektren |
| 1859 | Spektralanalyse: jedes Element hat eigene Linien | Kirchhoff, Bunsen | messen | messen/spektren |
| 1869 | Periodensystem der Elemente | Dmitri Mendelejew | atom | atommodelle/schalen |
| 1896 | Radioaktivität entdeckt | Henri Becquerel | kern | atomkern/radioaktivitaet |
| 1897 | Elektron entdeckt | J. J. Thomson | teilchen | atommodelle/thomson |
| 1898 | Polonium und Radium entdeckt | Marie und Pierre Curie | kern | atomkern/radioaktivitaet |
| 1900 | Energie kommt in Portionen | Max Planck | quanten | quantenmechanik/quanten |
| 1905 | Lichtquanten erklären den Photoeffekt | Albert Einstein | quanten | quantenmechanik/quanten |
| 1908 | Brownsche Bewegung vermessen: Atome sind real | Einstein, Jean Perrin | atom | stoffe/temperatur |
| 1909 | Alphateilchen prallen von Goldfolie zurück | Geiger, Marsden | atom | atommodelle/rutherford |
| 1911 | Kernmodell des Atoms | Ernest Rutherford | atom | atommodelle/rutherford |
| 1911 | Nebelkammer macht Teilchenspuren sichtbar | C. T. R. Wilson | messen | messen/nebelkammer |
| 1912 | Röntgenbeugung zeigt das Kristallgitter | Max von Laue | messen | stoffe/kristalle |
| 1913 | Bohrsches Atommodell | Niels Bohr | atom | atommodelle/bohr |
| 1919 | Proton als Baustein der Kerne erkannt | Ernest Rutherford | kern | atomkern/nukleonen |
| 1922 | Silberatome spalten sich im Magnetfeld auf (als Spin gedeutet erst einige Jahre später) | Stern, Gerlach | quanten | quantenmechanik/spin |
| 1924 | Materie hat Wellennatur | Louis de Broglie | quanten | quantenmechanik/materiewellen |
| 1925 | Ausschlussprinzip | Wolfgang Pauli | quanten | quantenmechanik/spin |
| 1926 | Wellengleichung und Wahrscheinlichkeitsdeutung | Schrödinger, Born | quanten | atommodelle/orbitale |
| 1927 | Unschärferelation | Werner Heisenberg | quanten | quantenmechanik/unschaerfe |
| 1927 | Elektronen werden am Kristall gebeugt | Davisson, Germer | quanten | quantenmechanik/materiewellen |
| 1928 | Gleichung für das Elektron; Dirac deutet 1931 Lösungen als Anti-Elektron | Paul Dirac | teilchen | standardmodell/antimaterie |
| 1930 | Neutrino vorgeschlagen | Wolfgang Pauli | teilchen | standardmodell/leptonen |
| 1932 | Neutron entdeckt | James Chadwick | kern | atomkern/nukleonen |
| 1932 | Positron entdeckt | Carl Anderson | teilchen | standardmodell/antimaterie |
| 1932 | Zyklotron beschleunigt Protonen auf über 1 MeV | Ernest Lawrence | messen | messen/beschleuniger |
| 1935 | Theorie der Kernkraft | Hideki Yukawa | kern | atomkern/kernkraft |
| 1936 | Myon entdeckt | Anderson, Neddermeyer | teilchen | standardmodell/leptonen |
| 1938 | Kernspaltung | Hahn, Strassmann, Meitner, Frisch | kern | atomkern/spaltung-fusion |
| 1947 | Pion entdeckt | Powell, Lattes, Occhialini | teilchen | standardmodell/hadronen |
| 1948 | Quantenelektrodynamik | Feynman, Schwinger, Tomonaga | teilchen | kraefte/elektromagnetismus |
| 1952 | Blasenkammer | Donald Glaser | messen | messen/nebelkammer |
| 1956 | Neutrino nachgewiesen | Cowan, Reines | teilchen | standardmodell/leptonen |
| 1961 | Doppelspaltversuch mit Elektronen | Claus Jönsson | quanten | quantenmechanik/doppelspalt |
| 1964 | Quarkmodell | Gell-Mann, Zweig | teilchen | standardmodell/quarks |
| 1964 | Higgs-Mechanismus | Higgs, Englert, Brout | teilchen | quantenfelder/higgs |
| 1967 | Elektroschwache Theorie | Weinberg, Salam, Glashow | teilchen | kraefte/vereinheitlichung |
| 1968 | Quarks im Proton nachgewiesen | SLAC | teilchen | standardmodell/quarks |
| 1973 | Asymptotische Freiheit der starken Kraft | Gross, Wilczek, Politzer | teilchen | kraefte/starke-kraft |
| 1974 | Charm-Quark (J/ψ) | Richter, Ting | teilchen | standardmodell/generationen |
| 1975 | Tauon entdeckt | Martin Perl | teilchen | standardmodell/leptonen |
| 1977 | Bottom-Quark | Leon Lederman | teilchen | standardmodell/generationen |
| 1979 | Gluon nachgewiesen | DESY | teilchen | kraefte/starke-kraft |
| 1981 | Rastertunnelmikroskop | Binnig, Rohrer | messen | messen/rastertunnel |
| 1983 | W- und Z-Boson | CERN (Rubbia, van der Meer) | teilchen | kraefte/schwache-kraft |
| 1995 | Top-Quark | Fermilab | teilchen | standardmodell/generationen |
| 1998 | Neutrinos haben Masse | Super-Kamiokande | teilchen | offene-fragen/neutrinomassen |
| 2000 | Tau-Neutrino | Fermilab (DONUT) | teilchen | standardmodell/leptonen |
| 2012 | Higgs-Boson | CERN (ATLAS, CMS) | teilchen | quantenfelder/entdeckung |

## Weitere geprüfte Werte

Paket 17 hat Zahlen nachgeprüft, die in Texten und Szenen stehen, aber oben fehlten. Quelle in
Klammern; «gerechnet» heisst: aus Werten dieses Blatts abgeleitet.

Konstanten und Rechenhilfen:

- Gravitationskonstante $G$ = 6,674 × 10⁻¹¹ m³/(kg s²) (CODATA 2022).
- Planck-Länge $\ell_P = \sqrt{\hbar G/c^3}$ = 1,616 × 10⁻³⁵ m (CODATA 2022).
- $\hbar c$ = 197,327 MeV fm (CODATA 2022).
- $k_B T$ bei 20 °C: 0,025 eV (gerechnet).
- Zwischen zwei Protonen im Abstand 1 fm: elektrische Abstossung rund 230 N, Gravitation rund
  2 × 10⁻³⁴ N (gerechnet).
- Proton zu Elektron 1836,15, Top-Quark zu Elektron rund 340'000, Top-Quark zu Proton rund 184,
  Higgs-Boson zu Proton rund 133 (gerechnet).

Atome und Kerne:

- Kernladungszahlen: Wasserstoff 1, Helium 2, Kohlenstoff 6, Sauerstoff 8, Natrium 11,
  Aluminium 13, Chlor 17, Argon 18, Eisen 26, Krypton 36, Silber 47, Barium 56, Gold 79,
  Uran 92 (Periodensystem). Gold hat ein einziges stabiles Isotop, Gold-197 (A = 197).
- Eine Spaltung von Uran-235 nach Einfang eines Neutrons kann Barium-141, Krypton-92 und drei
  Neutronen ergeben (Lehrbuchbeispiel; Massen- und Ladungszahlen gehen auf).
- Tröpfchenformel, ein üblicher Satz Koeffizienten: $a_V$ = 15,75, $a_S$ = 17,8, $a_C$ = 0,711,
  $a_A$ = 23,7 MeV (Lehrbuchwerte, je nach Anpassung leicht verschieden).
- Reichweite der Kernkraft rund $\hbar/(m_\pi c)$ = 1,4 fm; nach rund 2 fm ist sie abgeklungen
  (gerechnet).
- Urknall: Wasserstoff und Helium entstanden im Massenverhältnis rund drei zu eins
  (Helium-Massenanteil rund 0,25; PDG 2026, Review «Big-Bang Nucleosynthesis»).

Stoffe und Licht:

- Luft (trocken), Anteile der Moleküle: Stickstoff 78 %, Sauerstoff 21 %, Argon 1 %.
- Graphit: C–C 142 pm in der Schicht, 335 pm zwischen den Schichten.
- Austrittsarbeit: Natrium rund 2,3 eV, Zink rund 4,3 eV (Handbook of Chemistry and Physics;
  gemessene Werte schwanken mit der Oberfläche um einige Zehntel eV).
- Fussball (Grösse 5): 410 bis 450 g, Rechenwert 0,43 kg (IFAB, Spielregeln, Regel 2).
- Auflösung eines Lichtmikroskops: $d \approx \lambda/(2\,\mathrm{NA})$ nach Abbe, mit der
  numerischen Apertur NA bis rund 1, also rund $\lambda/2$ (Lehrbuch).
- Grenze zwischen Ultraviolett und Röntgenlicht: rund 10 nm. Die Grenze ist eine Vereinbarung,
  die Bereiche überlappen (ISO 21348 setzt sie bei 10 nm; Tabelle nicht online eingesehen).
- Rastertunnelmikroskop: Ein Zehntel Nanometer mehr Abstand senkt den Strom auf rund ein Zehntel,
  also $\kappa = \ln 10/(0{,}2\,\mathrm{nm})$ = 11,5 pro nm. Das passt zu einer Austrittsarbeit
  von rund 5 eV: $\kappa = \sqrt{2 m_e \cdot 5\,\mathrm{eV}}/\hbar$ = 11,5 pro nm (gerechnet).

Felder und Teilchenphysik:

- Masse aus der Kopplung an das Higgs-Feld: Für Quarks und geladene Leptonen gilt
  $mc^2 = y\,v/\sqrt2$ mit $v$ = 246 GeV; das Top-Quark hat $y \approx 1$, das Elektron
  $y \approx 3 \times 10^{-6}$. W und Z erhalten ihre Masse ebenfalls über das Higgs-Feld:
  $m_W c^2 = g v/2$, $m_Z c^2 = \sqrt{g^2 + g'^2}\,v/2$ (PDG 2026, Review «Higgs Bosons: Theory
  and Searches» und «Electroweak Model»).
- Auflösung der Beschleuniger (Stand 2026): Grössenordnung 10⁻¹⁹ m. Gerechnet als
  $\hbar c/E$ mit Stossenergien einzelner Quarks und Gluonen von einigen TeV am LHC; die genauen
  Grenzen hängen von der Messung ab.
- Das Standardmodell hat rund 20 freie Parameter (19 ohne Neutrinomassen).
- Higgs-Boson, übrige Zerfälle (Charm-Quarks, Z und Photon, zwei Myonen und andere): zusammen
  rund 4 % (gerechnet als Rest der Liste oben).
