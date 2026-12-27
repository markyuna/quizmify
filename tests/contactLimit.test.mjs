import assert from "node:assert/strict";
import { test } from "node:test";

import { allowContactMessage, CONTACT_MAX_IN_TOTAL, CONTACT_MAX_PER_VISITOR } from "../src/lib/contactLimit.ts";

const MINUTE = 60_000;

test("a visitor is stopped after a few messages, and can write again later", () => {
  const start = 1_000_000;
  for (let i = 0; i < CONTACT_MAX_PER_VISITOR; i++) assert.equal(allowContactMessage("a", start + i), true);
  assert.equal(allowContactMessage("a", start + MINUTE), false);
  assert.equal(allowContactMessage("b", start + MINUTE), true);
  assert.equal(allowContactMessage("a", start + 11 * MINUTE), true);
});

test("many visitors together are stopped too", () => {
  const start = 100_000_000;
  let accepted = 0;
  for (let i = 0; i < CONTACT_MAX_IN_TOTAL + 10; i++) if (allowContactMessage(`v${i}`, start)) accepted++;
  assert.equal(accepted, CONTACT_MAX_IN_TOTAL);
});
