# Paket 01: Gerüst

## Ziel

Aus der Look-Studie wird das Gerüst der Seite: Kopfzeile mit Navigation, globaler Look- und
Niveau-Umschalter, geführter Pfad, Kapitelseiten. Die Orbital-Szene der Studie läuft danach als
Abschnitt im Kapitel «Atommodelle» und sieht in allen drei Looks genauso aus wie vorher.

## Lesen

`docs/ARCHITEKTUR.md` vollständig, `docs/DESIGN.md` (Abschnitte «Die drei Looks» und
«Oberfläche»). Dann den bestehenden Code: `index.html`, `src/main.js`, `src/style.css`,
`src/orbitals.js`, `src/looks/*.js`.

## Vorher

Falls du einen Browser hast: Starte die Studie und mache von jedem Look ein Bildschirmfoto mit dem
Orbital 3d (`?look=nebula&orb=3d`, ebenso `stardust` und `hologram`). Das ist deine Referenz für
die Abnahme.

## Umbau

1. **Dateien verschieben**
   - `src/orbitals.js` nach `src/physics/orbitals.js`.
   - `src/looks/shared.js`, `nebula.js`, `stardust.js`, `hologram.js` nach `src/scenes/orbital/`.
   - Die Shader und ihre abgestimmten Zahlen (Dichte, Bloom, Punktgrösse) bleiben unverändert.

2. **`src/looks.js`** nach dem Vertrag in `ARCHITEKTUR.md`, Werte aus `DESIGN.md`. Hintergrund,
   Bloom und Pixelverhältnis wandern aus den drei Look-Dateien hierher. Ausnahme: Die Orbital-Szene
   behält ihre eigenen Bloom- und Pixelwerte pro Look und meldet sie über `settings`.

3. **`src/stage.js`**: Renderer, Kamera, Steuerung, Bloom und Bildschleife aus `main.js`
   herauslösen. Schnittstelle wie in `ARCHITEKTUR.md`. Die Bühne läuft auch ohne Szene.

4. **`src/scenes/orbital/index.js`**: die Orbital-Szene nach dem Szenen-Vertrag.
   - `setLook` tauscht die Darstellung aus (Nebula, Sternenstaub, Hologramm) und behält das
     gewählte Orbital.
   - `ui`: Orbital-Knöpfe, Beschreibung des Orbitals, Satz zur Darstellung (die drei Texte aus
     `LOOKS` in `main.js` der Studie), Legende für das Vorzeichen.
   - `hud`: Zustand, Energie, Bildausschnitt, bei Sternenstaub die Zahl der Messungen, Hinweis zum
     Kern.
   - Startorbital ist 1s.
   - Die Farben der drei Darstellungen kommen neu aus `look.colors.pos` und `look.colors.neg`.

5. **`src/ui.js`**: Helfer `h(html)` (Element aus HTML-Text), `choice(container, entries, onPick)`
   (Knopfgruppe, gibt eine Funktion zum Setzen des aktiven Knopfs zurück), `de(zahl, stellen)`.

6. **Inhalte anlegen** unter `src/content/chapters/`: elf Ordner mit je einem `chapter.json`
   (Tabelle unten). Nur `04-atommodelle` bekommt schon einen Abschnitt:
   - `"sections": ["orbitale"]`
   - `orbitale.md` mit dem Text aus der Studie: Titel «Das Wasserstoffatom», Grundtext ist der
     bisherige Text «Anschaulich», der bisherige Text «Physik» steht in einem Block `::: physik`.
   - `scenes/orbitale.js` reicht die Orbital-Szene weiter:
     `export { default } from '../../../../scenes/orbital/index.js';`
   - Alle anderen Kapitel haben `"sections": []`.

7. **`src/content/index.js`** nach dem Vertrag. Markdown wird in diesem Paket nur einfach
   umgesetzt: erste Zeile als Titel, Absätze an Leerzeilen trennen, `::: physik`-Blöcke in ein
   `<div class="block-physik">` setzen, HTML-Zeichen maskieren. Paket 03 ersetzt das durch die
   vollständige Umsetzung.

