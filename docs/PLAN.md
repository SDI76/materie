# Gesamtplan

Stand: 18. November 2026

## Ziel

Eine interaktive Lernseite über die Beschaffenheit der Materie. Wer sie durcharbeitet, versteht:

- woraus Stoffe, Moleküle, Atome, Kerne und Elementarteilchen bestehen,
- welche Kräfte dort wirken und wie stark sie sind,
- wie die Grössen und Massen zueinander stehen,
- wie Menschen auf die Modelle gekommen sind und wie die Teilchen entdeckt wurden,
- wie man etwas misst, das man nicht sehen kann.

Die Visualisierung ist der Kern der Seite und muss herausragend sein.

## Entscheidungen

Diese Punkte sind mit Stefan geklärt und gelten für alle Pakete.

| Thema | Entscheidung |
|---|---|
| Technik | Vite, Three.js (WebGL2), ohne Framework. Formeln mit KaTeX, Texte in Markdown. Kein WebGPU. |
| Sprache | Deutsch, Schweizer Schreibweise. |
| Looks | Drei Looks, global umschaltbar: Nebula, Sternenstaub, Hologramm. Start mit Hologramm. |
| Niveau | Globaler Umschalter «Anschaulich» und «Physik». Physik zeigt zusätzlich Formeln und Herleitungen. |
| Zugänge | Ein Inhalt, drei Zugänge: Skalenkarte (Startseite), geführter Pfad, historischer Zeitstrahl. |
| Extras | Interaktive Experimente, Glossar, Teilchen-Steckbriefe. Kein Quiz, kein Lernfortschritt. |
| Unity/Unreal | Verworfen. Die Seite bleibt im Browser. |

Annahme, noch nicht ausdrücklich bestätigt: «Niveau 1 und 3» ist als Umschalter umgesetzt, bei dem
«Physik» den anschaulichen Text ergänzt und nicht ersetzt.

## Inhalt: elf Kapitel

1. Grössenordnungen
2. Stoffe und Moleküle
3. Chemische Bindung
4. Atommodelle
5. Quantenmechanik
6. Atomkern
7. Standardmodell
8. Die vier Kräfte
9. Quantenfelder und Higgs
10. Messen und Entdecken
11. Offene Fragen

Sechs Experimente zum Bedienen: Rutherford-Streuung und Wasserstoff-Spektrum (Kapitel 4),
Bindungspotential (Kapitel 3), Doppelspalt (Kapitel 5), Nebelkammer und Kollision im Detektor
(Kapitel 10).

## Stand des Codes

Fundament, Probekapitel und Baukasten-Ergänzung sind gebaut und abgenommen (Pakete 01 bis 04
und 18). Die Verträge stehen in `ARCHITEKTUR.md`.

- `index.html`, `src/style.css`: Kopfzeile mit Schriftzug, Navigation (Karte, Pfad, Zeitstrahl,
  Glossar) und den Umschaltern für Look und Niveau. Tokens pro Look inklusive Farbschlüssel.
- `src/main.js`: Router (Hash-Routen), globaler Zustand Look und Niveau mit `localStorage`.
- `src/stage.js`: Renderer, Kamera, Steuerung, Bloom, Bildschleife; hängt Szenen ein und aus.
  Im Entwicklungsmodus als `window.__stage` erreichbar, mit `tick(ms)` zum Rendern von Hand.
- `src/looks.js`: Look-Tabelle mit Hintergrund, Standard-Bloom, Pixelverhältnis und Farben.
- `src/ui.js`: DOM-Helfer `h`, `choice`, `de`.
- `src/kit/`: Look-Baukasten mit Bausteinen (`body`, `point`, `cloud`, `line`, `surface`,
  `label`), Szenen-Helfer `defineScene` und Bedienelementen (`controls.js`).
- `src/views/`: Pfad, Kapitelseite und Labor (`#/labor`, zeigt jeden Baustein in jedem Look) sind
  fertig. Karte, Zeitstrahl und Glossar sind Platzhalter bis zu den Paketen 05, 15 und 16.
- `src/content/`: `index.js` sammelt Kapitel, Abschnitte, Szenen und Glossare per
  `import.meta.glob`, `render.js` setzt Markdown mit Formeln, Blöcken und Glossar-Verweisen um.
  `particles.json` und `timeline.json` sind gefüllt. Elf Kapitel unter `chapters/`; nur
  `04-atommodelle` ist fertig (sechs Abschnitte) und dient als Muster. Die übrigen haben eine
  `chapter.json` ohne Abschnitte.
