import { esc } from "./html.js";
import { icon } from "./icons.js";
import { glossary } from "./glossary.js";
import { inspectHTML } from "./html-focus.js";
import { inspectCSS } from "./css-focus.js";
import { preview } from "./checks.js";

const definitions = new Map(glossary.map((entry) => [entry.term.toLowerCase(), entry]));
const extra = {
  __proto__: null,
  width: "Die Breite in Pixeln. Schreibe im HTML eine ganze Zahl ohne px.",
  height: "Die Höhe in Pixeln. Schreibe im HTML eine ganze Zahl ohne px.",
  start: "Gibt bei einer nummerierten Liste die erste Zahl vor. Danach zählt der Browser weiter.",
  open: "Öffnet den Inhalt von details schon beim Laden. Entferne das Attribut zum Zuklappen.",
  preload: "Empfiehlt dem Browser, wie viel er von der Mediendatei vorab laden soll.",
  poster: "Ein Vorschaubild für das Video vor dem Abspielen.",
  figure: "Gruppiert eine Abbildung oder ein Beispiel mit der zugehörigen Beschriftung.",
  figcaption: "Die Beschriftung einer Abbildung innerhalb von figure.",
  b: "Lenkt den Blick auf einen Ausdruck. Für besonders wichtige Inhalte eignet sich strong.",
  i: "Kennzeichnet etwa einen Fachausdruck. Für sprachliche Betonung eignet sich em.",
  name: "Bei meta der Name einer Angabe zur Seite, etwa description für die Kurzbeschreibung.",
  content: "Enthält bei meta den Wert der Angabe, etwa die Kurzbeschreibung der Seite.",
  charset: "Teilt dem Browser den Zeichensatz mit. Mit UTF-8 kann er Umlaute lesen.",
  rel: "Beschreibt die Beziehung zur verlinkten Datei. stylesheet kennzeichnet ein CSS-Stylesheet.",
  type: "Beschreibt hier den Typ der eingebundenen Datei.",
  details: "Ein Bereich, der sich aufklappen lässt. Seine Beschriftung steht in summary.",
  summary: "Die sichtbare Beschriftung des aufklappbaren Bereichs details.",
  cite: "Kennzeichnet einen Werktitel, zum Beispiel den Titel eines Buchs.",
  article: "Ein in sich geschlossener Beitrag.",
  h3: "Gliedert ein Thema unterhalb einer h2 weiter.",
  thead: "Enthält die Kopfzeilen einer Tabelle.",
  tbody: "Fasst die Datenzeilen einer Tabelle zusammen.",
};

export function lensView() {
  return `<details class="code-lens" id="codeLens">
    <summary>${icon("search")} Code-Lupe <span>Stelle erklären</span></summary>
    <div class="lens-body">
      <p class="lens-invite">Klicke in deinen Code oder bewege den Cursor mit den Pfeiltasten.</p>
      <div id="lensReadout" aria-live="polite" aria-atomic="true"></div>
      <div class="lens-controls">
        <button type="button" class="button secondary" id="lensJump" hidden></button>
        <label class="check-row" id="lensMarkLabel"><input type="checkbox" id="lensMark" checked> In der Vorschau markieren</label>
        <button type="button" class="text-link lens-nav" id="lensToPreview" hidden>Zur Vorschau ↓</button>
      </div>
    </div>
  </details>`;
}

function example(entry) {
  return entry?.syntax ? `<p class="lens-example">Beispiel <code>${esc(entry.syntax)}</code></p>` : "";
}
function warning(message) {
  return message ? `<p class="lens-warning">${esc(message)}</p>` : "";
}

function explainHTML(item) {
  const name = item.name === "!doctype" ? "<!DOCTYPE html>" : item.name;
  const entry = definitions.get((item.attribute || name).toLowerCase());
  const tag = name === "Kommentar" || name === "<!DOCTYPE html>" ? name :
    "<" + (item.closing ? "/" : "") + name + ">";
  const label = item.attribute ? "Attribut in " + tag :
    item.single || name === "Kommentar" ? "Zeile " + item.line : (item.closing ? "End-Tag" : "Start-Tag") + " · Zeile " + item.line;
  const inlineStyle = item.attribute === "style";
  const info = inlineStyle ? "CSS für dieses einzelne Element. In style.css kannst du mehrere Elemente zugleich gestalten." :
    extra[item.attribute || name] || entry?.short ||
    (item.attribute ? "Dieses Attribut enthält eine zusätzliche Angabe für das Element." : "Prüfe den Namen. Dazu gibt es noch keinen Eintrag im Nachschlagewerk.");
  return `<div class="lens-heading"><code>${esc(item.attribute || tag)}</code>${esc(label)}</div>
    <p>${esc(info)}${item.single && !item.closing ? " Du brauchst kein End-Tag." : ""}</p>
    ${warning(item.problem)}${inlineStyle || (item.attribute && extra[item.attribute]) ? "" : example(entry)}`;
}

