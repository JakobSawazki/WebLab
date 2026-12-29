import test from "node:test";
import assert from "node:assert/strict";
import { lessons, byId } from "../src/content.js";
import { nextStep, feedbackView } from "../src/coach.js";
import { altPlaceholder } from "../src/checks.js";
import { compareView } from "../src/compare.js";

test("Jedes offene Kriterium in allen 16 Einheiten führt zu einem Tipp in der richtigen Datei", () => {
  for (const l of lessons) {
    const d = Object.freeze({ html: l.starter, css: "" });
    const results = l.criteria.map(() => ({ passed: true }));
    assert.equal(nextStep(l, results, d).ready, true);
    for (const [i, c] of l.criteria.entries()) {
      const current = results.with(i, { passed: false });
      const step = nextStep(l, current, d);
      assert.equal(step.file, c.cssSelector ? "style.css" : "index.html", l.id);
      assert.equal(step.count, results.length - 1);
      assert.ok(step.tip?.length > 15);
    }
  }
});

test("Stelle zeigen markiert ausschließlich den gewünschten Text und ändert den Entwurf nicht", () => {
  const l = byId("l1");
  const source = l.starter;
  const lines = ["Mein Webprojekt", "Hier entsteht meine Seite.", "gemeinsam"];
  for (let i = 0; i < lines.length; i++) {
    const html = i === 2 ? source.replace(lines[1], "Wir pflanzen gemeinsam Gemüse.") : source;
    const step = nextStep(l, l.criteria.map((_, n) => ({ passed: n < i })), Object.freeze({ html }));
    assert.equal(step.start, html.indexOf(lines[i]));
    assert.equal(step.length, i === 2 ? 0 : lines[i].length);
    assert.equal(step.line, i === 0 ? 1 : 2);
  }
  const image = nextStep(byId("l6"), [{ passed: false }], { html: '<img alt="' + altPlaceholder + '">' });
  assert.equal(image.length, altPlaceholder.length);
});

test("Beim Einstieg in CSS kommt die Überschrift vor der Schriftfamilie und der Verknüpfung", () => {
  const l = byId("l9"), d = { html: "", css: "" };
  const results = l.criteria.map(() => ({ passed: false }));
  assert.match(nextStep(l, results, d).tip, /h1/);
  results[2].passed = true;
  assert.match(nextStep(l, results, d).tip, /font-family/);
  results[1].passed = true;
  assert.equal(nextStep(l, results, d).file, "index.html");
});

test("Hinweise mit HTML erscheinen als Text und Verweise zur Kontaktseite bleiben erhalten", () => {
  const l = byId("l5"), d = { html: "" };
  const results = l.criteria.map(() => ({ passed: true }));
  results[4] = { passed: false, file: "kontakt.html", tip: '<a href="index.html">Start</a>' };
  const step = nextStep(l, results, d);
  assert.equal(step.file, "kontakt.html");
  const html = feedbackView(l, results, step);
  assert.match(html, /&lt;a href=/);
  assert.doesNotMatch(html, /<a href=/);
});

test("Interaktive Beispiele arbeiten in 01–09 ausschließlich mit lokalen Inhalten", () => {
  for (const [i, l] of lessons.entries()) {
    const example = compareView(l.id);
    if (i >= 9) assert.equal(example, "");
    else {
      assert.ok((example.match(/data-compare=/g) || []).length >= 2);
      assert.equal((example.match(/aria-pressed="true"/g) || []).length, 1);
      assert.doesNotMatch(example, /https?:|<script|autoplay/i);
    }
  }
});