- `src/scenes/orbital/`: die Orbital-Szene mit eigenen Shadern pro Look. Sie ist abgestimmt und
  wird nicht mehr verändert.
- `src/physics/`: Konstanten, Wellenfunktionen (JavaScript und GLSL), Wellenlänge zu Farbe.
- `scripts/check-content.js`: Inhaltsprüfung (`npm run check`). Stand: 0 Fehler, 43 Warnungen für
  die noch fehlenden Abschnitte der anderen Kapitel.

Das Kapitel 04 ist der Massstab für Ton, Tiefe und Optik: Stefan hat es so abgenommen.

## Arbeitspakete

| Nr | Paket | Braucht | Modell | Status |
|---|---|---|---|---|
| 01 | [Gerüst](pakete/01-geruest.md) | Studie | Opus | abgenommen |
| 02 | [Look-Baukasten](pakete/02-look-baukasten.md) | 01 | Opus | abgenommen |
| 03 | [Inhaltssystem und Daten](pakete/03-inhaltssystem.md) | 01 | Sonnet | abgenommen |
| 04 | [Kapitel 4: Atommodelle](pakete/04-kapitel-atommodelle.md) (Probekapitel) | 02, 03 | Opus | abgenommen |
| 05 | [Skalenkarte und Kapitel 1](pakete/05-skalenkarte.md) | 04 abgenommen, 18 | Opus | abgenommen |
| 06 | [Kapitel 2: Stoffe und Moleküle](pakete/06-kapitel-stoffe.md) | 04 abgenommen, 18 | Opus | abgenommen |
| 07 | [Kapitel 3: Chemische Bindung](pakete/07-kapitel-bindung.md) | 04 abgenommen, 18 | Opus | abgenommen |
| 08 | [Kapitel 5: Quantenmechanik](pakete/08-kapitel-quantenmechanik.md) | 04 abgenommen, 18 | Opus | abgenommen |
| 09 | [Kapitel 6: Atomkern](pakete/09-kapitel-atomkern.md) | 04 abgenommen, 18 | Opus | abgenommen |
| 10 | [Kapitel 7: Standardmodell](pakete/10-kapitel-standardmodell.md) | 04 abgenommen, 18 | Opus | abgenommen |
| 11 | [Kapitel 8: Die vier Kräfte](pakete/11-kapitel-kraefte.md) | 04 abgenommen, 18 | Opus | abgenommen |
| 12 | [Kapitel 9: Quantenfelder und Higgs](pakete/12-kapitel-quantenfelder.md) | 04 abgenommen, 18 | Opus | abgenommen |
| 13 | [Kapitel 10: Messen und Entdecken](pakete/13-kapitel-messen.md) | 04 abgenommen, 18 | Opus | abgenommen |
| 14 | [Kapitel 11: Offene Fragen](pakete/14-kapitel-offene-fragen.md) | 04 abgenommen, 18 | Sonnet | abgenommen |
| 15 | [Zeitstrahl](pakete/15-zeitstrahl.md) | 03 | Sonnet | abgenommen |
| 16 | [Glossar und Steckbriefe](pakete/16-glossar-steckbriefe.md) | 03 | Sonnet | abgenommen |
| 17 | [Feinschliff und Faktencheck](pakete/17-feinschliff.md) | alle | Opus | abgenommen |
| 18 | [Baukasten-Ergänzung](pakete/18-baukasten-ergaenzung.md) | 04 abgenommen | Opus | abgenommen |

Status-Werte: `offen`, `in Arbeit`, `gebaut` (Abnahmepunkte vom Umsetzer geprüft), `abgenommen`
(von Stefan oder von der Hauptsitzung gesichtet, siehe unten).

Zur Spalte «Modell»: Opus für alles mit Shadern, 3D-Szenen und Simulationen. Sonnet genügt für
Daten, Textseiten und DOM-Ansichten. Sichtprüfung der visuellen Pakete durch die Hauptsitzung
oder Stefan, weil Bildqualität sich nicht aus dem Code ablesen lässt.

## Reihenfolge

1. **Fundament, nacheinander:** 01, dann 02 und 03. Die beiden letzten fassen verschiedene Dateien
   an und können parallel laufen.