function explainCSS(item, file) {
  const entry = definitions.get(item.property);
  const hits = item.matches === null ? "" : item.matches === 1 ? "1 Treffer" : item.matches + " Treffer";
  return `<div class="lens-heading"><code>${esc(item.selector || "Selektor fehlt")}</code>
      <span>${hits ? hits + " · " : ""}${esc(file)}</span></div>
    ${item.samples.length ? `<div class="lens-samples">${item.samples.map((text) => `<code>${esc(text)}</code>`).join("")}</div>` : ""}
    ${warning(item.message)}
    ${item.problem ? warning((item.broken ? "Zeile " + item.broken.line + " · " : "") + item.problem) : ""}
    ${!item.linked ? warning("Im head dieser Seite fehlt die Verknüpfung zu style.css. Prüfe sie vor dem Export.") : ""}
    ${entry ? `<p><code>${esc(item.property)}</code> ${esc(entry.short)}</p>` : ""}
    ${item.matches ? '<small>Die Anzahl zeigt, welche Elemente der Selektor auswählt. Weitere Regeln können die Darstellung ändern.</small>' : ""}`;
}

// This annotation exists only inside the isolated preview, never in the
// textarea, the draft, a backup or an export.
export function markedPreview(html, css, focus) {
  let selector = focus?.highlight;
  if (Number.isInteger(focus?.marker)) {
    const at = focus.marker;
    html = html.slice(0, at) + " data-weblab-focus" + html.slice(at);
    selector = "[data-weblab-focus]";
  }
  if (selector) css += "\n" + selector + " { outline: 3px dashed #1557cf !important; outline-offset: -2px !important; }";
  return preview(html, css);
}

export function bindLens() {
  const find = (selector) => document.querySelector(selector);
  const lens = find("#codeLens"), readout = find("#lensReadout"), jump = find("#lensJump");
  const mark = find("#lensMark"), status = find("#lensStatus"), live = find("#livePreview");
  const frame = find("#previewFrame");
  const html = find("#htmlEditor"), css = find("#cssEditor");
  const isCSS = () => !find("#cssPane").hidden;
  let page = "", styles = "", lastMark = "", lastReadout = "", pause, destination;

  function redraw(force = false) {
    clearTimeout(pause);
    if (!lens.isConnected) return;
    let item;
    if (lens.open) {
      const area = isCSS() ? css : html;
      const cursor = area.selectionDirection === "backward" ? area.selectionStart :
        area.selectionEnd > area.selectionStart ? area.selectionEnd - 1 : area.selectionStart;
      item = isCSS() ? inspectCSS(css.value, cursor, html.value) : inspectHTML(html.value, cursor);
      const target = item.partner || item.broken;
      destination = null;
      jump.hidden = !target;
      if (target) {
        const line = area.value.slice(0, target.start).split("\n").length;
        if (item.broken) item.broken.line = line;
        destination = {area, line, start:target.start};
        jump.textContent = (isCSS() ? "Angabe prüfen" : item.closing ? "Zum Start-Tag" : "Zum End-Tag") + " · Z. " + line;
      }
      const output = item.note ? "<p>" + esc(item.note) + "</p>" :
        isCSS() ? explainCSS(item, find("#htmlFileName").textContent) : explainHTML(item);
      if (lastReadout !== output) {
        readout.innerHTML = output;
        lastReadout = output;
      }
    }
    const canMark = item && (item.highlight || Number.isInteger(item.marker));
    find("#lensMarkLabel").hidden = !canMark;
    mark.disabled = !live.checked;
    mark.title = live.checked ? "" : "Aktiviere zuerst die Live-Vorschau.";
    const key = canMark && mark.checked && live.checked && html.value === page ?
      item.highlight || "tag@" + item.marker : "";
    status.hidden = find("#lensToPreview").hidden = !key;
    if (force || key !== lastMark) {
      frame.srcdoc = markedPreview(page, styles, key ? item : null);
      lastMark = key;
    }
  }

  find("#lensToPreview").onclick = () => {
    find("#lensToCode").focus({preventScroll:true});
    status.scrollIntoView({block:"start"});
  };
  find("#lensToCode").onclick = () => {
    const area = isCSS() ? css : html;
    area.focus({preventScroll:true});
    area.scrollIntoView({block:"start"});
  };
  jump.onclick = () => {
    if (!destination) return;
    const {area, start, line} = destination;
    area.focus({preventScroll:true});
    // A caret alone avoids replacing a whole tag on the next keystroke.
    area.setSelectionRange(start, start);
    const style = getComputedStyle(area);
    area.scrollTop = Math.max(0, (line - 3) * parseFloat(style.lineHeight));
    const lineStart = start ? area.value.lastIndexOf("\n", start - 1) + 1 : 0;
    const prefix = area.value.slice(lineStart, start).replace(/\t/g, "  ");
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = style.fontSize + " " + style.fontFamily;
    area.scrollLeft = Math.max(0, ctx.measureText(prefix).width - area.clientWidth / 3);
    area.dispatchEvent(new Event("select"));
    area.scrollIntoView({block:"nearest"});
    redraw();
  };
  lens.ontoggle = () => redraw();
  mark.onchange = () => redraw();
  live.addEventListener("change", () => redraw());
  for (const area of [html, css]) {
    const schedule = (event) => {
      if (!lens.open) return;
      clearTimeout(pause);
      pause = setTimeout(redraw, event.type === "input" ? 180 : 60);
    };
    for (const name of ["input", "click", "keyup", "select", "selectionchange"])
      area.addEventListener(name, schedule);
  }
  return {
    refresh: () => redraw(),
    show(source, sheet) {
      page = source;
      styles = sheet;
      redraw(true);
    },
  };
}
