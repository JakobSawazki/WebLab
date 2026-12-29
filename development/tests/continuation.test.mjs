import test from "node:test";
import assert from "node:assert/strict";
import { lessons } from "../src/content.js";
import { blank } from "../src/state.js";
import { startingDraft } from "../src/journey.js";
import { hasWork, remainingTask } from "../src/continuation.js";

test("Alle 16 Einheiten führen vom ersten Entwurf bis zum Abschluss zur offenen Stelle", () => {
  for (const l of lessons) {
    const s = blank();
    s.drafts[l.id] = startingDraft(s.drafts, l.id);
    assert.equal(hasWork(l, s), false);
    s.drafts[l.id].html += "<p>Ein Anfang</p>";
    assert.equal(hasWork(l, s), true);
    assert.equal(remainingTask(l, s, [{passed:false}]).target, "code");
    const resume = () => remainingTask(l, s, [{passed:true}]);
    assert.equal(resume().target, "quiz");
    s.quiz[l.id] = true;
    s.checks[l.id] = [true];
    assert.equal(resume().target, "self");
    s.checks[l.id] = l.checks.map(() => true);
    assert.equal(resume().target, "profile");
    s.profile = { name:"TES.WEB", className:"Test" };
    assert.equal(resume().target, "finish");
    s.completed.push(l.id);
    assert.equal(hasWork(l, s), false);
    assert.equal(resume(), null);
  }
});
test("Eine geerbte Seite allein überspringt keine Einführung. CSS- oder Unterseitenänderungen zählen", () => {
  const s = blank(), l = lessons[8];
  s.drafts.l8 = {html:"Garten",css:"",pages:[{name:"kontakt.html",html:"Kontakt"}]};
  s.drafts.l9 = startingDraft(s.drafts, "l9");
  assert.equal(hasWork(l, s), false);
  s.drafts.l9.css = "p{color:navy}";
  assert.equal(hasWork(l, s), true);
  s.drafts.l9.css = "";
  s.drafts.l9.pages[0].html += "!";
  assert.equal(hasWork(l, s), true);
});