2. **Probekapitel:** 04. Danach schaut Stefan Ton, Tiefe und Optik an. Was er ändern will, fliesst
   in `INHALT.md` und `DESIGN.md` ein, bevor weitere Kapitel entstehen.
3. **Baukasten-Ergänzung:** 18, sobald Stefan das Probekapitel abgenommen hat.
4. **Kapitel, nacheinander:** 05 bis 14, zuerst 05 (die neue Startseite). Jedes Kapitel lebt in
   einem eigenen Ordner (`src/content/chapters/NN-name/`) und fasst keine gemeinsamen Dateien an.
   Vom Code her könnten sie parallel laufen, beim Prüfen im Browser stören sie sich aber (siehe
   «Offene Punkte»). Danach 15 und 16.
5. **Abschluss:** 17.

## Die Hauptsitzung: übergeben und abnehmen

Eine Sitzung führt durch die Pakete. Sie baut nicht selbst, sondern übergibt jedes Paket an einen
Subagenten mit dem Modell aus der Tabelle und nimmt das Ergebnis ab. Pro Paket:

1. **Vorbereiten:** Prüfen, dass der Entwicklungsserver auf Port 5173 antwortet, sonst starten
   (ein Subagent kann das nicht). Den Projektordner ohne `node_modules` als Sicherung kopieren
   oder, sobald es ein Git-Repository gibt, den Stand committen.
2. **Übergeben:** mit dem Auftrag aus dem nächsten Abschnitt. Dazu sagen: nur die Dateien des
   Pakets anfassen, `.claude/launch.json` nicht ändern, keinen zweiten Server starten, den Build
   in einen Ordner ausserhalb des Projekts schreiben.
3. **Abnehmen:** Der Bericht des Subagenten ist eine Behauptung, kein Beleg. Die Hauptsitzung
   prüft selbst:
   - `npm run check` und `npm run build`.
   - Jeden Text gegen die Tabelle im Paket und jede Zahl gegen `FAKTEN.md`. Erster Satz knüpft an,
     Grundtext stimmt ohne Physik-Block, Fehlvorstellungen aus `INHALT.md` sind ausgeräumt.
   - Jede Szene im Browser in allen drei Looks, nach dem Qualitätsmassstab in `DESIGN.md` und im
     Vergleich mit Kapitel 04. Vorgehen in `KAPITEL-VORLAGE.md`, Abschnitt «Prüfen im Browser».
     Besonders hinsehen: ausgebrannte helle Stellen, Szene hinter Kopfzeile oder Textpanel,
     Bedienelemente ausserhalb des sichtbaren Bereichs, ein Look, der nur umgefärbt ist.
   - Jedes Experiment einmal bedienen und die Messwerte gegen die Physik halten.
   - Durch das Kapitel klicken und Look wechseln: Konsole leer, `renderer.info.memory` stabil.
4. **Nachbessern:** Kleinigkeiten behebt die Hauptsitzung selbst. Genügt eine Szene dem
   Qualitätsmassstab nicht, geht sie mit einer genauen Beschreibung des Mangels zurück an den
   Subagenten.
5. **Lernen:** Was sich für alle Kapitel als Regel erweist, kommt in `KAPITEL-VORLAGE.md`,
   `INHALT.md` oder `DESIGN.md`, bevor das nächste Paket startet.
6. **Status** auf `abgenommen` setzen, Offenes unter «Offene Punkte» eintragen.

Anhalten und Stefan fragen: wenn ein Paket etwas verlangt, das den Entscheidungen oben
widerspricht, wenn eine Szene auch nach zwei Runden nicht genügt, oder wenn ein Fakt in
`FAKTEN.md` falsch scheint.

**Zwei feste Haltepunkte für eine Sichtprüfung von aussen:** nach der Abnahme von Paket 05 und
vor dem Start von Paket 17. Die Hauptsitzung committet, meldet «Bereit für die Sichtprüfung» mit
einer Liste der Abschnitte und wartet, bis Stefan sie weiterschickt. Was die Sichtprüfung
bemängelt, steht danach unter «Offene Punkte» mit dem Vermerk «Sichtprüfung».

## Ein Paket übergeben

Für einen Subagenten oder eine neue Sitzung genügt dieser Auftrag:

> Lies `CLAUDE.md` und `docs/PLAN.md`. Setze das Arbeitspaket `docs/pakete/NN-name.md` vollständig
> um und halte dich an die dort genannten Dokumente. Prüfe jeden Abnahmepunkt. Führe den Status in
> `docs/PLAN.md` nach und berichte, was geprüft ist und was nicht.

