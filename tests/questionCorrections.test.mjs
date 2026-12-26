// Run with `npm test` (Node's built-in runner; Node strips the TS types).
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  findKnownFactError,
  rejectKnownFactErrors,
} from "../src/lib/questionCorrections.ts";

const q = (question, correct_answer) => ({ question, correct_answer });

test("rejects Philip II as the king behind Notre-Dame's construction, in every language", () => {
  const wrong = [
    q(
      "¿Quién fue el rey de Francia que ordenó la construcción de la Catedral de Notre Dame?",
      "Felipe II"
    ),
    q(
      "¿Qué rey reinaba en Francia cuando comenzó la construcción de Notre-Dame de París?",
      "Felipe II (Felipe Augusto)"
    ),
    q("Quel roi de France a ordonné la construction de Notre-Dame de Paris ?", "Philippe Auguste"),
    q("Which French king ordered Notre-Dame Cathedral to be built?", "Philip II"),
    q("Which king of France was reigning when Notre Dame was built?", "Louis IX"),
  ];

  for (const question of wrong) {
    assert.equal(findKnownFactError(question), "notre-dame-construction-king", question.question);
  }
});

test("accepts Louis VII for Notre-Dame's construction", () => {
  const right = [
    q(
      "¿Qué rey reinaba en Francia cuando comenzó la construcción de la Catedral de Notre-Dame de París en 1163?",
      "Luis VII"
    ),
    q("Sous quel roi la construction de Notre-Dame de Paris a-t-elle commencé ?", "Louis VII"),
    q("Under which king did the building of Notre-Dame begin?", "Louis VII"),
  ];

  for (const question of right) {
    assert.equal(findKnownFactError(question), null, question.question);
  }
});

test("rejects any treaty other than Frankfurt as the end of the Franco-Prussian War", () => {
  const wrong = [
    q(
      "¿Qué tratado puso fin a la participación de Francia en la Guerra Franco-Prusiana?",
      "Tratado de Versalles"
    ),
    q("Quel traité a mis fin à la guerre franco-prussienne ?", "Traité de Versailles"),
    q("Which treaty ended the Franco-Prussian War?", "Treaty of Amiens"),
  ];

  for (const question of wrong) {
    assert.equal(findKnownFactError(question), "franco-prussian-war-treaty", question.question);
  }
});

test("accepts the Treaty of Frankfurt, however it is spelled", () => {
  const right = [
    q(
      "¿Qué tratado puso fin a la participación de Francia en la Guerra Franco-Prusiana?",
      "Tratado de Frankfurt"
    ),
    q("¿Qué tratado puso fin a la Guerra Franco-Prusiana?", "Tratado de Fráncfort"),
    q("Quel traité a mis fin à la guerre franco-prussienne ?", "Traité de Francfort"),
    q("Which treaty ended the Franco-Prussian War?", "Treaty of Frankfurt"),
    // The preliminary peace is a different, legitimate question.
    q(
      "¿Qué tratado preliminar se firmó en febrero de 1871 durante la Guerra Franco-Prusiana?",
      "Tratado de Versalles"
    ),
  ];

  for (const question of right) {
    assert.equal(findKnownFactError(question), null, question.question);
  }
});

test("leaves unrelated questions alone", () => {
  const unrelated = [
    q("Quel roman de Victor Hugo se déroule autour de la cathédrale Notre-Dame ?", "Notre-Dame de Paris"),
    q("Which structure is a prime example of Gothic architecture?", "Notre-Dame Cathedral"),
    q("¿En qué año comenzó la Guerra Franco-Prusiana?", "1870"),
    q("¿Quién fue el rey de Francia conocido como el Rey Sol?", "Luis XIV"),
  ];

  const { kept, rejected } = rejectKnownFactErrors(unrelated);
  assert.equal(kept.length, unrelated.length);
  assert.equal(rejected.length, 0);
});

test("rejectKnownFactErrors separates wrong questions and names the rule", () => {
  const good = q("Which treaty ended the Franco-Prussian War?", "Treaty of Frankfurt");
  const bad = q("Which French king ordered Notre-Dame Cathedral to be built?", "Philip II");

  const { kept, rejected } = rejectKnownFactErrors([good, bad]);
  assert.deepEqual(kept, [good]);
  assert.deepEqual(rejected, [{ question: bad, ruleId: "notre-dame-construction-king" }]);
});
