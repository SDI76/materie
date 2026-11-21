# Gesamtplan

Stand: 20. November 2026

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

Die Pakete 01 bis 20 sind gebaut und abgenommen. Die Pakete 19 und 20 haben nachgebessert, was
die abschliessende Sichtprüfung gefunden hat; die Sichtprüfung danach steht unter «Offene Punkte».
Paket 21 übernimmt, was sie offen gelassen hat. Die Verträge stehen in `ARCHITEKTUR.md`.

- `index.html`, `src/style.css`: Kopfzeile mit Schriftzug, Navigation (Karte, Pfad, Zeitstrahl,
  Glossar) und den Umschaltern für Look und Niveau. Tokens pro Look inklusive Farbschlüssel.
- `src/main.js`: Router (Hash-Routen), globaler Zustand Look und Niveau mit `localStorage`.
- `src/stage.js`: Renderer, Kamera, Steuerung, Bloom, Bildschleife; hängt Szenen ein und aus.
  Im Entwicklungsmodus als `window.__stage` erreichbar, mit `tick(ms)` zum Rendern von Hand.
- `src/looks.js`: Look-Tabelle mit Hintergrund, Standard-Bloom, Pixelverhältnis und Farben.
- `src/ui.js`: DOM-Helfer `h`, `choice`, `de`.
- `src/kit/`: Look-Baukasten mit Bausteinen (`body`, `point`, `cloud`, `line`, `surface`,
  `label`), Szenen-Helfer `defineScene` und Bedienelementen (`controls.js`).
- `src/views/`: Karte (Startseite), Pfad, Kapitelseite, Zeitstrahl, Glossar mit Steckbriefen und
  Labor (`#/labor`, zeigt jeden Baustein in jedem Look).
- `src/content/`: `index.js` sammelt Kapitel, Abschnitte, Szenen und Glossare per
  `import.meta.glob`, `render.js` setzt Markdown mit Formeln, Blöcken und Glossar-Verweisen um.
  `particles.json` und `timeline.json` sind gefüllt. Elf Kapitel unter `chapters/` mit zusammen
  72 Abschnitten, jeder mit Text und Szene.
- `src/scenes/orbital/`: die Orbital-Szene mit eigenen Shadern pro Look. Sie ist abgestimmt und
  wird nicht mehr verändert.
- `src/physics/`: Konstanten, Wellenfunktionen (JavaScript und GLSL), Wellenlänge zu Farbe.
- `scripts/check-content.js`: Inhaltsprüfung (`npm run check`). Stand: 0 Fehler, 0 Warnungen.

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
| 19 | [Nachbesserung der Szenen](pakete/19-nachbesserung-szenen.md) | 17 | Opus | abgenommen |
| 20 | [Die Wolke im Hologramm](pakete/20-wolke-hologramm.md) | 19 abgenommen | Opus | abgenommen |
| 21 | [Schichten der Wolke, Kerne in Nebula, schmale Fenster](pakete/21-schichten-kerne-schmal.md) | 20 abgenommen | Opus | abgenommen |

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
6. **Nachbesserung nach der Sichtprüfung:** 19, danach 20. Paket 20 greift in den Baukasten ein
   und wirkt auf dreizehn Stellen; es läuft darum allein und zuletzt. Danach folgt wieder eine
   Sichtprüfung von aussen.