Laufen doch einmal mehrere Pakete gleichzeitig, bekommt jeder Agent die ausdrückliche Anweisung,
nur seine Dateien anzufassen, und höchstens einer prüft im Browser.

## Offene Punkte

- Das Projekt ist seit dem 18. November 2026 ein Git-Repository (Zweig `main`, `.gitignore` für
  `node_modules` und `dist`). Die Hauptsitzung committet vor dem ersten Paket den Ausgangsstand
  und danach jedes abgenommene Paket einzeln, damit sich Pakete prüfen und zurückrollen lassen.
  Kein Push.
- Schriften laden derzeit von Google Fonts. Paket 17 bindet sie lokal ein.
- Die Werte in `FAKTEN.md` stammen aus dem Gedächtnis des planenden Modells und sind noch nicht
  gegen Quellen geprüft. Das macht Paket 17. Bis dahin gelten sie für die Kapitel als verbindlich.
- Getestet ist die Seite nur in der Browser-Ansicht der Claude-App auf einem M1 Pro. Andere
  Browser und Mobilgeräte prüft Paket 17.
- Der Composer rendert mit Pixelverhältnis 1, auch wenn der Renderer 1,5 oder 2 hat. Paket 02 hat
  entschieden, dass das so bleibt: Die Bausteine sind scharf genug, und die Orbital-Szene ist
  darauf abgestimmt.
- Bilder pro Sekunde: Bei sichtbarer Browser-Ansicht zeigt das Labor über 100 (M1 Pro, nach
  Paket 18). Die Szenen der Kapitel sind so noch nicht gemessen, das macht Paket 17.
- Der Aufbau einer Szene nach einem Look-Wechsel braucht 7 bis 21 ms und kann einen kurzen Ruckler
  geben. Paket 17 prüft, ob das stört.
- Die Begriffskarte (Glossar-Verweis im Text) funktioniert mit der Maus. Paket 16 hat den Rand in
  Sternenstaub verstärkt. Offen für Paket 17 (in `src/views/chapter.js`): Tastaturfokus mit echtem
  Tab prüfen, `long` anzeigen, Karte verdeckt die folgenden Textzeilen.
- Kapitel-Agenten teilen sich einen einzigen Browser-Tab. Laufen mehrere gleichzeitig, stören sie
  sich beim Prüfen am Bildschirm. Kapitel darum nacheinander bauen oder höchstens eines davon im
  Browser prüfen lassen.
- `scripts/check-content.js` enthält eine Kopie von `slug()` aus `src/content/index.js`, weil es
  ohne Vite läuft. Wer die Regel ändert, ändert beide Stellen.
- Ein Subagent kann den Entwicklungsserver nicht selbst starten. Vor dem Delegieren muss er
  laufen, sonst bleibt die Prüfung im Browser beim planenden Modell.
- Paket 05: Die Glossar-Begriffe «Molekül», «Atomkern» und «Elektronenvolt» standen in Kapitel 1
  und Kapitel 4. Vor Paket 16 hat die Hauptsitzung sie aus Kapitel 4 entfernt; es gilt der
  Eintrag aus Kapitel 1. `npm run check` meldet seither 0 Warnungen.
- Paket 05: Ungeprüft gegen `FAKTEN.md` ist die Massenzahl von Gold, A = 197 (Abschnitt `leere`).
  Paket 17 prüft sie.
- Paket 05: Skala, Anzeige und Regler der Zoom-Szene sind eigenes DOM (`.zoom-*`), nicht aus
  `kit/controls.js`. Die Szene schaltet `stage.controls` und die Hinweiszeile selbst ab. Im Zoom
  blenden manche Stationen früher aus, als das Paket verlangt («etwa anderthalb Zehnerpotenzen»),
  damit sich Wolken nicht überlagern. Kandidaten für den Baukasten: `lengthText` und die
  Helligkeit, die der Grösse im Bild folgt.
- Sichtprüfung Paket 05 (18. November 2026), in der Sichtprüfung behoben: Ein Klick auf eine
  Marke fährt zu einer Ansicht, in der die Station ganz zu sehen ist (`view` in `zoom.js`), statt
  zur Bildbreite gleich der Grösse. Die DNA läuft durch die Bildmitte statt von ihr weg. Haar und
  DNA blenden früher aus und laufen nicht mehr als Linien durch die nächste Station. Helligkeiten
  in Nebula angepasst (Haar, Virus, Wassermolekül, Atomwolke). Dunkler Verlauf hinter der Skala.
  Zwei Textstellen in `massen.md` und `punktfoermig.md`.
