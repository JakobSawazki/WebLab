import { esc } from "./html.js";
import { icon } from "./icons.js";

// Only fixed, local teaching examples. Never insert an editor value here.
const heading = '<span class="sample-heading">Unser Schulgarten</span>';
const list = (tag) => `<${tag}>\n  <li>Erde</li>\n  <li>Samen</li>\n</${tag}>`;
const tab = (title) => `<span class="sample-tab">${title}</span>${heading}`;
const caption = "Zwei Beete: Radieschen links, Bohnen rechts.";
const imageCode = `<img src="bilder/beetplan.png"\n     alt="${caption}">`;
const clip = (controls) => `<video${controls} width="240">\n  <source src="medien/aussaat.webm" type="video/webm">\n</video>`;
const examples = {
  l1: {
    question: "Was passiert mit dem Text, wenn du die Tags wechselst?",
    choices: [
      ["Überschrift", "<h1>Unser Schulgarten</h1>", heading,
        "h1 nennt das Thema der Seite. Die Tags liest der Browser. Auf der Seite siehst du nur den Text dazwischen."],
      ["Absatz", "<p>Unser Schulgarten</p>", "Unser Schulgarten",
        "Der Text ist gleich geblieben. Die beiden p-Tags machen daraus einen normalen Absatz."],
      ["Wichtiges Wort", "<p>Unser <strong>Schulgarten</strong></p>", "Unser <strong>Schulgarten</strong>",
        "Nur „Schulgarten“ steht zwischen den strong-Tags. Das Wort ist wichtig und erscheint meistens fett."],
    ],
  },
  l2: {
    question: "Wie änderst du nur den Text im Browser-Tab?",
    choices: ["Garten-AG", "Projekttag"].map((title) => [
      title, `<head>\n  <title>${title}</title>\n</head>\n<body>\n  <h1>Unser Schulgarten</h1>\n</body>`,
      tab(title), "title im head benennt den Tab. Die sichtbare Überschrift im body bleibt gleich.",
    ]),
  },
  l3: {
    question: "Wie wird aus einer Textzeile ein Abschnitt?",
    choices: [
      ["Absatz", "<p>Mitmachen</p>\n<p>Wir säen im April.</p>", "Mitmachen<br><br>Wir säen im April.",
        "Hier liest der Browser zwei gleich wichtige Absätze."],
      ["Unterüberschrift", "<h2>Mitmachen</h2>\n<p>Wir säen im April.</p>", '<span class="sample-heading">Mitmachen</span>Wir säen im April.',
        "h2 gibt dem Abschnitt einen Namen. Wer die Seite überfliegt, findet „Mitmachen“ leichter."],
    ],
  },
  l4: {
    question: "Welche Tags ändern die Zeichen vor den Einträgen?",
    choices: [
      ["Punkte", list("ul"), list("ul"), "ul passt zum Material. Ob du zuerst Erde oder Samen holst, ist egal."],
      ["Zahlen", list("ol"), list("ol"), "ol gibt eine Reihenfolge vor. Die Zahlen ergänzt der Browser. Die li-Tags bleiben gleich."],
    ],
  },
  l5: {
    question: "Welche Stelle bestimmt das Ziel des Links?",
    choices: [
      ["Im Dokument", '<a href="#ideen">Ideen</a>', '<span class="sample-link">Ideen</span> → Abschnitt mit der ID „ideen“',
        "Die Raute vor ideen führt zur passenden Stelle auf derselben Seite."],
      ["Andere Datei", '<a href="ideen.html">Ideen</a>', '<span class="sample-link">Ideen</span> → Datei ideen.html',
        "Der Linktext bleibt gleich. Jetzt muss eine Datei namens ideen.html im selben Ordner liegen."],
    ],
  },
  l6: {
    question: "Was bleibt, wenn das Bild fehlt?",
    choices: [
      ["Mit Bild", imageCode, `<img src="assets/beetplan.png" alt="${caption}" width="240" height="135">`,
        "src nennt den Pfad zur Bilddatei. Im Beispiel liegt sie im Ordner bilder."],
      ["Ohne Bild", imageCode, esc(caption),
        "Der Code bleibt gleich. Kann der Browser das Bild nicht laden, hilft der alt-Text dabei, die Beete zuzuordnen."],
    ],
  },
  l7: {
    question: "Was unterscheidet den Spaltenkopf von einer Datenzelle?",
    choices: ["td", "th"].map((tag) => {
      const cell = tag === "td" ? "td" : 'th scope="col"';
      const code = `<table>\n  <tr><${cell}>Monat</${tag}></tr>\n  <tr><td>April</td></tr>\n</table>`;
      return [tag === "td" ? "Datenzelle" : "Spaltenkopf", code, code, tag === "td"
        ? "Beide Zellen sind gewöhnliche Datenzellen. Woher weiß jemand beim Vorlesen, wofür April steht?"
        : "th mit scope=\"col\" kennzeichnet „Monat“ als Überschrift für die ganze Spalte."];
    }),
  },
  l8: {
    question: "Wie lässt sich der Film direkt auf der Seite starten?",
    choices: ["", " controls"].map((controls) => [
      controls ? "Mit Bedienleiste" : "Ohne Bedienleiste", clip(controls),
      clip(controls).replace("medien/", "assets/").replace("<video", '<video aria-label="Aussaat im Schulgarten" preload="metadata"'),
      controls ? "Jetzt kannst du den Film starten und anhalten. Im eigenen Projekt brauchst du zusätzlich den richtigen Dateipfad."
        : "Ohne controls fehlen die Knöpfe zum Abspielen. Der Film zeigt, wie du das Beet vorbereitest, Samen aussäst und gießt.",
    ]),
  },
  l9: {
    question: "Welcher Teil der CSS-Regel ändert die Farbe?",
    choices: ["navy", "darkgreen"].map((color) => [
      color, `h1 { color: ${color}; }`, `<span class="sample-${color}">${heading}</span>Wir pflanzen Gemüse.`,
      `Die Überschrift ist jetzt ${color === "navy" ? "dunkelblau" : "dunkelgrün"}. Die Regel gilt nur für h1. Der Absatz behält seine Farbe.`,
    ]),
  },
};

