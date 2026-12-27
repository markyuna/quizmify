import assert from "node:assert/strict";
import { test } from "node:test";

import { formatPublicPlayerName } from "../src/lib/playerName.ts";

test("only the first word and an initial are public", () => {
  assert.equal(formatPublicPlayerName("Marina Fernández de la Vega"), "Marina F.");
  assert.equal(formatPublicPlayerName("  Jean-Baptiste   delacroix "), "Jean-Baptiste D.");
  assert.equal(formatPublicPlayerName("Zoé"), "Zoé");
});

test("nothing is shown for an email address or an empty name", () => {
  assert.equal(formatPublicPlayerName("someone@example.com"), null);
  assert.equal(formatPublicPlayerName("Ana ana@example.com"), null);
  assert.equal(formatPublicPlayerName("   "), null);
  assert.equal(formatPublicPlayerName(null), null);
});