- Sichtprüfung Paket 05, offen für Paket 17 (kein Hindernis für die Kapitel 06 bis 14):
  - Das Startbild der Karte ist ihr schwächstes Bild: ein kleiner, schlichter Tropfen, in Nebula
    ein grauer Schleier mit zwei Lichtbögen, die zu Weiss ausbrennen. Der Tropfen braucht mehr
    Gestalt (Lichtbrechung, Glanz), und die Karte sollte näher beginnen (Bildbreite rund 5 mm).
  - Das Haar ist nur in Sternenstaub als Haar erkennbar. In Nebula und Hologramm ist es ein
    Bündel dünner Linien.
  - Hologramm: Füllt die Atomwolke das Bild, liegt eine ihrer waagrechten Schichten genau in
    Blickrichtung und erscheint als heller Strich unter der Kopfzeile.
  - Nebula: Füllt die Atomwolke das Bild, ist sie ein gleichmässiger blauer Schleier ohne
    erkennbar dichtere Mitte.
  - Stationen, die das Bild füllen, laufen auf der Startseite hinter den Einstiegskasten.
  - Nicht von Hand geprüft: Mausrad, Ziehen und die Tab-Reihenfolge der Marken. Geprüft sind
    Pfeiltasten, Klick auf Marken und «Zoom starten» über ausgelöste Ereignisse.
- Paket 06: Die Szene `zustaende` nutzt die CSS-Klasse `k4-hud` aus Kapitel 4, damit die
  Messwerte unter 900 px sichtbar bleiben. Kandidat für eine allgemeine Klasse (Paket 17).
  Kandidaten für den Baukasten: `fit.js` (Objekt im freien Bereich halten), `withBloom` (Bloom pro
  Look für eine Szene), `boxEdges`.
- Paket 07 (Sichtprüfung): In `schwache-bindungen` lenkt eine Hilfskraft die 30 Wassermoleküle
  beim Abkühlen auf die Plätze des Eisgitters; ohne sie entsteht in so kleiner Probe kein
  Sechseckmuster. Der Modell-Hinweis sagt das. Stefan entscheidet, ob das so bleibt.
- Paket 07: Der Text sagt «zehn- bis zweitausendmal schwächer» statt «zwanzig- bis tausendmal»
  aus dem Paket, damit es mit den Bereichen in `FAKTEN.md` stimmt.
- Paket 07: `.scene-ui button` hat keinen Stil für `disabled`; Szenen blenden Knöpfe darum aus.
  Kandidat für Paket 17. Kandidat für den Baukasten: Ziehen in der Ebene (`onDrag`, in
  `03-bindung/scenes/energie.js`).
- Paket 08 (Sichtprüfung): Doppelspalt in Nebula: Die Streifen auf dem Schirm sind bei vielen
  Treffern eher schwach. Spin: Die zwei Flecken sind klein, das Ergebnis fällt im Standbild wenig
  auf. Bei der Detektor-Einstellung zeigt der Doppelspalt eine breite Verteilung statt «zwei
  breiter Streifen» (physikalisch richtig für diese Geometrie, Text sagt das).
- Paket 08: Ungeprüft gegen `FAKTEN.md`: Fussball 0,43 kg, Austrittsarbeit Zink 4,3 eV (aus dem
  Paket), Spaltbreite 0,4 µm (Modellannahme). Paket 17 prüft sie.
  Kandidaten für den Baukasten: `hits.js` (Treffer auf einem Schirm), `plot.js` (flache
  Diagramme pro Look).
- Paket 09 (Sichtprüfung): Nebula-Urankern weich, Tochterkerne im Zerfallsfeld in Sternenstaub
  sehr dunkel, Neutronen in Sternenstaub heben sich wenig von Protonen ab, Bereich «Explosionen»
  in Sternenstaub kaum sichtbar. Ungeprüft gegen `FAKTEN.md`: Kernladungszahlen (nur in Szenen),
  Massenverhältnis Wasserstoff zu Helium «drei zu eins» (aus dem Paket). Kandidaten für den
  Baukasten: `nucleus.js` (dichte Packung eines Kerns), `chart.js` (Diagramm in der Anzeige).
