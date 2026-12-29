import test from "node:test";
import assert from "node:assert/strict";
import { lessons } from "../src/content.js";
import { exercises } from "../src/exercises.js";
import { trainings } from "../src/training-sets.js";
import { blank, normalize, exportBackup, importBackup } from "../src/state.js";
import { normalizeSupport, practiceMap, topicOf } from "../src/practice-map.js";
import { observeCode, observeQuiz, forgetTopic } from "../src/practice-detection.js";
import { drills, fitsGap, gapFeedback } from "../src/practice-tasks.js";
import { suggestions } from "../src/practice.js";

const results = (source, ...open) => practiceMap[source].map((_, i) => ({passed:!open.includes(i)}));
const pick = (support) => support.items.filter((item) => item.repeat).map(topicOf);

test("Alle Aufträge, Quizfragen, Mini-Editoren und Trainingsziele haben passende Aufgaben", () => {
  for (const [i, l] of lessons.entries()) {
    assert.equal(practiceMap[l.id].length, l.criteria.length);
    assert.equal(practiceMap["q" + (i+1)].length, 1);
    exercises[l.id].forEach((e, j) =>
      assert.equal(practiceMap["x" + (i+1) + "-" + (j+1)].length, e.checks.length));
  }
  for (const t of trainings) assert.equal(practiceMap["t" + t.key].length, t.goals.length);
  const topics = new Set([...Object.values(practiceMap).flat(), "dimensions", "detail"]);
  assert.deepEqual(topics, new Set(Object.keys(drills)));
  for (const name of topics) {
    const d = drills[name];
    assert.ok(d.title && d.rule);
    assert.equal(d.steps.length, 2);
    for (const step of d.steps) {
      assert.equal(step[1].split("¦").length, 2, name);
      assert.ok(step[0].length && step[2].length && fitsGap(step, " " + step[2] + " "));
      assert.ok(!fitsGap(step, "") && !fitsGap(step, "??"));
      assert.ok(gapFeedback(step, "??").length);
    }
  }
  assert.ok(!fitsGap(drills.jump.steps[1], "Ernte"));
  assert.ok(fitsGap(drills.heading.steps[1], "</H1>"));
  assert.match(gapFeedback(drills.heading.steps[1], "<h1>"), /Schrägstrich/);
  assert.match(gapFeedback(drills.size.steps[1], "18"), /Einheit/);
});

test("Kein Zählen bei Start, Doppelklick, Leerraum, Kommentaren, fremder Änderung und Neuladen", () => {
  const support = normalizeSupport();
  const starter = {html:lessons[0].starter};
  const check = observeCode(support, "l1", starter, starter);
  const r = results("l1", 0,1,2);
  assert.equal(check(starter,r),false);
  assert.equal(check({html:""},r),false);
  const work = {html:"<h1>Garten"};
  assert.equal(check(work,r),true);
  assert.equal(check(work,r),false);
  assert.equal(check({html:"<h1>Garten  <!-- Idee -->\n"},r),false);
  check({html:"<h1>Garten<p>Neu</p>"},r);
  assert.deepEqual(pick(support),[]);
  const returned = observeCode(support,"l1",work,starter);
  returned(work,r);
  assert.deepEqual(pick(support),[]);
  returned({html:"<h1>Garten</h2>"},r);
  assert.deepEqual(pick(support),["heading"]);
  returned({html:"<h1>Garten</h1>"},results("l1",1,2));
  assert.deepEqual(pick(support),[]);
});

