import { predictions, predictionFocus } from "./predictions.js";
import { preview } from "./checks.js";
import { esc } from "./html.js";
import { icon } from "./icons.js";

export function predictionView(id) {
  const q = predictions[id];
  return `<details class="prediction" id="prediction">
    <summary>${icon("browser")} Was zeigt der Browser? <span>1 Min.</span></summary>
    <div class="prediction-body">
      <h4 id="predictQuestion">${esc(q.question)}</h4>
      <div class="predict-switch" hidden role="group" aria-label="Code und Ergebnis vergleichen">
        ${q.cases.map((c,i) => `<button type="button" class="button secondary" aria-describedby="predictVerdict" data-trial="${i}" aria-pressed="${i===0}">${esc(c.label)}</button>`).join("")}
      </div>
      <div id="predictCode"></div>
      <div id="predictOptions" role="group" aria-labelledby="predictQuestion">
        ${q.choices.map((choice,i) => `<button type="button" class="button secondary" data-guess="${i}">${esc(choice)}</button>`).join("")}
      </div>
      <small id="predictGuide">Wähle deine Vermutung. Danach kannst du beide Varianten testen. Dein Entwurf und deine Punkte bleiben gleich.</small>
      <div id="predictReveal" hidden>
        <p id="predictVerdict" role="status"></p>
        <div id="predictBrowser"></div>
        <p id="predictWhy" aria-live="polite"></p>
        <p class="predict-transfer"><strong>Dein Versuch</strong> ${esc(q.transfer)}</p>
        <button type="button" class="text-link" id="predictReset">Noch einmal vermuten</button>
      </div>
    </div>
  </details>`;
}

function codeView(item, focus) {
  function highlight(code) {
    if (!focus) return esc(code);
    return code.split(focus).map(esc).join("<mark>" + esc(focus) + "</mark>");
  }
  return [["HTML",item.html], ["CSS",item.css]].filter(([,code]) => code)
    .map(([name,code]) => `<div class="predict-snippet"><span>${name}</span><pre><code>${highlight(code)}</code></pre></div>`).join("");
}

function displayExample(box, id, item) {
  box.replaceChildren();
  const bar = document.createElement("div");
  bar.className = "predict-bar";
  const title = id === "l2" ? item.html.match(/<title>(.*?)<\/title>/)[1] :
    ["l5","l16"].includes(id) ? "Ansicht · Links im Beispiel deaktiviert" : "Im Browser";
  bar.textContent = title;
  box.append(bar);
  if (id === "l6" || id === "l8") {
    // Only the two authored local media samples need access to assets/.
    // Never pass learner text into this branch.
    const local = document.createElement("div");
    local.className = "predict-media";
    local.innerHTML = item.html;
    box.append(local);
    return;
  }
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "");
  frame.title = "Ergebnis · " + item.label;
  const content = ["l5","l16"].includes(id) ? '<div inert>' + item.html + "</div>" : item.html;
  frame.srcdoc = preview(content, item.css);
  box.append(frame);
}

export function bindPrediction(id) {
  const panel = document.getElementById("prediction");
  const q = predictions[id];
  const find = (s) => panel.querySelector(s);
  const output = find("#predictBrowser"), verdict = find("#predictVerdict");
  const toggles = [...panel.querySelectorAll("[data-trial]")];
  const guesses = [...panel.querySelectorAll("[data-guess]")];
  let correct = false;
  function show(index) {
    const item = q.cases[index];
    find("#predictCode").innerHTML = codeView(item, predictionFocus[id][index]);
    for (const [i, button] of toggles.entries()) button.setAttribute("aria-pressed", String(i === index));
    verdict.className = index === 0 && correct ? "pass" : "";
    const answer = q.choices[q.answer].replaceAll("„", "‚").replaceAll("“", "‘");
    verdict.textContent = index === 1 ? "Wie wirkt sich die markierte Änderung aus?" :
      correct ? "Richtig vermutet. Teste auch die zweite Variante." :
        "Hier stimmt „" + answer + "“. Schau dir die markierte Stelle an.";
    displayExample(output, id, item);
    find("#predictWhy").textContent = item.why;
  }
  function reset() {
    output.replaceChildren();
    verdict.textContent = "";
    find("#predictReveal").hidden = find(".predict-switch").hidden = true;
    find("#predictCode").innerHTML = codeView(q.cases[0]);
    find("#predictOptions").hidden = find("#predictGuide").hidden = false;
  }
  reset();
  guesses.forEach((button, index) => {
    button.onclick = () => {
      find("#predictOptions").hidden = find("#predictGuide").hidden = true;
      correct = index === q.answer;
      find("#predictReveal").hidden = find(".predict-switch").hidden = false;
      show(0);
      toggles[0].focus({preventScroll:true});
      find("#predictQuestion").scrollIntoView({block:"start"});
    };
  });
  toggles.forEach((button,i) => { button.onclick = () => show(i); });
  find("#predictReset").onclick = () => {
    reset();
    guesses[0].focus({preventScroll:true});
    panel.scrollIntoView({block:"nearest"});
  };
  panel.addEventListener("toggle", () => {
    if (!panel.open) panel.querySelector("video")?.pause();
  });
}
