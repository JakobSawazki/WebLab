import { linksStylesheet, localReference } from "./pages.js";

// The browser silently adds missing tags. For the first exercises we also
// inspect the explicitly taught pairs, leaving general HTML validation to the browser.
function sourcePairs(html) {
  const tokens = /<!--[\s\S]*?(?:-->|$)|<(\/?)([a-z][a-z0-9:-]*)(?=[\s/>])(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi;
  const pairs = new Map(), pending = new Map(), issues = new Map();
  let raw = "";
  for (const match of html.matchAll(tokens)) {
    const [, end, name] = match;
    if (!name) continue;
    const tag = name.toLowerCase(), start = match.index, after = start + match[0].length;
    if (raw) {
      if (!end || raw !== tag) continue;
      raw = "";
    } else if (!end && ["style", "script", "textarea", "title", "template"].includes(tag)) raw = tag;
    if (!["html", "head", "title", "body", "h1", "h2", "p", "strong", "em"].includes(tag)) continue;
    const opening = pending.get(tag);
    if (!end) {
      if (opening) issues.set(tag, { tip: `Schließe zuerst <${tag}> mit </${tag}>. Achte auf den Schrägstrich.`, at: start });
      pending.set(tag, { start, after });
    } else if (!opening) {
      issues.set(tag, { tip: `Zu </${tag}> fehlt das Start-Tag <${tag}>.`, at: start });
    } else {
      pending.delete(tag);
      if (!pairs.has(tag)) pairs.set(tag, []);
      pairs.get(tag).push({ ...opening, end: start, last: after });
    }
  }
  for (const [tag, opening] of pending)
    issues.set(tag, { tip: `Suche das Ende von <${tag}>. Schreibe dort für diese Übung </${tag}> mit Schrägstrich.`, at: opening.start });
  return { pairs, issues };
}

function pairProblem(c, { pairs, issues }) {
  const tag = c.pair, elements = pairs.get(tag);
  if (issues.has(tag)) return issues.get(tag);
  // When neither tag exists, keep the concrete task-specific tip.
  if (!elements?.length) return {};
  const container = c.within || (["strong", "em"].includes(tag) ? "p" : null);
  // Pairs are in document order. A single pass also handles large pasted documents.
  const parents = pairs.get(container) || [];
  let pos = 0;
  if (container && !elements.some((el) => {
    while (pos < parents.length && parents[pos].end < el.last) pos++;
    return pos < parents.length && parents[pos].after <= el.start;
  })) {
    return issues.get(container) || {
      tip: `Setze <${tag}> und </${tag}> zwischen <${container}> und </${container}>. Schließe zuerst das innere Element.`,
      at: elements[0].start,
    };
  }
  if (tag === "h1" && pairs.get("p")?.some((p) => p.start > elements[0].start && p.start < elements[0].end))
    return { tip: "Beende die Überschrift mit </h1>, bevor du den Absatz mit <p> beginnst.", at: elements[0].start };
  return null;
}

function contactResult(c, pages, parse) {
  const page = pages.find((item) => item.name === "kontakt.html");
  if (!page) return { passed: false, addPage: true, tip: "Lege mit „+ Unterseite“ die Datei kontakt.html an. Hast du sie in Notepad++ erstellt? Lade beide HTML-Dateien gemeinsam." };
  const doc = parse(page.html), file = page.name;
  if (![...doc.querySelectorAll("a[href]")].some((link) =>
    /^(?:\.\/)?index\.html(?:[?#].*)?$/.test(link.getAttribute("href").trim()) && link.textContent.trim()))
    return { passed: false, file, tip: 'Lege in kontakt.html einen Rücklink an. Setze href="index.html" und gib dem Link einen lesbaren Text.' };
  if (c.stylesheet && !linksStylesheet(doc))
    return { passed: false, file, focus: "sheet", tip: "Verknüpfe auch im head von kontakt.html die Datei style.css." };
  return { passed: true };
}

export const altPlaceholder = "Beschreibe hier die Bildinformation";

export function checkLesson(lesson, html, css, parse, pages = []) {
  const doc = parse(html);
  const source = lesson.criteria.some((c) => c.pair) && sourcePairs(html);
  // CSSOM liest gültige Deklarationen, statt Text in Kommentaren mitzuzählen.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  let rules = [];
  try {
    rules = Array.from(sheet?.cssRules || []);
  } catch {}
  return lesson.criteria.map((c) => {
    let passed = false;
    if (c.contact) return { label: c.label, ...contactResult(c, pages, parse) };
    if (c.stylesheet) return { label: c.label, passed: linksStylesheet(doc) };
    if (c.target) return { label: c.label, passed: [...doc.querySelectorAll(c.selector)].some((a) =>
      localReference(a.getAttribute("href"))?.target === c.target && a.textContent.trim().length >= c.text) };
    if (c.pair) {
      const problem = pairProblem(c, source);
      if (problem) return { label: c.label, passed, ...problem };
    }
    if (c.doctype) passed = /^\s*<!doctype\s+html\s*>/i.test(html);
    else if (c.cssSelector)
      passed = rules.some(
        (r) =>
          r.selectorText
            ?.split(",")
            .map((x) => x.trim())
            .includes(c.cssSelector) &&
          r.style?.getPropertyValue(c.property).trim(),
      );
    else {
      const matches = Array.from(doc.querySelectorAll(c.selector)).filter(
        (el) => {
          const text = el.textContent.trim();
          if ((c.media || c.image) && !el.getAttribute("src")?.trim()) return false;
          if (c.image && (el.getAttribute("alt").trim() === altPlaceholder ||
            (lesson.id === "l6" && !["width", "height"].every((key) => /^[0-9]+$/.test(el.getAttribute(key)) && Number(el.getAttribute(key)) > 0))))
            return false;
          return (
            (!c.text || text.length >= c.text) &&
            (!c.exclude || text !== c.exclude) &&
            (!c.attribute ||
              (el.getAttribute(c.attribute) || "").trim().length >= c.min)
          );
        },
      );
      passed = matches.length >= (c.count || 1);
      // Content reminders support the class discussion. They never block XP.
      if (passed && c.classText) {
        const texts = matches.map((el) => el.textContent.trim().replace(/\s+/g, " "));
        const difference = c.classText.find((text, i) => texts[i] !== text);
        if (difference) return { passed, label: c.label, compare: `Vergleiche mit der Klassenvorgabe „${difference}“.` };
      }
      if (c.uniqueId) passed &&= doc.querySelectorAll("#" + c.uniqueId).length === 1;
      if (c.sameParent) {
        const counts = new Map();
        for (const el of matches) counts.set(el.parentElement, (counts.get(el.parentElement) || 0) + 1);
        passed = [...counts.values()].some((n) => n >= c.count);
      }
    }
    // These combined criteria can require different kinds of practice.
    if (!passed && lesson.id === "l6" && c.image &&
        [...doc.querySelectorAll("img[src][alt]")].some((image) =>
          image.getAttribute("src").trim() && image.getAttribute("alt").trim().length >= c.min &&
          image.getAttribute("alt").trim() !== altPlaceholder))
      return { label: c.label, passed, focus: "dimensions" };
    if (!passed && lesson.id === "l1" && c.pair === "p" &&
        [...doc.querySelectorAll("p")].some((p) => p.textContent.trim().length > 0 && p.textContent.trim().length < c.text))
      return { label: c.label, passed, focus: "detail" };
    return { label: c.label, passed };
  });
}
export const preview = (html, css) =>
  `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; media-src data:; font-src 'none'; form-action 'none'; base-uri 'none';"><style>${css.replace(/<\/style/gi, "< /style")}</style></head><body>${html}</body></html>`;