7. **Rest aus der Sichtprüfung nach Paket 20:** 21. Es greift wieder in die Wolke des Baukastens
   ein und läuft darum allein. Danach folgt eine Sichtprüfung von aussen.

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
bemängelt, steht danach unter «Offene Punkte» mit dem Vermerk «Sichtprüfung». Ein dritter
Haltepunkt gilt nach der Abnahme von Paket 20, ein vierter nach der Abnahme von Paket 21.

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
- Abschliessende Sichtprüfung (20. November 2026). Sie fand nach Paket 17 statt, nicht wie
  vorgesehen davor. Gesichtet: alle 61 Abschnitte der Kapitel 2, 3 und 5 bis 11 in allen drei
  Looks bei 1440 × 900, dazu Karte, Pfad, Zeitstrahl, Glossar und ein Steckbrief; Stichproben bei
  800 × 900, 800 × 600 und 1280 × 720; Doppelspalt und Higgs-Nachweis bedient. Ausgebrannte
  Flächen: keine (höchstens 0,04 % reinweisse Pixel). `renderer.info.memory` bleibt nach vielen
  Wechseln von Abschnitt und Look gleich. Urteil: Die Kapitel halten das Niveau von Kapitel 04,
  am stärksten sind Kapitel 7 und 9. Kein Befund steht einer Veröffentlichung im Weg.
- Sichtprüfung, in der Sichtprüfung behoben:
  - Gewöhnliche Links im Text (18 Verweise auf andere Kapitel in 13 Abschnitten) hatten keine
    Farbe und standen im Dunkelblau des Browsers auf dunklem Grund, also unlesbar. Sie haben
    jetzt die Akzentfarbe (`src/style.css`).
  - Teilchentabelle in Kapitel 7 (`07/scenes/lib/table.js`): Bei Kachelhöhen zwischen 72 und
    88 px (etwa 800 × 900) lag der zweizeilige Name auf dem Symbol. Das mittlere Layout gilt
    jetzt bis 88 px, mittet Name und Masse als Block und misst die Breite des Symbols (W±).
  - Tunneleffekt: Die Anzeige stellte «Simulation 15 %» neben «Formel 4,6 %», ohne den
    Unterschied zu erklären. Text und Anzeige sagen jetzt, dass $e^{-2\kappa d}$ nur die
    Grössenordnung trifft (Vorfaktor $16E(V-E)/V^2$, höchstens 4). Nachgerechnet: Die genaue
    Durchlässigkeit der Rechteckbarriere bei den Startwerten ist 15,3 %, die Simulation zeigt
    14,9 %.
- Sichtprüfung, offen (nach Gewicht geordnet):
  - `entdeckung` (Kapitel 9) ist das schwächste Bild des Kapitels: ein flaches Feld, ein kleiner
    Punkt, zwei Pünktchen fliegen auseinander. Der Text spricht von heftigen Stössen, das Bild
    zeigt keinen. In Nebula ist das Feld ein grauer Schleier.
  - Nebula ist in mehreren Szenen der weichste Look: `nukleonen` (Protonen und Neutronen kaum zu
    unterscheiden), `metallisch` (verschwommene Flecken), `rastertunnel` (matte Atome),
    `molekuele` (Sauerstoff ein matter Schleier neben hellen Wasserstoffatomen), dazu der
    bräunliche Ton von Flächen in der Farbe `boson` (`vakuum`, Photon-Feld in `gleiche-teilchen`).
  - Hologramm: In `streuen` ist das Atom ein Bündel waagrechter Striche und nicht als Atom zu
    erkennen; in `kovalent` zerfällt die Elektronenwolke in waagrechte Schichten. Gleiche Ursache
    wie bei der Atomwolke der Skalenkarte (Bauart der Wolke im Hologramm). **Behoben in Paket 20**
    (alle drei: `streuen`, `kovalent`, Atomwolke der Karte).
  - Sternenstaub: In `quanten` sind Lichtpakete und Elektronen sehr klein und blass. In
    `staerken` und `ausblick` sind die Symbole an den 17 Punkten kaum lesbar.
  - Tunneleffekt: Während der Reflexion ragt die Welle oben über das Diagramm hinaus bis hinter
    dessen Überschrift.
  - Kleine Objekte auf grosser Bühne in der Ausgangsansicht: `starke-kraft`, `schwache-kraft`,
    `antimaterie` (Kapitel 7).
  - Der Doppelspalt beginnt mit leerem Schirm. Das ist gewollt (das Muster soll aus einzelnen
    Treffern entstehen), wirkt auf den ersten Blick aber leer.
  - Bei 800 px Breite: Auf der Karte läuft die Marke «Rotes Blutkörperchen» in die Zahlen der
    Skala. In der Teilchentabelle ist die Masse des W-Bosons rechts um ein Zeichen abgeschnitten.
  - Nicht gesichtet: die Physik-Blöcke am Bildschirm (nur Stichproben im Quelltext), Bedienung
    mit Maus (Ziehen, Mausrad) und Berührung, die Kapitel 1 und 4 erneut Abschnitt für Abschnitt,
    die Texte erneut gegen `FAKTEN.md`.
