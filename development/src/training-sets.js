// Short, independent classroom tasks. Each criterion has a question and a more concrete cue.
const goal = (label, check, thought, hint, file = check.cssSelector ? "css" : "html") =>
  ({ label, check, thought, hint, file });
const title = (text) => goal(`Hauptüberschrift „${text}“`,
  {selector:"h1", pair:"h1", classText:[text]},
  "Welches Element nennt das Thema der ganzen Seite?",
  "Umschließe die Überschrift mit <h1> und </h1>.");
const cssFile = goal("style.css im Kopf von index.html verknüpfen", { stylesheet:true },
  "Wo liest der Browser, welche Datei die Darstellung bestimmt?",
  'Im head braucht das link-Element rel="stylesheet" und href="style.css".');
const intro = goal("Beschreibe das Angebot der Garten-AG in einem Absatz im Hauptbereich. Schreibe mindestens 20 Zeichen.",
  {selector:"main p", text:20}, "Welcher Bereich enthält den Hauptinhalt?",
  "Schreibe zwischen <main> und </main> einen Absatz mit p.");
// Keep headings and results with their own caption, even if another table is present.
function harvest(doc) {
  return [...doc.querySelectorAll("table")].find((table) => table.caption?.textContent.trim() === "Ernte");
}
function harvestRows(doc) {
  return [...(harvest(doc)?.rows || [])].filter((row) => row.cells.length === 2);
}
const twoColumns = goal("Zwei beschriftete Spaltenköpfe in einer Zeile mit passendem scope",
  {test: (doc) => harvestRows(doc).some((row) =>
    [...row.cells].every((cell) => cell.matches('th[scope="col"]') && cell.textContent.trim()))},
  "Welche Zellen beschreiben, was in den Spalten steht?",
  'Verwende zweimal <th scope="col"> in derselben Tabellenzeile.');
const padding = goal("Gib .karte einen Innenabstand.",
  {cssSelector:".karte",property:"padding"}, "Welcher Abstand liegt zwischen Inhalt und Rahmen?",
  "Die Eigenschaft heißt padding. Gib eine Zahl mit Einheit an, etwa 1rem.");