function anatomy(index) {
  const tag = ["h1", "p", "strong"][index];
  return `<div class="tag-anatomy" role="group" aria-label="Die drei Teile des ${tag}-Elements">
    <div><code>&lt;${tag}&gt;</code><span>Start-Tag</span></div>
    <div><code>${index === 2 ? "Schulgarten" : "Unser Schulgarten"}</code><span>Inhalt</span></div>
    <div><code>&lt;/${tag}&gt;</code><span>End-Tag</span></div>
  </div>`;
}

function comparison(id, index) {
  const [, code, result, why] = examples[id].choices[index];
  const colored = code.split(/(<[^>]+>)/).map((part, i) =>
    i % 2 ? `<span>${esc(part)}</span>` : esc(part)).join("");
  return `<div class="compare-pair">
    <div><h4>${icon("code")}${id === "l9" ? "CSS" : "HTML"}</h4><pre><code>${colored}</code></pre></div>
    <div><h4>${icon("browser")}${id === "l5" ? "Link und Ziel" : "Im Browser"}</h4><div class="sample-page">${result}</div></div>
    </div>${id === "l1" ? anatomy(index) : ""}<p class="compare-why">${esc(why)}</p>`;
}

export function compareView(id) {
  const example = examples[id];
  if (!example) return "";
  return `<div class="compare" id="compare">
    <p class="eyebrow">Ausprobieren</p><h3 id="compareQuestion">${esc(example.question)}</h3>
    <div class="compare-switch" role="group" aria-labelledby="compareQuestion">${example.choices.map(([name], i) =>
      `<button type="button" aria-pressed="${i === 0}" data-compare="${i}">${esc(name)}</button>`).join("")}</div>
    <div id="compareResult" aria-live="polite" aria-atomic="true">${comparison(id, 0)}</div></div>`;
}

export function bindCompare(id) {
  const root = document.getElementById("compare");
  if (!root) return;
  const buttons = root.querySelectorAll("[data-compare]");
  for (const button of buttons) button.onclick = () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    for (const other of buttons) other.setAttribute("aria-pressed", String(other === button));
    root.querySelector("#compareResult").innerHTML = comparison(id, Number(button.dataset.compare));
  };
}
