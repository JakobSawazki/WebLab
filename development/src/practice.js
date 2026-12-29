import { lessons } from "./content.js";
import { lessonAccess } from "./state.js";
import { topicOf } from "./practice-map.js";
import { forgetTopic, observeCode, observeQuiz } from "./practice-detection.js";
import { drills, fitsGap, gapFeedback } from "./practice-tasks.js";
import { icon } from "./icons.js";
import { esc } from "./html.js";

function origin(source) {
  const num = source.slice(1).split("-")[0].padStart(2, "0");
  if (source.startsWith("t")) return "Training " + source.slice(1).toUpperCase();
  if (source.startsWith("x")) return "Mini-Editor · Einheit " + num;
  return (source.startsWith("q") ? "Verständnischeck" : "Praxisauftrag") + " · Einheit " + num;
}

export function suggestions(state) {
  if (state.support.paused) return [];
  return state.support.items.filter(({source, repeat}) => {
    if (!repeat) return false;
    if (source.startsWith("t"))
      return lessons.every((l) => l.group >= Number(source[1]) || state.completed.includes(l.id));
    return lessonAccess(state, "l" + source.slice(1).split("-")[0]).unlocked;
  });
}

function openDrill(item, parent, solved, returnTo) {
  const drill = drills[topicOf(item)];
  const dialog = document.createElement("dialog");
  dialog.className = "quick-practice";
  dialog.setAttribute("aria-labelledby", "quickTitle");
  dialog.innerHTML = `<div class="dialog-heading">
    <div><p class="eyebrow">Kurz üben · ${origin(item.source)}</p><h2 id="quickTitle">${esc(drill.title)}</h2></div>
    <button class="icon-button" type="button" aria-label="Wiederholung schließen">${icon("close")}</button>
  </div>
  <div class="quick-steps"><span></span><progress max="2" value="0" aria-label="Gelöste Aufgaben"></progress></div>
  <form>
    <label for="quickAnswer" id="quickQuestion"></label>
    <pre class="gap-code"><code></code></pre>
    <div class="quick-entry">
      <input id="quickAnswer" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="70"
        placeholder="Deine Eingabe" aria-describedby="quickResult" autofocus>
      <button class="button" type="submit">${icon("check")} Prüfen</button>
    </div>
  </form>
  <p id="quickResult" role="status" aria-atomic="true"></p>
  <div class="actions">
    <button type="button" class="button" id="quickNext" hidden>Weiter ${icon("arrow")}</button>
    <button type="button" class="text-link" id="quickHelp" aria-expanded="false" aria-controls="quickRule">Regel anzeigen</button>
  </div>
  <p id="quickRule" hidden>${esc(drill.rule)}</p>
  <small class="muted">Nur zum Üben. Dein Entwurf und deine Punkte bleiben unverändert.</small>`;
  if (parent.querySelector("#personalPractice, #supportSettings")) {
    const link = document.createElement("a");
    link.href = destination(item.source);
    link.textContent = "Zur ursprünglichen Aufgabe";
    link.id = "quickReturn";
    link.hidden = true;
    dialog.querySelector(".actions").append(link);
  }
  parent.append(dialog);
  const el = (s) => dialog.querySelector(s);
  const input = el("input"), next = el("#quickNext"), help = el("#quickHelp");
  const rule = el("#quickRule"), result = el("#quickResult"), bar = el("progress");
  let step = 0, finished = false;
  function show() {
    el(".quick-steps span").textContent = "Aufgabe " + (step + 1) + " von 2";
    const [label, snippet] = drill.steps[step];
    const [left, right] = snippet.split("¦");
    el("label").textContent = label;
    el("code").innerHTML = esc(left) + '<mark><span class="sr-only">Lücke</span><span aria-hidden="true">…</span></mark>' + esc(right);
    el(".quick-entry").hidden = false;
    input.value = "";
    next.hidden = true;
    help.hidden = false;
    help.textContent = "Regel anzeigen";
    help.setAttribute("aria-expanded", "false");
    rule.hidden = true;
    result.textContent = "";
    result.className = "";
    input.focus();
  }
  help.onclick = () => {
    rule.hidden = !rule.hidden;
    help.setAttribute("aria-expanded", String(!rule.hidden));
    help.textContent = rule.hidden ? "Regel ausblenden" : "Regel anzeigen";
  };
  el("form").onsubmit = (e) => {
    e.preventDefault();
    if (!next.hidden || finished) return;
    if (!fitsGap(drill.steps[step], input.value)) {
      result.className = "open";
      result.textContent = gapFeedback(drill.steps[step], input.value);
      input.focus();
      input.select();
      return;
    }
    el("mark").textContent = input.value.trim();
    el(".quick-entry").hidden = true;
    result.className = "pass";
    bar.value = step + 1;
    next.hidden = false;
    if (step === 0) {
      result.textContent = "Richtig. Probiere es jetzt am zweiten Beispiel.";
    } else {
      finished = true;
      help.hidden = true;
      rule.hidden = false;
      result.textContent = "Beide Aufgaben gelöst. Prüfe jetzt die passende Stelle in deinem eigenen Code.";
      next.textContent = "Fertig";
      if (el("#quickReturn")) el("#quickReturn").hidden = false;
      solved();
    }
    next.focus();
  };
  next.onclick = () => {
    if (finished) dialog.close();
    else { step++; show(); }
  };
  el(".icon-button").onclick = () => dialog.close();
  dialog.onclose = () => {
    dialog.remove();
    if (finished && parent.isConnected) returnTo();
  };
  show();
  dialog.showModal();
  input.focus();
}