test("Bei CSS, Links und Listen zählen nur relevante Änderungen", () => {
  for (const [source, index, field, first, unrelated, second] of [
    ["l11",3,"css","body{font-size:12;}","body{color: red}","body{font-size:13;}"],
    ["l10",2,"css","hinweis{color:red}","#start{text-align:center}","hinweis{color:green}"],
    ["l5",2,"html",'<a href="#traum">zum Beet</a>','<a href="kontakt.html">Ort</a>','<a href="#beet">zum Beet</a>'],
    ["l4",1,"html","<ol><li>A</li></ol>","<ul><li>B</li></ul>","<ol><li>C</li></ol>"],
    ["t4a",4,"contact",'<a href="falsch">Test</a>',"<!-- Hallo -->",'<a href="seite">Test</a>'],
  ]) {
    const s = normalizeSupport(), observe = observeCode(s,source,{});
    const r = results(source,index);
    observe({[field]:first},r);
    observe({[field]:first+unrelated},r);
    assert.deepEqual(pick(s),[],source);
    observe({[field]:second},r);
    assert.deepEqual(pick(s),[practiceMap[source][index]],source);
    observe({[field]:second},results(source));
    assert.deepEqual(s.items,[]);
  }
});

test("Abweichende Formulierungen zählen nicht. Wechselnde Fehlerursachen werden getrennt", () => {
  const s = normalizeSupport(), observe = observeCode(s,"l6",{});
  for (const text of ["a","b"]) observe({html:'<img alt="'+text+'">'},[{passed:false,compare:"Vergleiche"}]);
  assert.equal(s.items.length,0);
  observe({html:'<img alt="x">'},results("l6",0));
  const size = [{passed:false,focus:"dimensions"}];
  observe({html:'<img alt="Gartenbild" width="0">'},size);
  assert.deepEqual(pick(s),[]);
  observe({html:'<img alt="Gartenbild" width="2px">'},size);
  assert.deepEqual(pick(normalizeSupport(s)),["dimensions"]);
  observe({html:'<img alt="Gartenbild" width="200" height="120">'},results("l6"));
  assert.equal(s.items.length,0);
});

test("Wiederholung über zwei Aufgabentypen, zwei verschiedene Quizantworten und Pause", () => {
  const s = normalizeSupport();
  observeCode(s,"l1",{})({html:"<h1>Blume"},results("l1",0));
  observeCode(s,"x1-1",{})({html:"<h1>Kresse"},results("x1-1",0));
  assert.deepEqual(pick(s),["heading"]);
  forgetTopic(s,"heading");
  const quiz = observeQuiz(s,"q5");
  quiz(0,false); quiz(0,false);
  assert.deepEqual(s.items,[]);
  quiz(2,false);
  assert.deepEqual(pick(s),["path"]);
  quiz(1,true);
  assert.deepEqual(s.items,[]);
  s.paused = true;
  quiz(0,false); quiz(2,false);
  for (const html of ["<h1>Garten","<h1>AG"]) observeCode(s,"l1",{})({html}, results("l1",0));
  assert.deepEqual(s.items,[]);
});

test("Sicherung übernimmt nur bekannte Prüfpunkte, keine Eingaben. Freischaltungen bleiben maßgeblich", () => {
  const state = blank();
  const observe = observeCode(state.support,"l1",{});
  for(const s of ["A","B"]) observe({html:"<h1>Privat"+s},results("l1",0));
  assert.equal(JSON.stringify(state.support).includes("Privat"),false);
  state.support.items.push({source:"__proto__",index:0,repeat:true},{source:"l1",index:999},
    {source:"l1",index:0,repeat:true},{source:"l2",index:0,repeat:true,comment:"Fremd"},
    {source:"t1a",index:1,repeat:true,focus:"Fremd"});
  const restored = importBackup(JSON.parse(JSON.stringify(exportBackup(state))));
  assert.equal(restored.support.items.length,3);
  assert.ok(!JSON.stringify(restored.support).includes("Fremd"));
  assert.deepEqual(suggestions(restored).map(topicOf),["heading"]);
  restored.completed=["l1","l3"];
  assert.equal(suggestions(restored).length,2);
  restored.completed.push("l2");
  assert.equal(suggestions(restored).length,3);
  restored.support.paused=true;
  assert.deepEqual(suggestions(restored),[]);
  delete state.support;
  assert.deepEqual(normalize(state).support,blank().support);
});
