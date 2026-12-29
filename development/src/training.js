import { lessons } from "./content.js";
import { trainings, TRAINING_LIMIT, trainingFields } from "./training-sets.js";
import { checkLesson, preview } from "./checks.js";
import { linksStylesheet } from "./pages.js";
import { bindCodeEditor } from "./editor.js";
import { esc } from "./html.js";
import { icon } from "./icons.js";

const filenames = { html: "index.html", contact: "kontakt.html", css: "style.css" };

export function canTrain(phase, state) {
  return lessons.some((l) => l.group === phase - 1) &&
    lessons.every((l) => l.group >= phase || state.completed.includes(l.id));
}

export function trainingInvite(phase, state, dev) {
  if (!dev && !canTrain(phase, state))
    return `<p class="training-lock">${icon("lock")} Nach Etappe ${phase} kannst du hier zwei Aufgaben ohne Vorlage lösen.</p>`;
  const links = trainings.filter((t) => t.key.startsWith(String(phase))).map((t) => {
    const saved = state.training[t.key];
    const started = trainingFields(t).some((field) => saved?.[field]?.trim());
    const status = saved?.solved ? "✓ Gelöst" : started ? "Weiterarbeiten" : t.minutes + " Min.";
    return `<a class="training-link" href="#training/${t.key}">
      <span><small>${t.key.toUpperCase()} · ${status}</small>${esc(t.name)}</span>${icon("arrow")}</a>`;
  });
  return `<aside class="panel training-invite" aria-label="Freiwilliges Training für Etappe ${phase}">
    <div><h3>Ohne Vorlage üben</h3><span class="muted">Freiwillig · getrennt vom Projekt</span></div>
    ${links.join("")}</aside>`;
}

export function trainingView(t, dev) {
  const fields = trainingFields(t);
  return `<section class="training" aria-labelledby="trainingTitle">
    <div class="training-nav">
      <a href="#path">${icon("arrow-left")} Lernpfad</a>
      <span>Etappe ${t.key[0]} · Aufgabe ${t.key[1].toUpperCase()} · ca. ${t.minutes} Min.</span>
    </div>
    <h2 id="trainingTitle">${esc(t.name)}</h2>
    <p>${esc(t.task)}</p>
    ${dev ? '<p class="teacher-note">Entwicklermodus · Änderungen im Training werden nicht gespeichert.</p>' : ""}
    <div class="training-layout">
      <div class="training-brief">
        <h3>Dein Auftrag</h3>
        <ol id="trainingGoals">${t.goals.map((g, i) =>
          `<li><span class="goal-mark" aria-hidden="true">${i + 1}</span><span>${esc(g.label)}</span></li>`).join("")}</ol>
      </div>
      <div class="training-work">
        <div class="training-files">
          ${fields.length === 1 ? `<strong>${icon("code")} Code · index.html</strong>` :
            fields.map((f) => `<button type="button" class="button secondary" data-train-file="${f}" aria-controls="pane-${f}" aria-pressed="${f === "html"}">${filenames[f]}</button>`).join("")}
        </div>
        ${fields.map((f) => `<div id="pane-${f}" ${f === "html" ? "" : "hidden"}>
          <div class="code-surface">
            <pre class="line-numbers" aria-hidden="true"></pre>
            <textarea class="code" aria-label="Training · ${filenames[f]}" aria-describedby="trainingKeys" data-train-editor="${f}" placeholder="${f === "css" ? "Schreibe hier dein CSS." : "Schreibe hier dein HTML."}" maxlength="${TRAINING_LIMIT}" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
          </div>
          <div class="editor-position"></div>
        </div>`).join("")}
      </div>
      <div class="training-preview">
        <div class="training-tab">${icon("browser")}<strong>Vorschau</strong><span></span></div>
        <iframe sandbox="" title="Vorschau der Trainingsaufgabe" referrerpolicy="no-referrer"></iframe>
        ${fields.includes("css") ? '<small id="trainingCSS"></small>' : ""}
        ${fields.includes("contact") ? '<small>Wechsle die Seite oben im Editor. Teste beide Links im entpackten ZIP.</small>' : ""}
      </div>
      <div class="training-review">
        <div class="actions">
          <button type="button" class="button" id="trainingCheck">${icon("check")} Prüfen</button>
          <span role="status" id="trainingResult">Probiere es zuerst selbst. Nach der Prüfung kannst du Tipps abrufen.</span>
        </div>
        <div id="trainingHelp" hidden>
          <strong id="trainingFocus"></strong>
          <div class="actions">
            <button type="button" class="button secondary" id="trainingThink" aria-expanded="false" aria-controls="trainingThought">1. Denkfrage</button>
            <button type="button" class="button secondary" id="trainingTip" aria-expanded="false" aria-controls="trainingHint" hidden>2. Tipp</button>
            <button type="button" class="button secondary" id="trainingEdit"></button>
          </div>
          <p id="trainingThought" hidden></p>
          <p id="trainingHint" hidden></p>
        </div>
        <div id="trainingPractice" hidden></div>
        <div id="trainingDone" hidden>
          <h3>Erkläre dein Ergebnis</h3><p>${esc(t.explain)}</p>
          ${t.key.endsWith("a") ? `<a href="#training/${t.key[0]}b">Aufgabe B öffnen ${icon("arrow")}</a>` : '<a href="#path">Zurück zum Lernpfad</a>'}
        </div>
      </div>
    </div>
    <div class="training-bottom">
      <button type="button" class="button secondary" id="trainingZip">${icon("download")} Übung als ZIP</button>
      <small id="trainingKeys">Tab rückt ein. Mit Esc und dann Tab verlässt du den Editor. Dein Projekt bleibt unverändert.</small>
    </div>
  </section>`;
}

