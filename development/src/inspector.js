import { inspectProject } from "./pages.js";
import { preview } from "./checks.js";
import { esc } from "./html.js";
import { icon } from "./icons.js";

export function inspectorView() {
  return `<div class="page-inspector">
    <div id="lensStatus" hidden>Code-Lupe · Markierung nur in der Vorschau
      <button type="button" class="text-link lens-nav" id="lensToCode">Zum Code ↑</button></div>
    <div id="previewTab" class="browser-title">${icon("browser")}<span></span></div>
    <div id="styleTest" hidden>
      <label class="check-row"><input id="linkedOnly" type="checkbox"> Nur verknüpftes CSS anzeigen</label>
      <p id="styleHint"></p>
    </div>
  </div>`;
}

function fileButton(file) {
  return `<button type="button" class="project-file" data-open-file="${esc(file)}">${icon("code")}${esc(file)}</button>`;
}

function reportView(report, checkCSS) {
  const files = [], jumps = [], styles = [];
  for (const page of report) {
    const start = fileButton(page.page);
    for (const link of page.links) files.push(link.exists
      ? `<li class="pass">${start} → ${fileButton(link.target)} ✓<span class="sr-only"> Datei vorhanden</span></li>`
      : `<li class="open">${start} → ${esc(link.target)}<span class="link-hint">Datei fehlt. Prüfe den Namen oder lege sie über „+ Unterseite“ an.</span></li>`);
    for (const jump of page.jumps) {
      const hint = jump.count === null ? "Zieldatei fehlt." : jump.count === 0
        ? `Ziel fehlt. Ergänze id="${esc(jump.fragment)}" am gewünschten Element.`
        : jump.count === 1 ? "✓ Ziel gefunden" : `Diese ID kommt ${jump.count}-mal vor. Vergib sie nur einmal.`;
      jumps.push(`<li>${start} → ${esc(jump.target)}#${esc(jump.fragment)}<span class="link-hint">${hint}</span></li>`);
    }
    if (checkCSS) styles.push(`<li>${start} ${page.linked ? "✓ style.css verknüpft" : "· Link zu style.css fehlt"}</li>`);
  }
  const group = (name, list) => list.length ? `<h4>${name}</h4><ul class="link-list">${list.join("")}</ul>` : "";
  return group("Seiten wechseln", files) + group("Sprungziele", jumps) + group("Gestaltung", styles) ||
    '<p class="muted">Ergänze einen Link, um hier sein Ziel zu prüfen.</p>';
}

export function previewProject(draft, file, unit, show = preview) {
  const report = inspectProject(draft);
  const page = report.find((p) => p.page === file);
  const title = document.querySelector("#previewTab");
  title.hidden = unit === "l1" && !page.title;
  title.querySelector("span").textContent = page.title || file + " · noch kein Tab-Titel";
  const checkCSS = !!draft.css.trim() || unit === "lab" || Number(unit.slice(1)) >= 9;
  const linkedOnly = document.querySelector("#linkedOnly").checked;
  document.querySelector("#styleTest").hidden = !checkCSS;
  const hint = document.querySelector("#styleHint");
  hint.classList.toggle("missing-style", !page.linked);
  hint.textContent = page.linked ? "Diese Seite ist mit style.css verbunden." :
    (linkedOnly ? "Die Regeln aus style.css fehlen hier. " : "Die Live-Vorschau zeigt dein CSS auch ohne Verknüpfung. ") +
    'Für den Projektordner fehlt im head von ' + file + ' die Zeile <link rel="stylesheet" href="style.css">.';
  const box = document.querySelector("#linkReport");
  const content = reportView(report, checkCSS);
  if (box.innerHTML !== content) box.innerHTML = content;
  const html = file === "index.html" ? draft.html : draft.pages.find((p) => p.name === file).html;
  return show(html, linkedOnly && !page.linked ? "" : draft.css);
}
