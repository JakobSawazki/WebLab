// Read the source, not a browser-repaired DOM. Check explicit tag pairs as
// taught in WebLab, including nested elements with the same name.
const single = new Set("area base br col embed hr img input link meta param source track wbr !doctype".split(" "));
const raw = new Set(["script","style","textarea","title"]);
const invisible = new Set(["html","head","body","title","meta","style","link","script","template","source","track","base","!doctype"]);
// The browser closes a paragraph early in front of these common blocks.
const breaksParagraph = new Set("article div footer h1 h2 h3 h4 h5 h6 header hr main nav ol p section table ul".split(" "));

function checkNesting(token, open) {
  const parent = open.at(-1), name = token.name;
  if (!parent) return;
  let problem = "";
  if (breaksParagraph.has(name) && parent.name === "p")
    problem = "Der Browser beendet den Absatz vor <" + name + ">. Schreibe </p> davor und setze beide Elemente untereinander.";
  else if (name === "a" && open.some(item => item.name === "a"))
    problem = "Ein Link gehört nicht in einen zweiten Link. Beende den ersten mit </a>.";
  else if (["ul","ol"].includes(parent.name) && !["li","script","template"].includes(name))
    problem = "In einer Liste gehört jeder Eintrag in ein li-Element. Setze <li> um den Inhalt.";
  else if (["td","th"].includes(name) && parent.name !== "tr")
    problem = "Eine Tabellenzelle gehört in eine Zeile. Stelle <tr> vor die erste Zelle und </tr> hinter die letzte.";
  if (problem) {
    token.problem ||= problem;
    parent.problem ||= problem;
  }
}
const lineAt = (text, pos) => text.slice(0, pos).split("\n").length;
const place = (text, token) => ({
  start: token.start, end: token.end, line: lineAt(text, token.start),
});

function attributeAt(text, token, pos) {
  const part = text.slice(token.nameEnd, token.end);
  const pattern = /([^\s"'<>/=]+)(?:\s*=\s*(?:"[^"]*(?:"|$)|'[^']*(?:'|$)|[^\s>]+))?/g;
  for (const match of part.matchAll(pattern)) {
    const start = token.nameEnd + match.index;
    if (pos >= start && pos < start + match[0].length)
      return match[1].slice(0, 60).toLowerCase();
  }
  return "";
}

export function inspectHTML(text, position) {
  const pos = Math.max(0, Math.min(position, text.length));
  const open = [], matcher = /<!--|<\s*(\/?)\s*(!doctype|[a-z][\w:-]*)\b/ig;
  let current = null, last = null, match, count = 0;
  while ((match = matcher.exec(text))) {
    const start = match.index;
    if (++count > 20000 || open.length > 200)
      return { note:"Sehr viele Tags. Probiere den Abschnitt einzeln im freien Labor aus." };
    if (pos < start && !current) current = open.at(-1) || last;
    if (match[0] === "<!--") {
      const stop = text.indexOf("-->", start + 4);
      matcher.lastIndex = stop < 0 ? text.length : stop + 3;
      if (pos >= start && (pos < matcher.lastIndex || stop < 0))
        return {name:"Kommentar", problem:stop < 0 ? "Beende den Kommentar mit -->." : "", line:lineAt(text, start)};
      continue;
    }
    const nameEnd = matcher.lastIndex;
    const name = match[2].toLowerCase();
    let i = nameEnd, quote = "";
    for (; i < text.length; i++) {
      const char = text[i];
      if (quote) { if (char === quote) quote = ""; }
      else if (char === '"' || char === "'") quote = char;
      else if (char === ">" || char === "<") break;
    }
    const closed = text[i] === ">";
    const end = closed ? i + 1 : i;
    const token = {name, start, end, nameEnd, closing:!!match[1], single:single.has(name)};
    last = token;
    if (pos >= start && pos < end) current = token;
    matcher.lastIndex = end;
    if (!closed) {
      token.problem = quote ? "Eine Anführungsmarke fehlt. Prüfe, wo der Attributwert endet." : "Schließe das Tag mit >.";
      if (pos === end && end === text.length) current = token;
      continue;
    }
    if (/^<(?:\s|\/\s)/.test(match[0])) token.problem = "Setze den Namen direkt hinter < oder </.";
    if (!token.closing) checkNesting(token, open);
    if (token.closing) {
      const index = open.findLastIndex((item) => item.name === name);
      if (index < 0) {
        token.problem = token.single ? "Dieses Element braucht kein End-Tag." :
          "Hier fehlt ein passendes Start-Tag <" + name + ">. Vergleiche die Namen.";
        continue;
      }
      const first = open[index];
      token.partner = first;
      first.partner = token;
      if (index < open.length - 1) {
        const inner = open.at(-1);
        const problem = "Schließe zuerst <" + inner.name + "> mit </" + inner.name + "> und danach <" + name + ">.";
        token.problem = first.problem = inner.problem = problem;
      }
      open.length = index;
    } else if (!token.single) {
      open.push(token);
      if (raw.has(name)) {
        const close = new RegExp("</" + name + "\\s*>", "ig");
        close.lastIndex = end;
        const closing = close.exec(text);
        matcher.lastIndex = closing ? closing.index : text.length;
      }
    }
  }
  current ||= open.at(-1) || last;
  if (!current) return {note:"Setze den Cursor in ein HTML-Tag, zum Beispiel <p>. Die Lupe erklärt dir die Stelle."};
  const first = current.closing ? current.partner : current;
  const name = current.name;
  const problem = current.problem || first?.problem ||
    (!current.single && !current.partner ? "Setze für diese Übung noch das passende End-Tag </" + name + ">." : "");
  return {
    ...place(text, current), name, closing:current.closing, single:current.single,
    attribute:first && pos >= first.nameEnd && pos < first.end ? attributeAt(text, first, pos) : "",
    partner:current.partner ? place(text, current.partner) : null,
    marker:first && !invisible.has(name) && !first.problem ? first.nameEnd : null,
    problem,
  };
}