- Was mit den offenen Punkten geschieht (Stand 20. November 2026):
  - **Paket 19** übernimmt: `entdeckung`, die Nebula-Schwächen (`nukleonen`, `spaltung-fusion`,
    `metallisch`, `rastertunnel`, `molekuele`, bräunliche Felder), `quanten` in Sternenstaub, die
    Kurve im Tunneleffekt, die zwei Beschriftungsfehler bei 800 px, das Haar auf der Karte,
    Kapitel 4 in schmalen Fenstern und die kleinen Objekte in `schwache-kraft` und `antimaterie`.
  - **Paket 20** übernimmt die Wolke im Hologramm (`streuen`, `kovalent`, Atomwolke der Karte).
  - **Stefan prüft von Hand,** weil es dafür echte Geräte braucht: Safari und Firefox, ein
    Telefon und ein Tablet mit Berührung, Ziehen und Mausrad in den 3D-Szenen, die Physik-Blöcke
    am Bildschirm. Stefan entscheidet ausserdem über die Hilfskraft im Eisgitter (Paket 07).
  - **Bewusst nicht geplant,** weil der Aufwand oder das Risiko den Nutzen übersteigt:
    Punktgrösse beim Verkleinern einer Szene (`POINT_SIZE`), Ruckler beim Lookwechsel in
    `detektoren` und `zustaende`, Nachladen des Chunks `content`, Beschriftung der Zeichenfläche
    für Bildschirmleser, Start von `file://`, die Symbole in `staerken` und `ausblick` in
    Sternenstaub, der leere Schirm zu Beginn des Doppelspalts, die gleichmässige Atomwolke der
    Karte in Nebula.
- Paket 19 (abgenommen, 20. November 2026). Behoben aus der Sichtprüfung:
  `entdeckung` (läuft von selbst, Spuren, Blitz, Ringwelle, grösserer Buckel, dunkleres Feld in
  Nebula), Nebula in `nukleonen`, `spaltung-fusion`, `metallisch`, `rastertunnel`, `molekuele`,
  bräunliche Felder in `vakuum` und `gleiche-teilchen` (`masse` war schon golden, unverändert),
  `quanten` in Sternenstaub, die Kurve im Tunneleffekt, «Rotes Blutkörperchen» und die Masse des
  W-Bosons bei 800 px, das Haar der Karte in Nebula und Hologramm, Kapitel 4 (`dalton`,
  `thomson`, `bohr`, `schalen`) unter 900 px, die kleinen Objekte in `schwache-kraft` und
  `antimaterie`. Der Modell-Hinweis von `entdeckung` nennt jetzt Blitz und Ringwelle als blosse Markierung.
  Offen daraus:
  - `nucleus.js` gilt für alle Szenen des Kapitels 6: Auch die Nahansicht in `radioaktivitaet`
    zeichnet in Nebula jetzt kleinere, hellere Nukleonen.
  - Skalenkarte bei 800 × 600: «Rotes Blutkörperchen» umbricht und steht knapp über «Bakterium».
