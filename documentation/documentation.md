# WebLab · Projektstand und Übergabe

29. Dezember 2026 · Codex · **Version 1.63.0**

[WebLab öffnen](https://jakobsawazki.github.io/WebLab/) · [Repository](https://github.com/JakobSawazki/WebLab) · [Frühere Projektstände bis 1.61.0](verlauf.md)

## Einstieg für Jakob, Codex und Claude

Der gemeinsame Ordner auf dem Lenovo ist `G:\Meine Ablage\Codex\WebLab`. Auf anderen Geräten kann der Laufwerksbuchstabe abweichen. Ein Doppelklick auf **index.html** startet die aktuelle Anwendung. Für den Unterricht müssen `index.html`, `styles.css`, `weblab.js` und der vollständige Ordner `assets/` zusammenbleiben. Für den Offline-Einsatz vorab die Verfügbarkeit auf dem Gerät prüfen. Lernende brauchen weder eine Installation noch einen Server.

Vor der Bearbeitung den synchronisierten Stand und Git-Status prüfen. Es arbeitet jeweils eine Person oder ein Agent am Projekt. Diese Datei und die lokale `documentation/tasks.md` zuerst lesen. Ältere Quellenvermerke, Entscheidungen und Prüfungen gezielt in `verlauf.md` nachschlagen. Diese Datei enthält den früheren Dokumentationsstand unverändert, auch historische Pfade und frühere Bezeichnungen. Für den Betrieb gilt der hier beschriebene aktuelle Stand. Keine zusätzlichen lokalen Versionsordner anlegen.

## Unterrichtsziel und Lernweg

Die Klasse erstellt in den Einheiten 01 bis 15 gemeinsam dieselbe Informationsseite „Unser Schulgarten“. Ein neuer Entwurf übernimmt den vorherigen Stand. Bereits bearbeitete Einheiten behalten ihre eigene Fassung. Einheit 16 startet mit einem separaten Grundgerüst für eine eigene statische Website. Das freie Labor hat einen eigenen Entwurf.

Grundlage ist die Bildungsplaneinheit BPE 2 „Internetseiten“ des beruflichen Gymnasiums, Informatik, Ausgabe 23.07.2020. Der Bildungsplan liegt lokal in `ressources/BPE2/Bildungsplan-Informatik.pdf`, BPE 2 auf PDF-Seite 11. Die 14 Unterrichtsstunden sind ein Richtwert. Die Übungen, Zusatzaufgaben und Projektarbeit können je nach Klasse weitere Zeit erfordern.

| Etappe | Einheiten und Inhalt | Bezug |
| --- | --- | --- |
| HTML verstehen | 01 Überschrift, Absatz und Wichtigkeit · 02 Grundgerüst und Dateiname · 03 Abschnitte und Betonung | BPE 2.1 |
| Inhalte verbinden | 04 Listen · 05 Links, Pfade und Kontaktseite · 06 Beetplan und Textalternative · 07 Tabellen · 08 Film und Textfassung | BPE 2.1 |
| Mit CSS gestalten | 09 HTML und CSS trennen · 10 Selektoren · 11 Schrift und Farben · 12 Box-Modell | BPE 2.2 |
| Eigenständig entwickeln | 13 Seitenbereiche und Zielgruppe · 14 Quellen und Rechte · 15 Test und geschützte Bereitstellung · 16 eigenes Projekt | BPE 2.1–2.3 |

Pro Einheit führen die vier Sprungziele Verstehen, Anwenden, Prüfen und Sichern durch den Kernauftrag. Die Kopfzeile zeigt beim Scrollen Fortschritt, Einheitsnavigation, Anzeigeoptionen, Profil und Dateisicherung. Auf der Startseite und im Lernpfad öffnen ganze Karten die jeweils freigeschalteten Einheiten. Fotos, Beispiele und Medien liegen lokal vor. Freiwillige Übungen, Fehlersuche, Wiederholung, Notizen und ein durchsuchbares Nachschlagewerk ergänzen den Lernweg.

### Erste Unterrichtsphase mit Einheit 01

1. Im Bereich „Verstehen“ denselben Text als Überschrift und als Absatz zeigen. Vor dem Wechsel eine Vermutung abfragen. Anschließend die drei Teile des Elements im Code zeigen lassen.
2. In der Werkstatt zunächst nur „Mein Webprojekt“ durch „Unser Schulgarten“ ersetzen. Die Klasse vergleicht den geänderten Text mit der Live-Vorschau. Danach folgen der gemeinsame Satz und das wichtige Wort.
3. Das End-Tag von strong einmal absichtlich weglassen. Die Klasse vergleicht die Darstellung des Browsers mit der Rückmeldung von WebLab. Das Wort bleibt beim Einfügen der Tags erhalten.
4. Über „Auftrag prüfen“ die Ergebnisse vergleichen. Jede Person erklärt eine Stelle im eigenen Code und notiert eine offene Frage. Nach dem Verständnischeck und der Selbstkontrolle folgt der Abschluss.

## Änderungen in 1.63.0

- **Weiterlernen.** Auf Startseite und Lernpfad führt der Wiedereinstieg zur ersten offenen Aufgabe der nächsten freigeschalteten Einheit. Ein unverändert übernommener Entwurf überspringt die Einführung nicht. Nach erfolgreicher Prüfung führt die Schaltfläche zu Quiz, Selbstkontrolle, Profil oder Abschluss. Offene Punkte in der Abschlussliste sind direkt erreichbar.
- **Werkstatt.** Der simulierte Browser-Tab zeigt den eigenen title. Die Dateiprüfung zählt IDs und überprüft lokale Sprungziele auch auf Unterseiten. Dateinamen öffnen den passenden Editor. „Nur verknüpftes CSS anzeigen“ macht sichtbar, ob die aktuelle Seite auf style.css verweist. Die Probe wertet die lokale Verknüpfung aus und ersetzt keinen vollständigen Browsertest.
- **Notepad++.** Einzeldateien und ZIP enthalten den eingegebenen Quelltext. Bis 1.62.0 ergänzte der Export automatisch das HTML-Grundgerüst und die CSS-Verknüpfung. Bei alten Entwürfen fehlende Angaben selbst ergänzen. Das freie Labor beginnt bei neuen Entwürfen mit verknüpfter CSS-Datei.
- **Prüfung am 29.12.2026.** 82 Node-Tests und 452 Browserprüfungen in Edge und Chrome bestanden. Direkter Dateistart, Wiedereinstieg in Zeile 2 sowie CSS-Probe im großen und schmalen Fenster kontrolliert. Aufbau der ZIP-Dateien einschließlich Kommentaren und Umlauten geprüft.

## Änderungen in 1.62.0

- **Code und Wirkung vergleichen.** In den Einheiten 01 bis 09 wechseln die Lernenden zwischen fest vorgegebenen Beispielen. In 01 werden Start-Tag, Inhalt und End-Tag passend zur Auswahl gezeigt. Weitere Beispiele behandeln unter anderem Tab-Titel und Überschrift, Listenzeichen, Linkziele, Bildbeschreibungen, Tabellenköpfe, Videobedienung und die erste CSS-Farbe. Die Beispiele verändern weder Entwurf noch Lernstand.
- **Einfach anfangen.** Die Werkstatt der Einheiten 01 bis 04 beginnt bei einem reinen HTML-Entwurf mit einer reduzierten Werkzeugleiste. „Mehr Werkzeuge“ zeigt die übrigen Funktionen. Bei vorhandenen Unterseiten oder CSS ist die erweiterte Ansicht von Anfang an sichtbar. Die Dateien bleiben beim Umschalten erhalten.
- **Gezielt üben.** Alle 16 Einheiten zeigen das nächste offene technische Kriterium mit einem konkreten Hinweis. „Stelle zeigen“ führt zu erkannten Textstellen. Andernfalls führt der Sprung zur passenden Datei oder zur Schaltfläche für eine neue Unterseite. Die Lernenden schreiben die Korrektur selbst. Die Anzeige folgt dem Code auch bei ausgeschalteter Live-Vorschau.
- **Rückmeldung finden.** „Auftrag prüfen“ bringt die Rückmeldung in den sichtbaren Bereich. „Weiter im Code“ führt zurück. Nach Änderungen aktualisieren sich bereits geöffnete Prüfergebnisse. Am Ende ist der Link zur nächsten Einheit direkt sichtbar.
- **HTML genauer prüfen.** Bei den ausdrücklich geübten Tag-Paaren berücksichtigt WebLab auch den Quelltext, weil Browser fehlende Tags teilweise selbst ergänzen. Für 01 bis 03 gibt es zusätzlich Hinweise zu Abweichungen vom gemeinsamen Text. Diese Hinweise sperren keine Punkte. In 03 muss auf zwei Unterüberschriften je ein Absatz folgen, in 04 müssen drei Einträge je Liste zusammengehören.
- **Zusammenhängendes Projekt.** 05 prüft ein eindeutiges Sprungziel, die Datei kontakt.html und deren Rücklink. 06 lehnt den vorgegebenen alt-Platzhalter und ungültige Bildgrößen ab. Die Bildbeschreibung steht beim Einfügen vor der langen Datenadresse. 08 prüft einen Absatz direkt nach dem Video. 16 prüft den Rücklink und die gemeinsame CSS-Verknüpfung auf der Kontaktseite. Für extern bearbeitete Seiten index.html und kontakt.html gemeinsam laden.

Die Beispiele sind didaktisch vereinfachte Vergleiche. Der eigene Code läuft in einer isolierten Vorschau. Externe Ressourcen, Navigation und Skripte sind eingeschränkt. Das exportierte Projekt im Browser testen, insbesondere Links, Medien, Pfade und schmale Ansichten. Den Aussaat-Clip separat unter `medien/aussaat.webm` ablegen. Dateien in Notepad++ bearbeiten, mit Strg+S speichern und im Browser mit F5 neu laden.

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
| Weitere Übungen | `development/src/exercises.js`, `exercise-panel.js`, `debugging.js`, `extensions.js`, `review.js`, `glossary.js` |
| Lokale Daten | `development/src/state.js`, `exercise-state.js`, `nagold.js` für EP, `profile.js` |
| Prüfungen und Build | `development/tests/`, `development/tools/`, `.github/workflows/pages.yml` |

1. Änderungen in den Quellen vornehmen. Neue Module in `development/tools/build-site.mjs` eintragen. Version in `package.json` und `content.js` gleich halten. Im Versionsverlauf steht der neueste Eintrag oben.
2. `npm run build` erzeugt das klassische Skript `weblab.js` im Projektstamm sowie die erlaubten öffentlichen Dateien in `dist/`. Das Skript mit den Quellen einchecken. Es wird nicht von Hand bearbeitet.
3. `npm test` und `npm run qa` ausführen. Die Browserprüfung arbeitet mit einem eigenen Testprofil. Den Dateistart zusätzlich kontrollieren. Optional stellt `npm run serve` die Fassung auf dem lokalen Prüfserver bereit.
4. Nur die geprüften Dateien nach main übernehmen. GitHub Actions prüft, baut und veröffentlicht ausschließlich `dist/`. Danach die ausgelieferten Dateien mit dem lokalen Build vergleichen. Temporäre Ausgaben werden nicht als neue Versionen aufbewahrt.

## Prüfung und offene Punkte

1.62.0 am 29.12.2026 lokal geprüft. Der Build, 78 Node-Tests und 436 Browserprüfungen in Edge sind bestanden. Die Prüfungen umfassen auch den Wechsel der Beispiele bei 360 Pixel Breite, das Markieren einer Textstelle, das Zurückspringen zur Korrektur, die reduzierte Werkzeugleiste und typische Fehler. Den direkten Dateistart zusätzlich in Chrome mit separatem Testprofil geprüft. Alle 16 Einheiten ließen sich mit den lokalen Referenzentwürfen der Reihe nach abschließen. Sichtprüfung von Einheit 01 auf breitem und schmalem Bildschirm. Dies ist eine technische Erprobung. Ein Unterrichtstest mit Lernenden steht noch aus.

**Veröffentlicht** mit Commit `b48ae73`. Der [Pages-Lauf 52560051589](https://github.com/JakobSawazki/WebLab/actions/runs/52560051589) bestätigte 78 Tests und 436 Browserprüfungen in Chrome. Die ausgelieferten Dateien index.html, styles.css und weblab.js stimmen nach Vereinheitlichung der Zeilenenden mit dem lokalen Veröffentlichungspaket überein. Das frühere Projektprotokoll wurde inhaltsgleich als `verlauf.md` übernommen. Die lokalen Rückfragen, Lösungen und Unterrichtsoriginale sind von der Veröffentlichung ausgeschlossen.

**Wartungshinweis** aus dem erfolgreichen Pages-Lauf vom 29.12.2026. GitHub meldet für mehrere ältere Veröffentlichungsaktionen noch Node 20 als Ziel und führt sie mit Node 24 aus. Beim nächsten Wartungstermin die Versionen der Actions prüfen. Die Warnung betrifft die Veröffentlichung und hat keine Auswirkung auf den Dateistart der Lernenden.

Offene Rückmeldungen stehen ausschließlich in der lokalen `tasks.md`. Aktuell sind dies Punkt 3 zur zusätzlichen Lehrkraftübersicht, Punkt 4 zu Rückmeldungen aus dem Unterricht und Punkt 5 zu realen Schulgeräten und Hilfstechniken. Nummern bleiben erhalten. Nach Erledigung werden Frage und Antwort dort entfernt und das Ergebnis mit Datum und Prüfung hier festgehalten. Bei der Erprobung besonders beobachten, ob Lernende den nächsten Schritt nach einem Fehler ohne Hilfe der Lehrkraft finden.