- Paket 10: `.kit-label` hat im Hologramm `text-transform: uppercase` und macht aus Teilchensymbolen
  Grossbuchstaben (u → U, μ → Μ). Kapitel 7 umgeht das mit `scenes/lib/tag.js`. Für Paket 17:
  im Baukasten lösen. Die Hauptsitzung hat in `hadronen` «nur in zwei Kombinationen» zu «fast
  immer» abgeschwächt und Tetra- und Pentaquarks im Modell-Hinweis erwähnt.
  Kandidaten für den Baukasten: `flux.js` (Flussröhre), `tag.js`, `table.js` (Teilchentabelle).
- Paket 11 (Sichtprüfung): Starke Kraft in Nebula: Nach dem Riss sind die zwei Paare weiche
  Leuchtflecken, Quark und Antiquark nur über die Etiketten zu trennen. Übersicht und
  Gravitationsachse füllen bei 1440 × 900 nur einen Teil der Fläche. Die Kräfte haben feste
  Farben (stark `quark`, elektromagnetisch `boson`, schwach `lepton`, Gravitation `neutral`),
  die DESIGN.md noch nicht kennt. Kandidaten für den Baukasten: `field.js` (Feldlinien),
  `drag.js` (Ziehen in der Ebene).
- Paket 12 (Sichtprüfung): `felder` in Nebula eher dunkel; im Hologramm fällt der Abtaststreifen
  des Baukastens auf flachen Flächen (`higgs`, `entdeckung`) stark auf; `masse` in Nebula
  bräunlicher Balken; `entdeckung` in Sternenstaub dunkel. Ungeprüft gegen `FAKTEN.md`:
  $mc^2 = yv/\sqrt2$ und die Aussage, W und Z erhielten ihre Masse vom Higgs-Feld (Paket 17).
  Die rund 4 % Higgs-Zerfälle, die in `FAKTEN.md` fehlen, heissen «übrige Zerfälle».
- Paket 13 (Sichtprüfung): `beschleuniger` in Nebula eher grell, Pakete in Sternenstaub klein;
  Fremdatom in `rastertunnel` in Nebula kaum sichtbar; `detektoren` baut eine Kollision in rund
  50 ms neu auf (möglicher Ruckler, Paket 17). Ungeprüft gegen `FAKTEN.md`: Auflösung λ/2,
  Grenze Ultraviolett/Röntgen 10 nm, κ = 11,5 pro nm (aus der Paketaussage gerechnet).
  Kandidaten für den Baukasten: `stats.js` (Poisson, Signifikanz), `units.js` (`lengthText`).
- Paket 14 (Sichtprüfung): `dunkle-energie` in Sternenstaub: 27 % und 68 % schwer zu
  unterscheiden. `dunkle-materie` in Nebula eher ein weisslicher Fleck. Farben ohne festen
  Schlüssel: Die Neutrino-Sorten nutzen `lepton`, `quark`, `boson`, die Anteile des Universums
  `accent`, `neutral`, `boson`. Das widerspricht der Regel «eine Farbe bedeutet überall
  dasselbe»; DESIGN.md braucht dafür Schlüssel (Paket 17). Ungeprüft: Planck-Länge als
  $\sqrt{\hbar G/c^3}$, LHC-Auflösung rund 10⁻¹⁹ m.
- Paket 15: Die Hauptsitzung hat die Bahnenfarben geändert. Das Paket verlangte `pos`, `neg`,
  `boson`, `quark`, `lepton`; davon sind `pos` = `quark` und `neg` = `lepton` in allen Looks
  gleich. Jetzt: Atom `neg`, Quanten `boson`, Kern `nucleus`, Teilchen `quark`, Messen
  `neutral`. Drei Texte im Zeitstrahl hat sie geschärft (1898, 1913, 1974). Bei 800 × 600
  scrollt der Zeitstrahl auch senkrecht; die Vorgeschichte (Demokrit) liegt links vor 1800 in
  der Scrollfläche, nicht fest im Fenster.
- Paket 16: Der Zeitstrahl-Link im Steckbrief führt auf `#/zeitstrahl`, nicht auf den Eintrag
  (der Zeitstrahl kennt keine Unterrouten). Die Symbole `ν_μ` und `ν_τ` stehen in
  `particles.json` und `FAKTEN.md` mit Unterstrich; besser tiefgestellt (Paket 17). Die
  Hauptsitzung hat den Modell-Hinweis zur Farbladung im Quark-Steckbrief korrigiert.
