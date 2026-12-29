import { altPlaceholder } from "./checks.js";
import { guidance } from "./guidance.js";
import { esc } from "./html.js";
import { icon } from "./icons.js";

// Prefer the order of the class assignment over the order of the report.
const order = { l5: [3, 2, 0, 4, 1], l9: [2, 1, 0], l15: [1, 0] };

export function nextStep(lesson, results, draft) {
  const count = results.filter((r) => r.passed).length;
  const index = (order[lesson.id] || results.map((_, i) => i)).find((i) => !results[i].passed);
  const total = results.length;
  if (index === undefined) {
    const difference = results.find((r) => r.compare);
    return { count, total, ready: true, reminder: difference && `${difference.label} · ${difference.compare}` };
  }
  const criterion = lesson.criteria[index], result = results[index];
  const file = result.file || (criterion.cssSelector ? "style.css" : "index.html");
  const source = file === "index.html" ? draft.html : "";
  let tip = result.tip || guidance[lesson.id].tips[index], start = result.at, length = 0;
  // Offer a selection, never an automatic edit. Missing end tags point to their opening.
  const text = criterion.image ? altPlaceholder : lesson.id === "l1"
    ? ["Mein Webprojekt", "Hier entsteht meine Seite.", "gemeinsam"][index] : null;
  if (start === undefined && text && source.includes(text)) {
    start = source.indexOf(text);
    // Put the caret before the word to wrap, so typing <strong> preserves it.
    length = criterion.pair === "strong" ? 0 : text.length;
    if (criterion.image) tip = "Ersetze den Platzhalter in alt durch eine Beschreibung der wichtigsten Bildinformation.";
  }
  if (lesson.id === "l2" && index === 0) start = 0;
  const line = start === undefined ? null : source.slice(0, start).split("\n").length;
  return { count, total, file, tip, start, length, line, addPage: result.addPage };
}

export function coachView() {
  return `<div class="code-coach" id="codeCoach">
    <div role="status" aria-atomic="true"><strong id="coachHeading"></strong><p id="coachTip"></p></div>
    <button class="button secondary" type="button" id="coachJump">${icon("code")}<span></span></button>
  </div>`;
}

export function showStep(step) {
  const node = document.getElementById("codeCoach");
  const title = step.ready ? "Alle Code-Kriterien erfüllt" : step.addPage ? "Kontaktseite anlegen"
    : step.file + (step.line ? ` · Zeile ${step.line}` : "");
  const heading = node.querySelector("#coachHeading"), tip = node.querySelector("#coachTip");
  const label = `${step.count} / ${step.total} · ${title}`;
  const message = step.ready ? step.reminder || "Vergleiche deine Vorschau mit dem Auftrag. Klicke dann auf „Auftrag prüfen“." : step.tip;
  if (heading.textContent !== label) heading.textContent = label;
  if (tip.textContent !== message) tip.textContent = message;
  node.toggleAttribute("data-ready", Boolean(step.ready));
  const jump = node.querySelector("#coachJump");
  jump.hidden = !!step.ready;
  jump.querySelector("span").textContent = step.addPage ? "Zu „+ Unterseite“" : step.line ? "Stelle zeigen" : "Zum Code";
}

export function feedbackView(lesson, results, step) {
  const items = results.map((r, i) => {
    const tip = r.tip || guidance[lesson.id].tips[i];
    return `<li class="${r.passed ? "pass" : "fail"}"><span aria-hidden="true">${r.passed ? "✓" : "○"}</span>
      ${esc(r.label)}<span class="sr-only">${r.passed ? " erfüllt" : " noch offen"}</span>
      ${r.passed && !r.compare ? "" : `<small class="criteria-tip">${esc(r.compare || tip)}</small>`}</li>`;
  }).join("");
  return `<p class="criteria-summary"><strong>${step.count} von ${step.total} Kriterien erfüllt.</strong></p>
    <ul class="criteria">${items}</ul>${step.ready
      ? '<p>Vergleiche das Ergebnis mit dem Arbeitsauftrag. Erkläre eine Änderung an deinem Code und beantworte den Verständnischeck.</p>'
      : `<button type="button" class="button secondary" data-revise>${icon("edit")}Weiter im Code</button>`}`;
}