- Paket 20 (abgenommen, 20. November 2026). Die Wolke im Hologramm zeigt ihr Volumen: Alle Punkte
  leuchten, die an einer Schichtebene fünfmal so hell; von der Kante gesehen tritt eine Schicht
  zurück. Die Helligkeit pro Punkt folgt der dichtesten Stelle und der Grösse im Bild (wie
  `peakColumn` in Nebula). `gain` für das Hologramm nachgestellt in `zoom.js` (Blutkörperchen,
  Atom), `streuen`, `rutherford`, `neutrinomassen` und beim Gluonfeld (`fieldGain`) in `streuen`,
  `quarks`, `masse` und den Steckbriefen. Offen daraus:
  - Die Flussröhren in `hadronen`, `starke-kraft` und `schwache-kraft` nutzen denselben Schleier
    (`fluxTube`), ihr `fieldGain` ist nicht nachgestellt (Szenen nicht im Paket). Der Schleier ist
    dort zu sehen und brennt nicht aus; mit dem Stand vorher verglichen ist er nicht.
  - `streuen`, Atom: Die Wolke ist rund mit dichter Mitte, in der oberen Hälfte bleiben drei
    Schichten als Punktreihen sichtbar (die Wolke ist in der Tiefe auf 0,3 gestaucht).
- Sichtprüfung nach Paket 20 (20. November 2026). Geprüft im Browser: alle zwölf Aufgaben von
  Paket 19 im betroffenen Look bei 1440 × 900, die Aufgaben 9 und 11 bei 800 × 900, `bohr` und
  `dalton` bei 390 × 844; jede Stelle der Wolke im Hologramm (Karte mit den vier Stationen und dem
  bildfüllenden Atom, `streuen` in allen drei Stufen, `kovalent` bindend und lockernd, `metallisch`,
  `rutherford`, `thomson`, `quarks`, `masse`, `nebelkammer`, `dunkle-materie`, `neutrinomassen`,
  Steckbrief Proton, Labor), dazu die Flussröhren in `hadronen`, `starke-kraft` und
  `schwache-kraft`. Check und Build fehlerfrei, reinweisse Pixel bei 1440 × 900 überall unter
  0,01 %, Konsole ohne neue Fehler, `renderer.info.memory` stabil. Urteil: Beide Pakete halten.
  `entdeckung` ist vom schwächsten Bild des Kapitels zu einem der starken geworden; die Wolke im
  Hologramm liest sich auf der Karte, in `thomson`, `quarks`, `dunkle-materie` und im Labor als
  Volumen. Bildfüllendes Atom: Die hellste Bildzeile liegt beim 1,3-Fachen ihrer Umgebung.
  - Sichtprüfung, in der Sichtprüfung behoben:
    - Kleine Kerne in Nebula (`nucleus.js`): Seit Paket 19 waren von Helium-4 und Kohlenstoff-12
      nur noch zwei bis vier Flecken zu sehen, weil die hintere Hälfte auf 1,5 % abgedunkelt war.
      Die Untergrenze richtet sich in Nebula jetzt nach der Zahl der Nukleonen (3/A, höchstens
      0,5); ab rund 200 Nukleonen gilt der Wert von Paket 19.
    - `streuen`, Atom im Hologramm: `gain` von 1,1 auf 2,4. Die Wolke war kaum zu sehen, jetzt ist
      sie rund mit heller Mitte.
    - `rutherford`, Thomson-Modell im Hologramm: `gain` von 1 auf 2. Zu sehen waren nur
      Punktreihen, jetzt liegt dazwischen das Volumen.
  - Sichtprüfung, offen (keiner der Punkte hindert eine Veröffentlichung):
    - `rutherford`, Thomson-Modell im Hologramm: Die Scheibe füllt das Bild, die neun Schichten
      bleiben als Punktreihen das Auffälligste. Mit `gain` allein nicht zu lösen (das Verhältnis
      5 zu 1 steht im Baustein). **Behoben in Paket 21** (`layers: false`, `gain` 7).
    - `kovalent`, bindend im Hologramm: Die mittlere Schicht läuft als helles Band durch die ganze
      Wolke. Die Verdichtung zwischen den Kernen ist zu sehen, das Band ist aber stärker.
      **Behoben in Paket 21** (Zuschlag der Schicht begrenzt).
    - Kerne in Nebula: Die Nukleonen sind kleine, weiche Punkte mit Lücken; der Kern wirkt
      lockerer gepackt als in Sternenstaub und Hologramm. **Behoben in Paket 21**.
    - 390 px Breite: In `bohr` überlappen die Marken n = 2 bis n = 6. In `dalton` liegt der Anteil
      reinweisser Pixel in Sternenstaub bei 0,23 %. **Behoben in Paket 21**.
    - Erledigt aus Paket 20: Die Flussröhren in `hadronen`, `starke-kraft` und `schwache-kraft`
      sind im Hologramm angeschaut, der Schleier ist sichtbar und brennt nicht aus.
    - Nicht geprüft: die Rechenzeit von Paket 20 gegen den Stand vorher, 800 × 600 (beides
      **nachgeholt in Paket 21**), der Vergleich
      der nicht genannten Looks mit dem Stand vorher (nur Stichproben in `streuen` und Kapitel 6).
      Unverändert Stefans Sache: Safari, Firefox, Handy und Tablet, Ziehen und Mausrad.