- Nachbesserung vor Paket 17 (nach der Sichtprüfung): Neue Farbschlüssel `forces`, `flavors`
  und `cosmos` in `looks.js`, `style.css` und DESIGN.md; Kräfte, Neutrino-Sorten und Anteile des
  Universums nutzen sie statt geliehener Teilchenfarben. Behoben: Doppelspalt-Streifen in
  Nebula, Paare nach dem Riss in `starke-kraft` (Nebula), Galaxie in `dunkle-materie` (Nebula),
  Neutronen, Tochterkerne und Bereich «Explosionen» in Sternenstaub, Abtaststreifen von
  `surface` im Hologramm (wirkt auf alle Szenen mit `surface`). Noch offen für Paket 17:
  Doppelspalt-Streifen in Sternenstaub schwach; Doppelspalt «Wellen» im Hologramm bei 800 × 600
  mit 0,24 % ausgebrannten Pixeln (älter als die Nachbesserung); dunkle Materie in
  `dunkle-energie` und die Kurven in `neutrinomassen` in Sternenstaub eher blass; in
  `starke-kraft` (Nebula, 800 × 600) berühren sich die Etiketten eines Paars fast.
- Paket 17 (in drei Teilen: A Fakten und Inhalt, B Technik, C Darstellung): Werte nach PDG 2026
  und CODATA 2022 nachgeführt (Higgs 125,1 GeV, W 80,36 GeV, Strange, Bottom, LHC-Zeitplan).
  Stefan hat vier Korrekturen entschieden: Dirac (Gleichung 1928, Vorhersage 1931),
  Stern-Gerlach (Aufspaltung 1922, als Spin gedeutet erst später), SLAC ohne Energiezahl,
  Kohlenstoff-14 rund 5700 Jahre. Gemeinsame Helfer liegen jetzt in `src/kit/` (parts, fit,
  plot, chart, flux); `07/lib/tag.js` ist durch `keepCase` im Baukasten ersetzt. Noch offen:
  - Nicht geprüft: echtes Safari und Firefox (nur Code gelesen), echte Geräte und Berührung,
    echte Bildraten (nur Rechenzeit pro Bild, alle Szenen unter 10 ms im Median), echtes
    `prefers-reduced-motion` (nur nachgestellt).
  - Punkte behalten ihre Pixelgrösse, wenn `fit`/`place` eine Szene verkleinert; bei 800 px
    drängen sie sich (Sternenstaub: `kristalle`, `radioaktivitaet`, `rastertunnel`, Ausbrand
    ≤ 0,05 %). Lösung im Baukasten (`POINT_SIZE` mit Massstab) braucht eine eigene Prüfrunde,
    weil die Skalenkarte stark skaliert.
  - Kapitel 4 auf dem Telefon: `dalton`, `thomson`, `bohr`, `schalen` liegen teils unter der
    Anzeige und dem Panel (nur `rutherford` ist angepasst).
  - Skalenkarte: Haar in Nebula und Hologramm, helle Schicht der Atomwolke im Hologramm,
    gleichmässiger Schleier der Atomwolke in Nebula.
  - Lookwechsel ruckelt in `detektoren` (Nebula, rund 150 ms) und `zustaende` (Hologramm,
    rund 160 ms): voller Neuaufbau, bräuchte geteilte Geometrie im Baukasten.
  - Die Startseite lädt den Chunk `content` (alle Texte, 72 kB gzip); ihn erst bei Bedarf zu
    laden, verlangt eine Änderung am Vertrag von `content/index.js`.
  - Die 3D-Szenen selbst (drehen, zoomen, Spuren anklicken) gehen nur mit Maus oder Berührung;
    die Zeichenfläche hat keine Beschriftung für Bildschirmleser.
  - Der Build läuft mit `npm run preview`, nicht von `file://` (absolute Pfade; README sagt es).
  - Ungeprüft: «mehr als zehn Stellen» beim magnetischen Moment des Elektrons (Kapitel 11).
    Uneinheitlich, aber kein Widerspruch: Punktteilchen «unter 10⁻¹⁸ m» (Kapitel 1),
    Auflösung der Beschleuniger «rund 10⁻¹⁹ m» (Kapitel 11).