8. **Ansichten**
   - `views/path.js`: Überschrift «Vom Stoff zum Quantenfeld», darunter alle Kapitel als Liste mit
     Nummer (zweistellig), Titel, Teaser und Status («Bereit», wenn das Kapitel Abschnitte hat,
     sonst «Folgt»). Jede Zeile führt zum Kapitel.
   - `views/chapter.js`: Textpanel mit Kapitelzeile («Kapitel 04 · Atommodelle»), Titel und Text
     des Abschnitts, Bedienelementen der Szene und Navigation «zurück» und «weiter». Die Navigation
     läuft über Abschnitte und an den Enden ins vorherige oder nächste Kapitel. Bei mehreren
     Abschnitten zeigt eine Punktreihe, wo man steht. Ein Kapitel ohne Abschnitte zeigt Titel,
     Teaser und den Satz «Dieses Kapitel ist noch nicht gebaut.».
   - Karte, Zeitstrahl, Glossar und Labor: je eine Platzhalterseite mit Titel und einem Satz, was
     dort entsteht.

9. **`src/main.js`**: Router nach der Routentabelle, Look und Niveau setzen, speichern und beim
   Start laden. Start-Look ist `hologram`, Start-Niveau `anschaulich`. Die URL-Parameter `look` und
   `orb` der Studie entfallen.

10. **`index.html` und `src/style.css`**: Kopfzeile mit Schriftzug (führt zu `#/`), Navigation
    (Karte, Pfad, Zeitstrahl, Glossar; die aktive Ansicht ist markiert) und den beiden
    Umschaltern. Die drei Token-Sätze der Studie bleiben und werden um die Farbschlüssel aus
    `DESIGN.md` ergänzt. Neue Bestandteile: Navigation, Pfadliste, Abschnittsnavigation,
    Physik-Block.

## Kapitel

| Ordner | id | Titel | Teaser | scale |
|---|---|---|---|---|
| `01-groessenordnungen` | `groessenordnungen` | Grössenordnungen | Vom Wassertropfen zum Quark: wie klein ist klein? | 1e-6 |
| `02-stoffe` | `stoffe` | Stoffe und Moleküle | Woraus Dinge bestehen und warum Wasser kein Eisen ist. | 1e-9 |
| `03-bindung` | `bindung` | Chemische Bindung | Was Atome zusammenhält. | 1e-10 |
| `04-atommodelle` | `atommodelle` | Atommodelle | Von der unteilbaren Kugel zur Wahrscheinlichkeitswolke. | 1e-10 |
| `05-quantenmechanik` | `quantenmechanik` | Quantenmechanik | Wellen, die Teilchen sind, und Zufall als Naturgesetz. | 1e-10 |
| `06-atomkern` | `atomkern` | Atomkern | Protonen, Neutronen und die Energie, die in ihnen steckt. | 1e-14 |
| `07-standardmodell` | `standardmodell` | Standardmodell | Die 17 Bausteine, aus denen alles besteht. | 1e-15 |
| `08-kraefte` | `kraefte` | Die vier Kräfte | Wer mit wem wechselwirkt, wie stark und wie weit. | 1e-15 |
| `09-quantenfelder` | `quantenfelder` | Quantenfelder und Higgs | Teilchen als Anregungen von Feldern, und woher Masse kommt. | 1e-18 |
| `10-messen` | `messen` | Messen und Entdecken | Wie man etwas untersucht, das man nie sehen kann. | 1e-12 |
| `11-offene-fragen` | `offene-fragen` | Offene Fragen | Was das Standardmodell nicht erklärt. | 1e-19 |

## Nicht in diesem Paket

Markdown mit Formeln und Glossar (Paket 03), der Baukasten (Paket 02), neue Texte oder Szenen.

## Abnahme

- [ ] `npm run build` läuft fehlerfrei.
- [ ] `#/pfad` zeigt elf Kapitel in der richtigen Reihenfolge. Nur «Atommodelle» ist «Bereit».
- [ ] `#/kapitel/atommodelle` zeigt die Orbital-Szene. Alle fünf Orbitale lassen sich wählen.
- [ ] Die Szene sieht in allen drei Looks aus wie auf den Referenzfotos der Studie.
- [ ] Ein Look-Wechsel bei laufender Szene lädt die Seite nicht neu und behält das Orbital.
- [ ] Der Niveau-Umschalter blendet den Physik-Block ein und aus, ohne die Szene neu zu starten.
- [ ] Look und Niveau bleiben nach dem Neuladen der Seite erhalten.
- [ ] Ein leeres Kapitel zeigt den Hinweis und die Navigation zum Nachbarkapitel.
- [ ] Zehnmal zwischen Pfad und Kapitel wechseln: `renderer.info.memory.geometries` wächst nicht.
- [ ] Keine Fehler in der Konsole.
- [ ] Bei 800 Pixeln Fensterbreite ist alles bedienbar, nichts überlappt unlesbar.
- [ ] `src/looks/` und `src/orbitals.js` existieren nicht mehr.
