import test from "node:test";
import assert from "node:assert/strict";
import { lessons, groups } from "../src/content.js";
import { blank, normalize, exportBackup, importBackup, xp, nagold } from "../src/state.js";
import { trainings, trainingFields, TRAINING_LIMIT } from "../src/training-sets.js";
import { canTrain } from "../src/training.js";

test("Zwei Aufgaben je Etappe, zwei Hilfestufen pro Ziel und nur benötigte Dateien", () => {
  assert.deepEqual(trainings.map((t) => t.key), groups.flatMap((_, i) => [i + 1 + "a", i + 1 + "b"]));
  for (const t of trainings) {
    assert.ok(t.name && t.minutes && t.explain && t.task && t.goals.length >= 3);
    const expected = t.key === "4a" ? ["html", "contact"] : t.key[0] === "3" ? ["html", "css"] : ["html"];
    assert.deepEqual(trainingFields(t), expected);
    for (const g of t.goals) {
      assert.ok(g.label && g.thought && g.hint && g.hint !== g.thought);
      assert.ok(expected.includes(g.file));
    }
  }
});

test("Training nur nach vollständiger Etappe, auch bei Lücken im importierten Lernpfad", () => {
  const state = blank();
  for (const phase of [1, 2, 3, 4]) {
    const required = lessons.filter((l) => l.group < phase).map((l) => l.id);
    state.completed = required.slice(0, -1);
    assert.equal(canTrain(phase, state), false);
    state.completed = required;
    assert.equal(canTrain(phase, state), true);
    state.completed = lessons.slice(1).map((l) => l.id);
    assert.equal(canTrain(phase, state), false);
  }
  assert.equal(canTrain(0, state), false);
  assert.equal(canTrain(5, state), false);
});

test("Alte Sicherungen, Trainingsdateien und Projekt bleiben voneinander unabhängig", () => {
  const previous = blank();
  delete previous.training;
  previous.drafts.l3 = {html:"Schulgarten",css:""};
  previous.completed = ["l1", "l2", "l3"];
  const state = importBackup({app:"WebLab",formatVersion:3,state:previous});
  assert.deepEqual(state.training, {});
  state.training = {
    "1a": {html:"Öäü",contact:"verwirf",solved:true},
    "3a": {html:"", css:"x".repeat(TRAINING_LIMIT + 50)},
    "4a": {html:123, contact:"Zurück"},
    "99": {html:"unbekannt"},
  };
  const again = importBackup(JSON.parse(JSON.stringify(exportBackup(state))));
  assert.deepEqual(again.training, {
    "1a": {html:"Öäü",solved:true}, "3a": {html:"",css:"x".repeat(TRAINING_LIMIT)}, "4a":{html:"",contact:"Zurück"},
  });
  assert.equal(xp(again), xp(previous));
  assert.equal(nagold(again), nagold(previous));
  assert.deepEqual({...again, training:{}}, normalize(previous));
});