const parse = (s) => new DOMParser().parseFromString(s, "text/html");

function evaluate(t, draft) {
  // Check the two pages separately. A title in index.html cannot satisfy kontakt.html.
  const results = new Map();
  for (const page of ["html", "contact"]) {
    const goals = t.goals.filter((g) => (g.file === "contact") === (page === "contact"));
    if (!goals.length) continue;
    const doc = parse(draft[page]);
    const criteria = goals.filter((g) => !g.check.test).map((g) => g.check);
    const checks = checkLesson({ criteria }, draft[page], draft.css || "", () => doc);
    for (const g of goals) {
      const result = g.check.test ? {passed: g.check.test(doc)} : checks.shift();
      results.set(g, { ...result, passed: result.passed && !result.compare });
    }
  }
  return t.goals.map((g) => results.get(g));
}

export function bindTraining(t, saved, persist, exportFiles, practise) {
  const root = document.querySelector(".training");
  const find = (s) => root.querySelector(s);
  const fields = trainingFields(t);
  const draft = Object.fromEntries(fields.map((f) => [f, saved?.[f] || ""]));
  const onCheck = practise?.("t" + t.key, find("#trainingPractice"), draft);
  const editors = {}, marks = [...root.querySelectorAll(".goal-mark")];
  const buttons = [...root.querySelectorAll("[data-train-file]")];
  const help = find("#trainingHelp"), done = find("#trainingDone"), result = find("#trainingResult");
  const think = find("#trainingThink"), tip = find("#trainingTip");
  const thought = find("#trainingThought"), hint = find("#trainingHint");
  let active = "html", checked = false, timer;

  function refresh() {
    clearTimeout(timer);
    if (!root.isConnected) return;
    const field = active === "contact" ? "contact" : "html";
    const doc = parse(draft[field]);
    const linked = linksStylesheet(doc);
    find(".training-tab span").textContent = doc.title.trim() || filenames[field];
    find("iframe").srcdoc = draft[field].trim()
      ? preview(draft[field], linked ? draft.css || "" : "")
      : preview('<p>Hier erscheint deine Seite, sobald du HTML eingibst.</p>', "p{font:1rem/1.5 system-ui;color:#475569;margin:1.2rem}");
    if (fields.includes("css")) find("#trainingCSS").textContent = linked
      ? "style.css ist verknüpft." : "Die Vorschau verwendet CSS erst nach dem Verknüpfen.";
  }

  function select(file) {
    active = file;
    for (const f of fields) find("#pane-" + f).hidden = f !== file;
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.trainFile === file));
    refresh();
    editors[file].focus();
  }

  function resetResults() {
    if (!checked) return;
    checked = false;
    done.hidden = help.hidden = true;
    result.textContent = "Code geändert. Prüfe deinen neuen Stand.";
    marks.forEach((mark, i) => {
      mark.textContent = i + 1;
      mark.parentElement.removeAttribute("data-result");
    });
  }

  for (const f of fields) {
    const pane = find("#pane-" + f);
    const editor = editors[f] = pane.querySelector("textarea");
    editor.value = draft[f];
    bindCodeEditor(editor, pane.querySelector("pre"), pane.querySelector(".editor-position"));
    editor.addEventListener("input", () => {
      draft[f] = editor.value;
      persist({ ...draft });
      resetResults();
      clearTimeout(timer);
      timer = setTimeout(refresh, 180);
    });
  }
  for (const b of buttons) b.onclick = () => select(b.dataset.trainFile);
  find("#trainingZip").onclick = () => exportFiles(Object.fromEntries(fields.map((f) => [filenames[f], draft[f]])));
  think.onclick = () => {
    thought.hidden = !thought.hidden;
    think.setAttribute("aria-expanded", String(!thought.hidden));
    tip.hidden = false;
  };
  tip.onclick = () => {
    hint.hidden = !hint.hidden;
    tip.setAttribute("aria-expanded", String(!hint.hidden));
  };
  function check(interactive) {
    refresh();
    checked = true;
    const checks = evaluate(t, draft);
    if (interactive) onCheck?.(draft, checks);
    const open = checks.findIndex((c) => !c.passed);
    marks.forEach((mark, i) => {
      mark.textContent = checks[i].passed ? "✓" : i + 1;
      mark.parentElement.dataset.result = checks[i].passed ? "ok" : i === open ? "next" : "open";
    });
    const passed = checks.filter((c) => c.passed).length;
    help.hidden = open === -1;
    done.hidden = !help.hidden;
    if (open === -1) {
      if (interactive) persist({ ...draft, solved: true });
      result.textContent = "Alle " + passed + " Kriterien erfüllt. Vergleiche die Vorschau mit deinem Auftrag.";
    } else {
      const g = t.goals[open], file = filenames[g.file];
      result.textContent = `${passed} von ${checks.length} erfüllt. Weiter mit Punkt ${open + 1} in ${file}.`;
      find("#trainingFocus").textContent = g.label;
      thought.hidden = hint.hidden = tip.hidden = true;
      for (const b of [think, tip]) b.setAttribute("aria-expanded", "false");
      thought.textContent = g.thought;
      hint.textContent = checks[open].tip || checks[open].compare || g.hint;
      const edit = find("#trainingEdit");
      edit.textContent = "Zu " + file;
      edit.onclick = () => {
        select(g.file);
        const at = checks[open].at;
        if (at != null) editors[g.file].setSelectionRange(at, at);
      };
    }
    if (interactive) find(".training-review").scrollIntoView({ block: "nearest" });
  }
  find("#trainingCheck").onclick = () => check(true);
  if (saved?.solved) check(false);
  else refresh();
}