function destination(source) {
  if (source.startsWith("t")) return "#training/" + source.slice(1);
  if (source.startsWith("x")) return "#lesson/l" + source.slice(1).replace("-", "/");
  return "#lesson/l" + source.slice(1) + (source.startsWith("q") ? "/quiz" : "/code");
}

function recommendation(item, overview) {
  return `<div class="practice-pick">
    <div><p class="eyebrow">Für dich · ${origin(item.source)}</p>
      <strong>${esc(drills[topicOf(item)].title)}</strong>
      <p>Dieses Thema war mehrmals offen. Übe es an zwei kurzen Beispielen.</p>
    </div>
    ${overview ? `<a href="${destination(item.source)}">Zur Aufgabe</a>` : ""}
    <button class="button secondary" type="button" aria-haspopup="dialog" data-practise="${topicOf(item)}">${icon("code")} Kurz üben</button>
  </div>`;
}

const controls = `<section class="panel support-controls" aria-labelledby="supportTitle">
  <h2 class="panel-title" id="supportTitle">Deine Lernbegleitung</h2>
  <div id="practiceList"></div>
  <details><summary>Wie entstehen meine Empfehlungen?</summary>
  <p>Wenn bei zwei verschiedenen Prüfversuchen dasselbe Thema offen bleibt, bekommst du zwei kleine Aufgaben dazu.
  Beim Verständnischeck zählen zwei verschiedene falsche Antworten in derselben Runde. Tippen oder mehrmals auf „Prüfen“ klicken zählt nicht.</p>
  <p>Nur der Prüfpunkt und ob er wiederholt offen war, kommen für diese Funktion in deinen lokalen Lernstand und die JSON-Sicherung. Es gibt keine Noten oder Punktabzüge.</p>
  <div class="actions">
    <button type="button" class="button secondary" id="practicePause"></button>
    <button type="button" class="button secondary" id="practiceForget">Übungshinweise löschen</button>
  </div></details><div role="status" id="supportMessage"></div>
</section>`;

// A controller belongs to this render only. On a profile change or import it
// is replaced together with the editors, including all transient comparisons.
export function bindPractice(state, persist, dev) {
  const parent = document.querySelector("#mainContent");
  const support = state.support;
  const home = parent.querySelector("#personalPractice");
  const settings = parent.querySelector("#supportSettings");
  const slots = new Map();
  if (dev) return null;
  if (settings) settings.innerHTML = controls;

  function fill(host, items) {
    if (!host) return;
    host.hidden = items.length === 0;
    host.innerHTML = items.map((item) => recommendation(item, host === home || !!settings)).join("");
    for (const button of host.querySelectorAll("[data-practise]")) {
      const topic = button.dataset.practise;
      const item = items.find((entry) => topicOf(entry) === topic);
      button.onclick = () => openDrill(item, parent, () => {
        forgetTopic(support, topic);
        persist();
      }, () => {
        paint();
        const target = host.querySelector("[data-practise]") ||
          host.closest(".exercise")?.querySelector("textarea") ||
          host.closest(".training")?.querySelector("#trainingHelp:not([hidden]) #trainingEdit") ||
          host.closest("section")?.querySelector("[data-revise], .quiz-option") ||
          parent.querySelector("#startLearning, #supportTitle");
        if (target?.id === "supportTitle") target.tabIndex = -1;
        if (target?.id === "trainingEdit") target.click();
        else (target || parent).focus();
      });
    }
  }

  function paint() {
    const list = suggestions(state);
    fill(home, list.slice(0, 1));
    for (const [source, host] of slots) fill(host, list.filter((item) => item.source === source).slice(0, 1));
    if (!settings) return;
    const container = settings.querySelector("#practiceList");
    fill(container, list);
    if (!list.length) {
      container.hidden = false;
      container.textContent = support.paused
        ? "Die Empfehlung ist pausiert. Neue Versuche werden nicht erfasst."
        : "Zurzeit hast du keine offenen Empfehlungen. Hier findest du bei Bedarf passende Kurzaufgaben.";
    }
    const pause = settings.querySelector("#practicePause");
    pause.textContent = support.paused ? "Lernbegleitung aktivieren" : "Lernbegleitung pausieren";
    settings.querySelector("#practiceForget").disabled = !support.items.length;
  }

  if (settings) {
    const info = settings.querySelector("#supportMessage");
    settings.querySelector("#practicePause").onclick = () => {
      support.paused = !support.paused;
      persist();
      paint();
      info.textContent = support.paused ? "Lernbegleitung pausiert." : "Lernbegleitung aktiv.";
    };
    settings.querySelector("#practiceForget").onclick = () => {
      if (!confirm("Nur die gemerkten Prüfpunkte und Empfehlungen löschen? Deine Entwürfe, Abschlüsse und Punkte bleiben erhalten.")) return;
      support.items = [];
      persist();
      paint();
      info.textContent = "Übungshinweise in diesem Lernstand gelöscht.";
      settings.querySelector("#practicePause").focus();
    };
  }
  paint();

  return (source, host, initial, starter) => {
    slots.set(source, host);
    const observe = source.startsWith("q") ? observeQuiz(support, source) :
      observeCode(support, source, initial, starter);
    fill(host, suggestions(state).filter((item) => item.source === source).slice(0, 1));
    return (...args) => {
      if (!observe(...args)) return;
      persist();
      paint();
    };
  };
}
