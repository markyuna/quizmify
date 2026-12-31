import assert from "node:assert/strict";
import { test } from "node:test";

import { createRequestLimit, createSharedTask } from "../src/lib/requestLimit.ts";

test("a player is stopped at the limit, others aren't, and it opens again later", () => {
  const allow = createRequestLimit({ max: 3, windowMs: 1000 });
  for (let i = 0; i < 3; i++) assert.equal(allow("a", i), true);
  assert.equal(allow("a", 500), false);
  assert.equal(allow("b", 500), true);
  // Only the first request has aged out; the refused one never counted.
  assert.equal(allow("a", 1000), true);
  assert.equal(allow("a", 1000), false);
});

test("requests for the same key share one run", async () => {
  const run = createSharedTask();
  let runs = 0;
  const task = async () => {
    runs++;
    await new Promise((resolve) => setTimeout(resolve, 5));
    return runs;
  };
  assert.deepEqual(await Promise.all([run("game", task), run("game", task), run("other", task)]), [2, 2, 2]);
  assert.equal(runs, 2);
  await run("game", task);
  assert.equal(runs, 3);
});

test("a run that fails can be tried again", async () => {
  const run = createSharedTask();
  await assert.rejects(run("game", async () => { throw new Error("OpenAI is down"); }));
  assert.equal(await run("game", async () => "ok"), "ok");
});