- Was mit den offenen Punkten aus der Sichtprüfung nach Paket 20 geschieht:
  - **Paket 21** übernimmt: die gesättigte Schicht der Wolke im Hologramm (`kovalent`), die
    Punktreihen in `rutherford` (Thomson-Modell) und `streuen` (Atom), die locker wirkenden Kerne
    in Nebula, die Marken in `bohr` und den Ausbrand in `dalton` bei 390 px. Es holt ausserdem
    die Rechenzeit von Paket 20 und einen Durchgang bei 800 × 600 nach. Gemessen am 20. November
    2026 als Ausgangswerte: Zeilentest im Thomson-Modell 1,68 (gute Stellen 1,09 bis 1,17); in
    `kovalent` sättigt die mittlere Schicht über elf Abschnitte in Folge.
  - **Nicht nachgeholt** wird der Vergleich der nicht genannten Looks mit dem Stand vor den
    Paketen 19 und 20: Dafür bräuchte es den alten Stand neben dem neuen im Browser. Die
    Sichtprüfung hat Stichproben gemacht und nichts gefunden.
  - Die Liste «Bewusst nicht geplant» und Stefans Prüfungen von Hand gelten unverändert.
- Paket 21 (abgenommen, 21. November 2026). Neu gefunden, nicht in Dateien des Pakets behoben:
  - 800 × 600: In `rutherford` und `bohr` reicht die Messwert-Anzeige (`k4-hud`, mit Diagramm bzw.
    Spektrum) bis 337 bzw. 331 px und liegt rund 25 px über dem oberen Rand des Textpanels (308 px).
    Die Lage steht in `style.css`.
  - 800 × 600, Karte: Die Marken «Rotes Blutkörperchen» (zweizeilig, unten bei 220,5 px) und
    «Bakterium» (oben bei 219,2 px) berühren sich, rund 1 px Überlappung (`lib/zoom.js`).
  - Unter 900 px liegen die Bedienelemente aller Szenen im scrollenden Textpanel unter dem Text,
    bei 800 × 600 also erst nach Scrollen im Panel zu sehen (unverändert, gilt für alle Szenen).
  - Hologramm: Der Schleier der Flussröhren (`flux.js`, über `cloud`) ist mit der begrenzten
    Schicht etwas schwächer (Beitrag zum Bild rund 40 % kleiner, Röhren klar zu sehen).
  - `bohr` über 900 px: Die Marken n = 2 bis n = 5 überlappen sich dort leicht (wie vorher, laut
    Paket unverändert gelassen).
