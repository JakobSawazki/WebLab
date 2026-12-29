import test from "node:test";
import assert from "node:assert/strict";
import { lessons } from "../src/content.js";
import { predictions, predictionFocus } from "../src/predictions.js";
import { inspectHTML } from "../src/html-focus.js";
import { cssAt, declarationTip } from "../src/css-focus.js";
import { markedPreview } from "../src/lens.js";
import { preview } from "../src/checks.js";

test("Lupe verbindet explizite Tags auf beiden Wegen, auch bei gleicher Verschachtelung", () => {
  const html = "<DIV>\n  <div>Erde</div>\n</DIV>";
  const outer = inspectHTML(html, 2);
  assert.equal(outer.name, "div");
  assert.equal(outer.partner.line, 3);
  assert.equal(inspectHTML(html, outer.partner.start).partner.start, 0);
  assert.equal(inspectHTML(html, html.indexOf("Erde")).partner.start, html.indexOf("</div>"));
  assert.equal(inspectHTML(html, html.length).closing, true);
});

test("Attribute erkennen, auch bei > in einem Wert, leeren Elementen und Kommentaren", () => {
  const html = '<!-- <h1> -->\n<img alt="1 > 0" width=90 src="beet.png"><br>';
  const image = inspectHTML(html, html.indexOf("1 >"));
  assert.equal(image.line, 2);
  assert.equal(image.attribute, "alt");
  assert.equal(image.single, true);
  assert.equal(image.partner, null);
  assert.equal(image.problem, "");
  assert.equal(inspectHTML(html, html.indexOf("90")).attribute, "width");
  assert.equal(inspectHTML(html, 7).name, "Kommentar");
  assert.match(inspectHTML("<!--", 2).problem, /Kommentar/);
  const raw = '<script>const text = "<b>";</script><title>Ein <img></title>';
  assert.equal(inspectHTML(raw, raw.indexOf("<b>")).name, "script");
  assert.equal(inspectHTML(raw, raw.indexOf("<img>")).name, "title");
});

test("Unfertige und überkreuzte Tags geben eine konkrete Hilfe", () => {
  const html = "<p><strong>Test</p></strong>";
  for (const pos of [0, 4, html.indexOf("</p>")])
    assert.match(inspectHTML(html, pos).problem, /zuerst <strong> mit <\/strong>/);
  assert.match(inspectHTML("<h2>Beete", 1).problem, /<\/h2>/);
  assert.match(inspectHTML("</p>", 1).problem, /Start-Tag/);
  assert.match(inspectHTML("</img>", 1).problem, /kein End-Tag/);
  assert.match(inspectHTML("<a href='test", 11).problem, /Anführungs/);
  assert.match(inspectHTML("<h1", 3).problem, /mit >/);
  assert.ok(inspectHTML("", 0).note);
});

test("Die Lupe erklärt, wenn die geschriebene Struktur nicht zum Browser passt", () => {
  const block = "<p><h2>Beet</h2></p>";
  assert.match(inspectHTML(block, 1).problem, /beendet den Absatz/);
  assert.match(inspectHTML(block, 4).problem, /beendet den Absatz/);
  assert.match(inspectHTML("<a><a>Link</a></a>", 4).problem, /zweiten Link/);
  assert.match(inspectHTML("<ol><p>Erde</p></ol>", 6).problem, /li-Element/);
  assert.match(inspectHTML("<table><td>Mai</td></table>", 9).problem, /Zeile/);
  assert.equal(inspectHTML("<ul><li><p>Saat</p></li></ul>", 10).problem, "");
  assert.equal(inspectHTML("<p><a>Text</a></p>", 4).problem, "");
  assert.match(inspectHTML("<!--", 4).problem, /Kommentar/);
});

test("Die Lupe markiert nur in der kleinen Vorschau und hält den Quelltext unverändert", () => {
  const html = "<h1>Titel</h1><p>Erde</p>", css = "h1 {color: teal}";
  const view = markedPreview(html, css, inspectHTML(html, html.indexOf("</p>")));
  assert.ok(view.includes("<p data-weblab-focus>") && !view.includes("<h1 data-weblab-focus>"));
  assert.ok(view.includes("outline: 3px dashed"));
  assert.equal(markedPreview(html, css, null), preview(html, css));
  assert.equal(markedPreview("<title>T</title>", "", inspectHTML("<title>T</title>", 2)), preview("<title>T</title>", ""));
  assert.ok(!preview(html, css).includes("weblab-focus"));
});

test("Die aktive CSS-Regel berücksichtigt Kommentare, Anführungszeichen und Funktionen", () => {
  const css = '/* } */ p { content: "a; }"; background: url("data:ab;c"); }\n.tipp { margin: calc(3px + 1em); color: teal; }';
  const first = cssAt(css, css.indexOf("url"));
  assert.equal(first.selector, "p");
  assert.equal(first.fields.length, 2);
  assert.equal(first.active.value, 'url("data:ab;c")');
  const second = cssAt(css, css.indexOf("teal"));
  assert.equal(second.selector, ".tipp");
  assert.equal(second.active.property, "color");
  assert.equal(cssAt(css, css.length).selector, ".tipp");
  assert.equal(cssAt("p { color: red;", 3).closed, false);
  assert.ok(cssAt("@media screen { p { color: teal; }}", 20).note);
  assert.ok(cssAt("p", 0).note);
});

test("CSS-Hinweise für Doppelpunkt, Einheit, Dezimalpunkt, Eigenschaft und Semikolon", () => {
  const supports = (name, value) => ["color","font-size"].includes(name) && ["initial","0","teal"].includes(value);
  const tip = (s) => declarationTip(cssAt("p { " + s + " }", 6).fields[0], supports);
  assert.match(tip("color teal"), /Doppelpunkt/);
  assert.match(tip("color:"), /fehlt ein Wert/);
  assert.match(tip("font-size: 15"), /Einheit/);
  assert.match(tip("font-size: 1,5rem"), /Punkt/);
  assert.match(tip("colour: teal"), /Schreibweise/);
  assert.match(tip("color: red font-size: 14px"), /Semikolon/);
  for (const s of ["font-size: 0","color: teal !important", "--abstand: 1vw"]) assert.equal(tip(s), "");
});

test("Alle 16 Einheiten haben eigene Vermutungen und zwei lokal vergleichbare Beispiele", () => {
  assert.deepEqual(Object.keys(predictions), lessons.map(l => l.id));
  assert.equal(new Set(Object.values(predictions).map(q => q.question)).size, 16);
  for (const [id, q] of Object.entries(predictions)) {
    assert.equal(new Set(q.choices).size, 3);
    assert.ok(q.choices[q.answer] && q.transfer);
    const [a, b] = q.cases;
    assert.notEqual(a.label, b.label);
    assert.notEqual(a.html + a.css, b.html + b.css);
    for (const [i, c] of q.cases.entries()) {
      const code = c.html + c.css;
      assert.ok(c.why && code.includes(predictionFocus[id][i]), id);
      assert.doesNotMatch(code, /https?:|<script|on\w+\s*=|<iframe/i);
    }
  }
});
