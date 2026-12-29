import { linksStylesheet } from "./pages.js";

// Split only at the top level, preserving original offsets. Quoted punctuation,
// comments and values such as url("data:...;...") are not rule separators.
function delimiters(text) {
  const marks = [];
  let quote = "", parens = 0, brackets = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === "\\") { i++; continue; }
    if (quote) { if (char === quote) quote = ""; continue; }
    if (char === '"' || char === "'") { quote = char; continue; }
    if (char === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      if (end < 0) break;
      i = end + 1;
    } else if (char === "(") parens++;
    else if (char === ")") parens = Math.max(0, parens - 1);
    else if (char === "[") brackets++;
    else if (char === "]") brackets = Math.max(0, brackets - 1);
    else if (!parens && !brackets && "{};:".includes(char)) marks.push(i);
  }
  return marks;
}

const clean = (s) => s.replace(/\/\*[\s\S]*?\*\//g, " ").trim();

export function cssAt(css, cursor) {
  const marks = delimiters(css);
  let start = 0, open = -1, depth = 0, rule = null;
  let fields = [], nested = false, prop = -1, segment = 0, extra = false;
  function declaration(end) {
    const chunk = css.slice(segment, end);
    const property = clean(css.slice(segment, prop < 0 ? end : prop)).toLowerCase();
    if (property || clean(chunk)) fields.push({
      start: segment + chunk.search(/\S|$/), end, property,
      value:prop < 0 ? "" : clean(css.slice(prop + 1, end)), colon:prop >= 0, extra,
    });
    segment = end + 1;
    prop = -1;
    extra = false;
  }
  for (const i of [...marks, css.length]) {
    const c = css[i];
    if (c === "{") {
      if (depth++ === 0) { open = i; segment = i + 1; }
      else nested = true;
    } else if (c === "}" || !c) {
      if (c && depth > 1) { depth--; continue; }
      if (open !== -1) {
        declaration(i);
        const selector = clean(css.slice(start, open));
        const active = fields.find((field) => cursor >= field.start && cursor <= field.end);
        rule = { selector, start, end:i, fields, active, nested, closed:!!c };
        if (cursor <= i || (cursor === i + 1 && !css[cursor]?.trim())) break;
      } else if (cursor >= start && clean(css.slice(start, i))) {
        return {note:"Beginne die Regel mit einem Selektor und öffne die geschweifte Klammer. Beispiel: p { color: teal; }"};
      }
      depth = 0;
      start = i + 1;
      open = -1;
      fields = [];
      nested = false;
    } else if (depth === 1) {
      if (c === ";") declaration(i);
      if (c === ":") { if (prop >= 0) extra = true; else prop = i; }
    } else if (depth === 0 && c === ";") start = i + 1;
  }
  if (!rule) return {note:"Schreibe eine CSS-Regel und setze den Cursor hinein. Beispiel: p { color: teal; }"};
  if (rule.selector.startsWith("@") || rule.nested)
    return {note:"Die Lupe erklärt einfache CSS-Regeln. Probiere einen einzelnen Selektor mit einem Block in geschweiften Klammern."};
  return rule;
}

export function declarationTip(field, supports) {
  if (!field.colon) return "Zwischen Eigenschaft und Wert fehlt ein Doppelpunkt.";
  if (!field.property) return "Vor dem Doppelpunkt fehlt die CSS-Eigenschaft.";
  const value = field.value.replace(/!\s*important\s*$/i, "").trim();
  if (!value) return "Nach dem Doppelpunkt fehlt ein Wert.";
  if (field.property.startsWith("--") || supports(field.property, value)) return "";
  if (field.extra) return "Trenne die beiden Angaben mit einem Semikolon.";
  if (!supports(field.property, "initial")) return "Der Browser kennt diese Eigenschaft nicht. Prüfe ihre Schreibweise.";
  if (/^(font-size|width|height|margin|padding|max-width|border-width)$/.test(field.property) && /^-?\d*\.?\d+$/.test(value))
    return "Ergänze eine Einheit wie px oder rem. Für null darf die Einheit entfallen.";
  if (/^\d+,\d+/.test(value)) return "Schreibe Dezimalzahlen mit einem Punkt. Beispiel: 1.5";
  return "Der Browser akzeptiert diesen Wert für die Eigenschaft nicht. Prüfe Einheit und Schreibweise.";
}

function noHits(selector, doc) {
  const name = /^[.#]?([a-z][\w-]*)$/i.exec(selector)?.[1];
  if (name && doc.getElementsByClassName(name).length) return "Im HTML gibt es diese Klasse. Probiere ." + name + " ohne Leerzeichen.";
  if (name && doc.getElementById(name)) return "Im HTML gibt es diese ID. Probiere #" + name + " ohne Leerzeichen.";
  if (/^[\w-]+\s+[.#][\w-]+$/.test(selector))
    return "Das Leerzeichen sucht innen im Element. Für dasselbe Element verbindest du die beiden Teile ohne Leerzeichen.";
  return "Vergleiche den Selektor mit deinem HTML. Achte auf Punkt für class, Raute für id und die genaue Schreibweise.";
}

// Use a detached document. Nothing from the student's markup is attached to
// the application. No computed styles or external resources are needed.
export function inspectCSS(css, cursor, html) {
  const rule = cssAt(css, cursor);
  if (rule.note) return rule;
  const { selector, active, fields } = rule;
  const doc = document.implementation.createHTMLDocument("");
  doc.documentElement.innerHTML = html;
  const linked = linksStylesheet(doc);
  const readable = (s) => s.slice(0, 100);
  const supports = (property, value) => CSS.supports(property, value);
  let broken;
  for (const field of active ? [active, ...fields] : fields) {
    const tip = declarationTip(field, supports);
    if (tip) { broken = { ...field, tip }; break; }
  }
  const problem = !rule.closed ? "Am Schluss der Regel fehlt die schließende Klammer }." :
    !fields.length ? "Ergänze zwischen den Klammern eine Eigenschaft mit Wert." : broken?.tip;
  const info = {
    selector:readable(selector), property:readable(active?.property || broken?.property || fields[0]?.property || ""),
    linked, problem, broken, matches:null, samples:[],
  };
  if (!selector || selector.length > 240 || /[():{}\\]/.test(selector)) {
    info.message = "Die Lupe zählt einfache Selektoren wie p, .info, #start oder p.info. Zustände wie :hover lassen sich so nicht prüfen.";
    return info;
  }
  try {
    const elements = doc.querySelectorAll(selector);
    info.matches = elements.length;
    if (!elements.length) info.message = noHits(selector, doc);
    else {
      for (let i = 0; i < Math.min(elements.length, 3); i++) {
        const node = elements[i];
        info.samples.push("<" + node.localName + "> " + node.textContent.trim().slice(0, 35));
      }
      if (/^[\w.#\s,>+~*-]+$/.test(selector)) info.highlight = selector;
    }
  } catch {
    info.message = "Der Selektor ist ungültig. Prüfe besonders die Zeichen vor Klassen und IDs.";
  }
  return info;
}
