import assert from "node:assert/strict";
import { test } from "node:test";

import { getReturnDeadline, getWholePacks } from "../src/lib/neurons/lots.ts";

const row = (amount, type = amount > 0 ? "earn_quiz" : "spend_morpion", relatedGameId = null) => ({
  type,
  amount,
  relatedGameId,
});
const bought = (amount) => row(amount, "purchase");
const whole = (rows, packs) => [...getWholePacks(rows, packs)].sort();
const A = { id: "a", neurons: 100 };
const B = { id: "b", neurons: 250 };

test("Neurons owned before a pack are spent first", () => {
  assert.deepEqual(whole([row(100), bought(100), row(-100)], [A]), ["a"]);
  assert.deepEqual(whole([row(100), bought(100), row(-100), row(-50)], [A]), []);
  assert.deepEqual(whole([bought(100), row(-50)], [A]), []);
});

test("Neurons earned after a pack don't protect it", () => {
  assert.deepEqual(whole([bought(100), row(50), row(-50)], [A]), []);
});

test("an older pack is used before a newer one", () => {
  assert.deepEqual(whole([bought(100), bought(250), row(-100)], [A, B]), ["b"]);
});

test("a returned pack is gone and doesn't shield the others", () => {
  const rows = [bought(100), bought(250), row(-100, "purchase", "a")];
  assert.deepEqual(whole(rows, [A, B]), ["b"]);
  assert.deepEqual(whole([...rows, row(-50)], [A, B]), []);
});

test("an old negative balance is paid by the next pack", () => {
  assert.deepEqual(whole([row(-50), bought(100)], [A]), []);
});

test("a ledger row that doesn't match its purchase is never returnable", () => {
  assert.deepEqual(whole([bought(500)], [A]), []);
});

test("14 full days after the day of purchase, moved past a weekend", () => {
  const end = (day) => getReturnDeadline(new Date(day), 14).toISOString();
  // Monday: the 14th day is a Monday.
  assert.equal(end("2026-12-07T10:00:00Z"), "2026-12-22T00:00:00.000Z");
  // Saturday: the 14th day is a Saturday, so it runs to the end of Monday.
  assert.equal(end("2026-12-05T23:59:00Z"), "2026-12-22T00:00:00.000Z");
});
