import { practiceMap, topicOf } from "./practice-map.js";

// Compare only edits near the concept that was checked. This is a conservative
// relevance filter, not an HTML validator. The regular checks decide correctness.
const tags = {
  heading:"h1|h2", paragraph:"p", strong:"strong|b", subheading:"h2|h3", sectionText:"h2|p",
  emphasis:"em|i", doctype:"!doctype", language:"html", charset:"meta", title:"title|head", body:"body|h1",
  bullets:"ul|li", steps:"ol|li", path:"a", external:"a", jump:"a|h2", back:"a",
  dimensions:"img", detail:"p", picture:"img", decorative:"img", caption:"caption", columns:"th|td", rows:"tr|td", colspan:"td", rowspan:"td",
  video:"video|source", audio:"audio|source", transcript:"video|audio|p", sheet:"link|style",
  classes:"p", ids:"h1", card:"section|div|article", header:"header|h1", nav:"nav|a",
  main:"main|p", footer:"footer", sources:"footer|h2", credit:"footer|p", cite:"cite",
  report:"details|ol|li", summary:"details|summary",
};
const properties = {
  color:"color", background:"background-color", line:"line-height", size:"font-size",
  font:"font-family", align:"text-align", padding:"padding", margin:"margin", border:"border",
  box:"box-sizing", width:"max-width", imageHeight:"height", marker:"list-style-type",
};
const clean = (s) => s.replace(/\s+/g, " ").trim();

function cssEvidence(topic, css) {
  const code = css.replace(/\/\*[\s\S]*?\*\//g, "");
  if (topic === "cssRule") return clean(code);
  const hits = [];
  for (const rule of code.split("}")) {
    const start = rule.indexOf("{");
    if (start < 0) continue;
    const selector = clean(rule.slice(0, start));
    const body = rule.slice(start + 1);
    if (topic === "classRule" || topic === "idRule") {
      const match = topic === "classRule" ? /hinweis|ungerade|gerade|^\./i : /start|^#/i;
      if (match.test(selector)) hits.push(selector + "{" + clean(body));
      continue;
    }
    for (const part of body.split(";")) {
      const declaration = clean(part);
      if (declaration.toLowerCase().split(/[\s:]/)[0] === properties[topic])
        hits.push(selector + "{" + declaration);
    }
  }
  return hits.join(";");
}

function anchorEvidence(text, topic) {
  const links = text.match(/<a\b[^<>]*>[^<]*/gi) || [];
  return links.filter((link) => {
    const href = link.match(/\bhref\s*=\s*["']?([^\s"'<>]+)/i)?.[1] || "";
    if (!href) return false;
    const external = /^https?:|^www\./i.test(href);
    const jump = href.startsWith("#") || /^(ideen|ablauf)$/i.test(href);
    if (topic === "external") return external;
    if (topic === "jump") return jump;
    return !external && !jump;
  }).map(clean).join("");
}

function evidence(topic, draft, source, index) {
  if (!tags[topic]) return cssEvidence(topic, draft.css || "");
  let code = draft.html || "";
  if (source === "t4a" && index >= 3) code = draft.contact || "";
  if ((topic === "back" && source === "l5") || (source === "l16" && index === 2))
    code = draft.pages?.find((p) => p.name === "kontakt.html")?.html || "";
  // Ignore comments, inline image data and unrelated markup. Nothing extracted
  // here is written to the learner's profile, exported or sent to a service.
  const text = code.replace(/<!--[\s\S]*?(?:-->|$)/g, "").replace(/data:image\/[^"'\s>]+/gi, "[image]");
  if (topic === "path" || topic === "external") return anchorEvidence(text, topic);
  if (topic === "jump") {
    const titles = (text.match(/<h2\b[^<>]*\bid\s*=[^<>]*>[^<]*/gi) || []).map(clean).join("");
    if (source === "l5") return index === 3 ? titles : anchorEvidence(text, topic);
    if (source === "t2a") return index === 2 ? titles : anchorEvidence(text, topic);
    return titles + anchorEvidence(text, topic);
  }
  if (topic === "bullets" || topic === "steps") {
    const lists = topic === "bullets" ? /<ul\b[^>]*>[\s\S]*?(?:<\/ul>|$)/gi : /<ol\b[^>]*>[\s\S]*?(?:<\/ol>|$)/gi;
    return (text.match(lists) || []).map(clean).join("");
  }
  const pattern = new RegExp("</?(?:" + tags[topic] + ")(?=[\\s/>]|$)[^<>]*(?:>[^<]*)?", "gi");
  return (text.match(pattern) || []).map(clean).join("");
}

export function forgetTopic(support, topic) {
  support.items = support.items.filter((item) => topicOf(item) !== topic);
}

function remember(support, source, index, repeated = false, focus) {
  const item = { source, index };
  if (focus && topicOf({source, index, focus}) !== topicOf(item)) item.focus = focus;
  const topic = topicOf(item);
  const prior = support.items.find((entry) => topicOf(entry) === topic);
  forgetTopic(support, topic);
  support.items.unshift({ ...item, repeat: repeated || !!prior });
}

// One snapshot per open editor, released on navigation. Starting with the
// current file prevents a reload or reopening a lesson from counting twice.
export function observeCode(support, source, initial, starter = {}) {
  let previous = { ...initial };
  const topics = practiceMap[source];
  return (draft, checks) => {
    if (support.paused) return false;
    const before = support.items.length;
    support.items = support.items.filter((item) =>
      item.source !== source || (!checks[item.index]?.passed &&
        topicOf(item) === topicOf({source, index:item.index, focus:checks[item.index]?.focus})));
    let miss = -1;
    if (checks.some((c) => !c.passed) && (draft.html !== previous.html || draft.css !== previous.css ||
        draft.contact !== previous.contact || draft.pages !== previous.pages)) {
      miss = checks.findIndex((c, i) => {
        if (c.passed || c.compare || !topics[i]) return false;
        const read = (d) => evidence(topicOf({source, index:i, focus:c.focus}), d, source, i);
        const current = read(draft);
        return current && current !== read(previous) && current !== read(starter);
      });
    }
    previous = { ...draft };
    // At most one new topic for a submission. Later, untouched requirements
    // are not treated as a collection of errors.
    if (miss !== -1) remember(support, source, miss, false, checks[miss].focus);
    return miss !== -1 || before !== support.items.length;
  };
}

export function observeQuiz(support, source) {
  const wrong = new Set();
  return (answer, passed) => {
    if (support.paused) return false;
    if (passed) {
      wrong.clear();
      const before = support.items.length;
      support.items = support.items.filter((item) => item.source !== source);
      return support.items.length !== before;
    }
    if (wrong.has(answer)) return false;
    wrong.add(answer);
    if (wrong.size < 2) return false;
    remember(support, source, 0, true);
    return true;
  };
}
