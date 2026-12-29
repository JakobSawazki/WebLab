# WebLab · Projektstand und Übergabe

29. Dezember 2026 · Codex · **Version 1.66.0**

[WebLab öffnen](https://jakobsawazki.github.io/WebLab/) · [Repository](https://github.com/JakobSawazki/WebLab) · [Frühere Projektstände bis 1.61.0](verlauf.md)

## Einstieg für Jakob, Codex und Claude

Der gemeinsame Ordner auf dem Lenovo ist `G:\Meine Ablage\Codex\WebLab`. Auf anderen Geräten kann der Laufwerksbuchstabe abweichen. Ein Doppelklick auf **index.html** startet die aktuelle Anwendung. Für den Unterricht müssen `index.html`, `styles.css`, `weblab.js` und der vollständige Ordner `assets/` zusammenbleiben. Für den Offline-Einsatz vorab die Verfügbarkeit auf dem Gerät prüfen. Lernende brauchen weder eine Installation noch einen Server.

Vor Änderungen Synchronisierung und Git-Status prüfen. Nur eine Person oder ein Agent arbeitet am Projekt. Zuerst diese Datei und die lokale `documentation/tasks.md` lesen. Ältere Quellen und Entscheidungen stehen in `verlauf.md`. Frühere Pfade sind historisch. Keine zusätzlichen Versionsordner anlegen.

## Unterrichtsziel und Lernweg

Die Klasse erstellt in den Einheiten 01 bis 15 gemeinsam dieselbe Informationsseite „Unser Schulgarten“. Ein neuer Entwurf übernimmt den vorherigen Stand. Bereits bearbeitete Einheiten behalten ihre eigene Fassung. Einheit 16 startet mit einem separaten Grundgerüst für eine eigene statische Website. Das freie Labor hat einen eigenen Entwurf.

Grundlage ist die Bildungsplaneinheit BPE 2 „Internetseiten“ des beruflichen Gymnasiums, Informatik, Ausgabe 23.07.2020. Der Bildungsplan liegt lokal in `ressources/BPE2/Bildungsplan-Informatik.pdf`, BPE 2 auf PDF-Seite 11. Die 14 Unterrichtsstunden sind ein Richtwert. Die Übungen, Zusatzaufgaben und Projektarbeit können je nach Klasse weitere Zeit erfordern.

| Etappe | Einheiten und Inhalt | Bezug |
| --- | --- | --- |
| HTML verstehen | 01 Überschrift, Absatz und Wichtigkeit · 02 Grundgerüst und Dateiname · 03 Abschnitte und Betonung | BPE 2.1 |
| Inhalte verbinden | 04 Listen · 05 Links, Pfade und Kontaktseite · 06 Beetplan und Textalternative · 07 Tabellen · 08 Film und Textfassung | BPE 2.1 |
| Mit CSS gestalten | 09 HTML und CSS trennen · 10 Selektoren · 11 Schrift und Farben · 12 Box-Modell | BPE 2.2 |
| Eigenständig entwickeln | 13 Seitenbereiche und Zielgruppe · 14 Quellen und Rechte · 15 Test und geschützte Bereitstellung · 16 eigenes Projekt | BPE 2.1–2.3 |

Jede Einheit führt durch Verstehen, Anwenden, Prüfen und Sichern. Oben bleiben Fortschritt, Navigation, Optionen, Profil und Sicherung sichtbar. Freigeschaltete Karten öffnen die Einheit. Fotos, Beispiele, Medien, freiwillige Übungen, Fehlersuche, Wiederholungen, Notizen und Nachschlagewerk sind offline verfügbar.

### Erste Unterrichtsphase mit Einheit 01

1. Im Bereich „Verstehen“ denselben Text als Überschrift und als Absatz zeigen. Vor dem Wechsel eine Vermutung abfragen. Anschließend die drei Teile des Elements im Code zeigen lassen.
2. In der Werkstatt zunächst nur „Mein Webprojekt“ durch „Unser Schulgarten“ ersetzen. Die Klasse vergleicht den geänderten Text mit der Live-Vorschau. Danach folgen der gemeinsame Satz und das wichtige Wort.
3. Das End-Tag von strong einmal absichtlich weglassen. Die Klasse vergleicht die Darstellung des Browsers mit der Rückmeldung von WebLab. Das Wort bleibt beim Einfügen der Tags erhalten.
4. Über „Auftrag prüfen“ die Ergebnisse vergleichen. Jede Person erklärt eine Stelle im eigenen Code und notiert eine offene Frage. Nach dem Verständnischeck und der Selbstkontrolle folgt der Abschluss.

## Änderungen in 1.66.0

**Was zeigt der Browser?** In jeder Einheit steht unter „Verstehen“ ein freiwilliges Experiment. Die Klasse liest den Ausschnitt, wählt eine Vermutung und wechselt zwischen zwei Varianten. Erst dann sind die entscheidende Stelle, die Browseransicht und die Erklärung sichtbar. Jede Aufgabe endet mit einer Frage oder einem Versuch am eigenen Projekt. Zum Einstieg in [Einheit 01](https://jakobsawazki.github.io/WebLab/#lesson/l1) begründen lassen, warum nur ein Wort fett ist. Dann das End-Tag im zweiten Beispiel suchen und dasselbe Prinzip am eigenen Satz zeigen.

**Code-Lupe.** Unter dem Editor der Werkstatt oder im [freien Labor](https://jakobsawazki.github.io/WebLab/#lab) aufklappen. In HTML mit Maus oder Pfeiltasten ein Tag, einen Text oder ein Attribut auswählen. Zum zugehörigen Tag springen und die Reihenfolge prüfen. Bei CSS die Treffer auf der aktiven HTML-Seite, die Verbindung zu style.css und Schreibhinweise untersuchen. Beispielsweise erst eine Klasse ohne Punkt schreiben und anschließend den Punkt ergänzen. Auf kleinen Bildschirmen führen „Zur Vorschau“ und „Zum Code“ zurück zur selben Cursorposition.

**Grenzen.** Die Lupe erklärt explizite Tag-Paare und einfache Selektoren. Sie bildet die Browserkorrektur bei fehlerhaftem HTML nur teilweise ab. Treffer zeigen die Auswahl, die endgültige Gestaltung hängt auch von weiteren Regeln ab. Dynamische Zustände und verschachtelte Regeln bleiben ausgenommen. Markierungen gibt es nur in der kleinen Live-Vorschau. Beide Hilfen laufen lokal ohne Speicherung der Vermutungen und ohne Änderung von Entwürfen, Empfehlungen, Punkten oder Freigaben.

## Änderungen in 1.65.0

**Individuelle Lernbegleitung.** 58 Themen mit je zwei Aufgaben zu den 16 Einheiten, 40 Übungen und acht Etappentrainings. Freies Labor und Entwicklermodus erzeugen keine Empfehlungen.

1. Bei einer ausdrücklichen Prüfung zählt höchstens ein offener Punkt mit relevant geänderter Eingabe. Startcode, Live-Vorschau, Doppelklick und reine Textabweichungen von der Klassenvorgabe lösen keine Empfehlung aus. Bei Quizfragen zählen zwei verschiedene Fehlantworten innerhalb derselben Runde.
2. Bleibt ein Thema bei zwei Versuchen offen, erscheint „Kurz üben“. Die Schüler füllen zwei Lücken aus und können die Regel einblenden. Die Aufgaben verändern weder den Entwurf noch XP, EP oder Freischaltungen. Nach einer erfolgreichen Kurzrunde oder erneuter erfolgreicher Prüfung des betreffenden Punkts verschwindet die Empfehlung.
3. Die Startseite zeigt eine aktuelle Empfehlung. „Meine Notizen“ enthält alle offenen Vorschläge, Rücksprünge und unter „Wie entstehen meine Empfehlungen?“ die Schaltflächen zum Pausieren und Löschen. Abgebrochene Kurzrunden beginnen erneut bei der ersten Lücke.

**Datenschutz und Grenzen.** Lernstand und JSON enthalten pro Thema nur eine Prüfpunktkennung mit dem Merkmal „wiederholt“. Kein zusätzlicher Codeverlauf, keine Zeitstempel oder Übertragung. Die Erkennung vergleicht relevante Codeabschnitte. Unbekannte Schreibweisen und Überschneidungen können zu ungenauen Vorschlägen führen.

## Änderungen in 1.64.0

**Ohne Vorlage üben** erscheint am Ende der Einheiten 03, 08, 12 und 16 und unter der jeweiligen Etappe im [Lernpfad](https://jakobsawazki.github.io/WebLab/#path). Die bisherigen Einheiten müssen lückenlos abgeschlossen sein. Jede Aufgabe dauert etwa fünf bis zehn Minuten. Die Aufgaben sind freiwillig und verändern weder XP und EP noch Freischaltungen.

| Etappe | Aufgabe A | Aufgabe B |
| --- | --- | --- |
| 1 | Einladung mit Überschriften, Absätzen und wichtigem Wort | Vollständige Datei mit eigenem Tab-Titel |
| 2 | Listen mit Sprungziel | Erntetabelle mit Spaltenköpfen und passenden Mengen |
| 3 | Zwei Hinweise über eine Klasse gestalten | Abstände und Rahmen einer Karte |
| 4 | Zwei Seiten mit Hin- und Rücklink | Aufklappbarer Testbericht mit Quellenangabe |

**Ablauf.** Im leeren Editor beginnen. Zuerst selbst versuchen und die Vorschau betrachten, dann prüfen und bei Bedarf Denkfrage und Tipp öffnen. Ein Partner erklärt die Wirkung der Änderung. Zum Üben in Notepad++ die ZIP entpacken und im Browser prüfen.

**Technik.** `#training/1a` bis `#training/4b` folgen den Freigaben des Lernpfads. `training-sets.js` enthält die Inhalte, `training.js` steuert Vorschau und Export. CSS wirkt nur mit Verknüpfung. Trainingsdateien mit je maximal 12.000 Zeichen und der Vermerk „Gelöst“ sind Teil des Lernstands. Änderungen löschen den Vermerk. Alte Sicherungen beginnen ohne Trainingsdaten. Der Entwicklermodus speichert keine Versuche.

## Werkstatt und Export seit 1.62.0 und 1.63.0

- Startseite und Lernpfad führen zum ersten offenen Schritt. Ein übernommener Entwurf überspringt die Einführung nicht. Einheiten 01 bis 09 bieten Vergleiche, 01 bis 04 eine einfachere Werkstatt. Die Rückmeldung berücksichtigt geschriebene Tag-Paare. Abweichende Formulierungen vom Klassentext lassen den Abschluss weiter zu.
- Der simulierte Tab zeigt den eigenen title. Die Dateiprüfung zählt IDs und prüft lokale Sprungziele auch auf Unterseiten. Dateinamen öffnen den Editor. „Nur verknüpftes CSS anzeigen“ prüft den Link auf style.css. Das freie Labor beginnt mit verknüpfter CSS-Datei.
- Seit 1.63.0 enthalten Einzeldateien und ZIP den eingegebenen Quelltext. Bei älteren Entwürfen Grundgerüst und CSS-Verknüpfung selbst ergänzen. In der isolierten Vorschau sind externe Ressourcen, Navigation und Skripte eingeschränkt. Exportierte Website im Browser prüfen, auch Links, Medien, Pfade und schmale Ansichten. Aussaat-Clip separat unter `medien/aussaat.webm` ablegen. Dateien in Notepad++ bearbeiten, mit Strg+S speichern und im Browser mit F5 neu laden.

## Lernstand und Datenschutz

- Das Profil nutzt Kürzel und Klasse. Entwürfe und Lernstand liegen im jeweiligen Browser. Dateistart, lokaler Prüfserver und GitHub Pages haben getrennte Speicherbereiche. Alt+S und Alt+O sichern und laden den Lernstand als JSON. Das Projekt-ZIP enthält dagegen die Website. Es gibt keine zentrale Schülerdatenbank.
- Einheit 01 ist frei. Für den Abschluss sind die technischen Kriterien, eine richtige Quizantwort, die Selbstkontrolle und das vollständige Profil erforderlich. Pro Abschluss gibt es einmalig 100 Lernpfad-XP und zunächst 5 EP. Nur die lückenlose Reihenfolge schaltet weitere Einheiten frei. Frühere Abschlüsse bleiben erhalten. Die Lehrkraft prüft die Angaben im Gespräch. Punkte und selbst gemeldete Ergebnisse sind keine manipulationssichere Bewertung.
- Die technischen Prüfungen sind auf konkrete Lernziele begrenzt. Sie belegen weder allgemeine HTML-Konformität noch die inhaltliche Qualität von Textalternativen, die Eigenständigkeit einer Lösung oder den tatsächlichen Betrieb im Schulnetz.
- Originale aus OneNote „Lernfelder“ und weitere Unterrichtsmaterialien liegen unter `ressources/BPE2/`. Die 16 Lehrkraftlösungen unter `ressources/Lösungen/`, Lernstände, Rückfragen und personenbezogene Daten bleiben lokal. Vor jeder Veröffentlichung die Git-Dateiauswahl und das erzeugte Paket prüfen.

## Entwicklung und Veröffentlichung

Die statische Anwendung verwendet HTML, CSS und JavaScript ohne externe Laufzeitbibliotheken. Für die Entwicklung wird Node.js ab 22 benötigt.

| Bereich | Dateien |
| --- | --- |
| Start, Oberfläche und Gestaltung | `index.html`, `styles.css`, `development/src/app.js`, `icons.js`, `display.js`, `sidebar.js` |
| Inhalte und Reihenfolge | `development/src/content.js`, `journey.js`, `guidance.js`, `compare.js`, `version-history.js` |
| Werkstatt und Rückmeldung | `development/src/coach.js`, `checks.js`, `continuation.js`, `editor.js`, `pages.js`, `inspector.js`, `export.js` |
| Experimente und Lupe | `development/src/predictions.js`, `prediction-view.js`, `lens.js`, `html-focus.js`, `css-focus.js` |
| Lernbegleitung | `development/src/practice-map.js`, `practice-detection.js`, `practice-tasks.js`, `practice.js`. Die Reihenfolge der Kriterien muss zur Zuordnung passen. |
| Weitere Übungen | `development/src/exercises.js`, `exercise-panel.js`, `debugging.js`, `extensions.js`, `review.js`, `glossary.js` |
| Lokale Daten | `development/src/state.js`, `exercise-state.js`, `nagold.js` für EP, `profile.js` |
| Prüfungen und Build | `development/tests/`, `development/tools/`, `.github/workflows/pages.yml` |

1. Änderungen in den Quellen vornehmen. Neue Module in `development/tools/build-site.mjs` eintragen. Version in `package.json` und `content.js` gleich halten. Im Versionsverlauf steht der neueste Eintrag oben.
2. `npm run build` erzeugt das klassische Skript `weblab.js` im Projektstamm sowie die erlaubten öffentlichen Dateien in `dist/`. Das Skript mit den Quellen einchecken. Es wird nicht von Hand bearbeitet.
3. `npm test` und `npm run qa` ausführen. Die Browserprüfung arbeitet mit einem eigenen Testprofil. Den Dateistart zusätzlich kontrollieren. Optional stellt `npm run serve` die Fassung auf dem lokalen Prüfserver bereit.
4. Nur die geprüften Dateien nach main übernehmen. GitHub Actions prüft, baut und veröffentlicht ausschließlich `dist/`. Danach die ausgelieferten Dateien mit dem lokalen Build vergleichen. Temporäre Ausgaben werden nicht als neue Versionen aufbewahrt.

## Prüfung und offene Punkte

**1.66.0 am 29.12.2026.** 99 Node-Tests und je 613 Prüfungen in Edge und Chrome bestanden. Geprüft wurden unter anderem Cursorwechsel, Tag-Paare, CSS-Fehler, Unterseiten, Vorschau ohne Markierung, Rücksprung zum Code und unveränderter Lernstand. Beim direkten Dateistart mit Testprofil alle 16 Einheiten der Reihe nach abgeschlossen. Beide Varianten jedes Experiments bei 375 und 1440 Pixeln im hellen Modus sowie die Bedienung bei 360 Pixeln geprüft. Die Erprobung im Unterricht steht noch aus.

**Vorherige Veröffentlichungen.** [1.65.0](https://github.com/JakobSawazki/WebLab/actions/runs/52569794095) mit 91 Node-Tests, 513 Browserprüfungen und 116 getesteten Lücken, [1.64.0](https://github.com/JakobSawazki/WebLab/actions/runs/52564885428), [1.63.0](https://github.com/JakobSawazki/WebLab/actions/runs/52562322362) und [1.62.0](https://github.com/JakobSawazki/WebLab/actions/runs/52560051589) erfolgreich ausgeliefert. Die drei Startdateien stimmten jeweils nach Vereinheitlichung der Zeilenenden mit dem lokalen Paket überein.

**Wartungshinweis** aus dem erfolgreichen Pages-Lauf vom 29.12.2026. GitHub meldet für mehrere ältere Veröffentlichungsaktionen noch Node 20 als Ziel und führt sie mit Node 24 aus. Beim nächsten Wartungstermin die Versionen der Actions prüfen. Die Warnung betrifft die Veröffentlichung und hat keine Auswirkung auf den Dateistart der Lernenden.

Offene Rückmeldungen stehen ausschließlich in der lokalen `tasks.md`. Aktuell sind dies Punkt 3 zur zusätzlichen Lehrkraftübersicht, Punkt 4 zu Rückmeldungen aus dem Unterricht und Punkt 5 zu realen Schulgeräten und Hilfstechniken. Nummern bleiben erhalten. Nach Erledigung werden Frage und Antwort dort entfernt und das Ergebnis mit Datum und Prüfung hier festgehalten. Bei der Erprobung besonders beobachten, ob Lernende den nächsten Schritt nach einem Fehler ohne Hilfe der Lehrkraft finden.