export const trainings = [
  {
    key: "1a", name: "Einladung zur Pflanzaktion", minutes: 5,
    task: "Schreibe nur den sichtbaren Teil der Einladung für die Garten-AG. Setze alle End-Tags selbst.",
    goals: [
      title("Pflanzaktion"),
      goal("Hebe in einem Absatz „Mittwoch“ als besonders wichtig hervor.", {selector:"p strong", pair:"strong", classText:["Mittwoch"]},
        "Wo endet der wichtige Teil innerhalb des Satzes?", "Setze das Wort allein in strong. Schließe strong vor dem End-Tag des Absatzes."),
      goal("Darunter eine Unterüberschrift „Treffpunkt“", {selector:"p + h2", pair:"h2", classText:["Treffpunkt"]},
        "Welche Ebene folgt unter einer h1?", "Setze direkt nach dem Absatz ein h2-Element."),
      goal("Direkt unter „Treffpunkt“ ein Absatz mit mindestens acht Zeichen", {selector:"h2 + p", text:8, pair:"p"},
        "Wie beginnt nach der Überschrift ein eigener Gedanke?", "Verwende ein p-Element direkt nach der h2 und schließe alle Absätze."),
    ],
    explain: "Zeige, welche beiden Tags innerhalb eines anderen Elements liegen. Warum schließt du das innere zuerst?",
  },
  {
    key: "1b", name: "Die Saatgutbörse im Browser", minutes: 8,
    task: "Erstelle eine ganze deutschsprachige HTML-Datei. Der Tab und die sichtbare Überschrift bekommen unterschiedliche Texte.",
    goals: [
      goal("Beginne mit der HTML-Dokumenttypangabe.", {doctype:true}, "Was gehört vor das html-Element?", "Die erste Zeile lautet <!doctype html>."),
      goal("Umschließe das Dokument mit html und kennzeichne die Sprache Deutsch.", {selector:'html[lang="de"]',pair:"html"},
        "Wo wird die Sprache der Seite angegeben?", 'Setze lang="de" ins öffnende html-Tag und schließe html ganz am Ende.'),
      goal("Zeichensatz UTF-8 im Kopf", {selector:'head meta[charset="utf-8"]'},
        "Wie erfährt der Browser, wie er das ö lesen soll?", 'Im head hilft <meta charset="utf-8">.'),
      goal("Tab-Titel „Garten-AG“ im Kopf", {selector:"head title", pair:"title", within:"head", classText:["Garten-AG"]},
        "Wo stehen Angaben, die nicht auf der Seite erscheinen?", "Setze title in head und schreibe beide End-Tags."),
      goal("Hauptüberschrift „Saatgutbörse“ im sichtbaren Bereich", {selector:"body h1", pair:"h1", within:"body", classText:["Saatgutbörse"]},
        "In welches Element kommt die eigentliche Seite?", "Umschließe deine h1 mit dem body-Element. Der body folgt nach </head>."),
    ],
    explain: "Was musst du ändern, wenn im Browser-Tab „Frühling“ stehen soll, auf der Seite aber weiter „Saatgutbörse“?",
  },
  {
    key: "2a", name: "Vom Material zum Ablauf", minutes: 7,
    task: "Bereite eine kleine Anleitung für die Aussaat vor. Besucher sollen direkt zur Schrittfolge springen können.",
    goals: [
      goal("Sprunglink mit lesbarem Text zum Ziel ablauf", {selector:'a[href="#ablauf"]',text:3},
        "Woran erkennt der Browser einen Sprung auf derselben Seite?", 'Setze die Raute vor ablauf im Wert von href.'),
      goal("Drei Materialien in einer Liste mit Punkten", {selector:"ul > li",count:3,sameParent:true,text:2},
        "Ist die Reihenfolge der Materialien wichtig?", "Schreibe drei li-Elemente direkt in eine gemeinsame ul."),
      goal("Unterüberschrift als eindeutiges Sprungziel ablauf", {selector:"h2#ablauf",pair:"h2",uniqueId:"ablauf",text:3},
        "Welche Angabe verbindet die Überschrift mit dem Link?", 'Im Start-Tag der h2 steht id="ablauf" ohne Raute.'),
      goal("Drei Arbeitsschritte in einer nummerierten Liste", {selector:"ol > li",count:3,sameParent:true,text:2},
        "Was macht der Browser bei einer geordneten Liste selbst?", "Schreibe die drei Schritte als einzelne li-Elemente in eine ol."),
    ],
    explain: "Erkläre an deinem Code, wo die Raute steht und wo du sie weglässt.",
  },
  {
    key: "2b", name: "Unsere Ernte vergleichen", minutes: 7,
    task: "Lege eine Tabelle mit zwei Spalten an. Notiere die Pflanze und die Anzahl der Körbe. Die AG hat drei Körbe Bohnen und zwei Körbe Radieschen geerntet.",
    goals: [
      goal("Eine Tabelle mit der Beschriftung „Ernte“", {test: (doc) => !!harvest(doc)},
        "Was beschreibt die ganze Tabelle?", "Setze caption direkt nach dem Start-Tag der Tabelle."),
      twoColumns,
      goal("Je eine Datenzeile für Bohnen und Radieschen mit der passenden Anzahl Körbe", {test: (doc) => {
        const rows = harvestRows(doc).filter((row) => [...row.cells].every((c) => c.localName === "td"));
        return [["Bohnen", /\b(3|drei)\b/i], ["Radieschen", /\b(2|zwei)\b/i]].every(([plant, amount]) =>
          rows.some(({cells}) => [...cells].some((cell, i) =>
            cell.textContent.trim().toLowerCase() === plant.toLowerCase() && amount.test(cells[1-i].textContent))));
      }},
        "Was steht nebeneinander und was untereinander?", "Schreibe pro Zeile den Namen in eine td-Zelle und die Anzahl in eine zweite. Prüfe, ob die Zahlen zur richtigen Pflanze gehören."),
    ],
    explain: "Lies eine Datenzeile mit den passenden Spaltenüberschriften vor. Was würde ohne die Kopfzeile fehlen?",
  },
  {
    key: "3a", name: "Zwei Hinweise hervorheben", minutes: 8,
    task: "Erstelle eine Infoseite zum Gießdienst. Wechsle zwischen HTML und CSS. Beide Hinweise sollen dieselbe Gestaltung haben.",
    goals: [
      title("Gießdienst"),
      goal("Zwei Absätze mit der gemeinsamen Klasse hinweis", {selector:"p.hinweis",count:2,text:3},
        "Welche Kennzeichnung darf mehrmals vorkommen?", 'Gib jedem Absatz class="hinweis" mit.'),
      cssFile,
      goal("Eine Schriftfarbe für .hinweis", {cssSelector:".hinweis",property:"color"},
        "Wie wählst du eine Klasse im CSS aus?", "Schreibe den Punkt vor hinweis. In die geschweiften Klammern gehört color mit einem Farbwert."),
      goal("Eine Schriftfamilie für body", {cssSelector:"body",property:"font-family"},
        "Welche Schrift sollen beide Hinweise erben?", "Gib in der body-Regel eine font-family mit Ersatzschrift an."),
    ],
    explain: "Ändere die Farbe an einer Stelle. Warum reagieren beide Hinweise?",
  },
  {
    key: "3b", name: "Eine Karte für das Kräuterbeet", minutes: 8,
    task: "Gestalte einen Bereich mit gut erkennbaren Grenzen. Probiere nach der Prüfung verschiedene Abstände aus.",
    goals: [
      goal("Ein Abschnitt der Klasse karte mit mindestens zehn Zeichen Text", {selector:"section.karte",text:10},
        "Wie fasst du eine Überschrift und einen Satz zusammen?", 'Schreibe im Start-Tag der section class="karte".'),
      cssFile, padding,
      goal("Ein Rahmen für .karte", {cssSelector:".karte",property:"border"},
        "Welche drei Angaben bestimmen einen sichtbaren Rahmen?", "Gib für border eine Breite, einen Stil wie solid und eine Farbe an."),
      goal("Ein Außenabstand für .karte", {cssSelector:".karte",property:"margin"},
        "Wie trennst du die Karte von anderen Bereichen?", "Verwende margin und eine Länge mit Einheit."),
    ],
    explain: "Erhöhe nur den Innenabstand. Zeige am Rahmen, was sich anders verhält als bei einem größeren Außenabstand.",
  },
  {
    key: "4a", name: "Hin und zurück", minutes: 10,
    task: "Die Garten-AG braucht zwei verknüpfte Seiten. Verwende für die Übung erfundene Angaben. Schreibe keine privaten Kontaktdaten.",
    goals: [
      goal("Auf der Startseite eine Hauptüberschrift im Kopfbereich", {selector:"header h1",pair:"h1",text:3},
        "Welcher Bereich begrüßt Besucher?", "Die sichtbare h1 gehört in header. Im head stehen Angaben für den Browser."),
      goal("In der Navigation ein Link zu kontakt.html", {selector:"nav a[href]",target:"kontakt.html",text:3},
        "Welche Datei liegt neben index.html?", "Setze das a-Element in nav. Gib als href nur den Dateinamen der zweiten Seite an."),
      intro,
      goal("Auf der Kontaktseite eine eigene Hauptüberschrift", {selector:"h1",pair:"h1",text:3},
        "Woran sehen Besucher, auf welcher Seite sie gerade sind?", "Wechsle zu kontakt.html und schreibe dort eine h1.", "contact"),
      goal("Auf der Kontaktseite einen Rücklink zu index.html setzen", {selector:"a[href]",target:"index.html",text:3},
        "Wo soll ein Klick auf „Zurück“ hinführen?", "Verlinke in kontakt.html die Datei index.html mit einem verständlichen Text.", "contact"),
    ],
    explain: "Entpacke dein ZIP und öffne index.html im Browser. Teste den Hin- und Rückweg. Was passiert, wenn du eine der Dateien umbenennst?",
  },
  {
    key: "4b", name: "Die Seite vor der Freigabe prüfen", minutes: 10,
    task: "Erstelle für die Garten-AG einen kurzen Bericht. Dokumentiere nur Tests, die du selbst durchgeführt hast.",
    goals: [
      title("Gartenbericht"), intro,
      goal("Ein aufklappbarer Abschnitt mit dem Titel „Meine Tests“", {selector:"details > summary",classText:["Meine Tests"]},
        "Welches Element zeigt einen Inhalt erst beim Öffnen?", "Der Titel gehört in ein summary direkt innerhalb von details."),
      goal("Darin zwei nummerierte Testergebnisse mit je mindestens 15 Zeichen", {test: (doc) =>
        [...doc.querySelectorAll("details ol")].some((list) =>
          list.closest("details").querySelector(":scope > summary")?.textContent.trim() === "Meine Tests" &&
          [...list.children].filter((item) => item.matches("li") && item.textContent.trim().length >= 15).length >= 2)},
        "Hast du zum Beispiel den Tab-Titel und die schmale Ansicht geprüft?", "Verwende innerhalb von details eine ol und schreibe jedes Ergebnis in ein li."),
      goal("Eine Quellenangabe als Absatz im Fußbereich mit mindestens 15 Zeichen", {selector:"footer p",text:15},
        "Von wem stammen die verwendeten Texte?", "Schreibe in footer einen Absatz zur Herkunft deiner Inhalte."),
    ],
    explain: "Klappe deine Ergebnisse auf. Erkläre deinem Partner einen Test so genau, dass er ihn wiederholen kann.",
  },
];

export const TRAINING_LIMIT = 12000;
export function trainingFields(training) {
  return ["html", "contact", "css"].filter((file) => training.goals.some((g) => g.file === file));
}
