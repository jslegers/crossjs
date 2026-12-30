import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import Destructible, { Destructible as NamedDestructible } from "../../src/util/destructible.mjs";
const require = createRequire(import.meta.url);
const cjs = require("../../src/util/destructible.cjs");

test("Destructible CommonJS and ESM entrypoints expose the same class", () => {
  assert.equal(Destructible, NamedDestructible);
  assert.equal(cjs, Destructible);
  assert.equal(cjs.Destructible, Destructible);
});

test("Destructible runs registered cleanup handlers when destroyed", async () => {
  const lifecycle = new Destructible("unit-test");
  const calls = [];
  lifecycle.destruct(() => calls.push("first"));
  lifecycle.destruct(() => calls.push("second"));

  assert.equal(lifecycle.destroyed, false);
  assert.equal(lifecycle.destroy(), lifecycle);
  await lifecycle.promise;

  assert.equal(lifecycle.destroyed, true);
  assert.deepEqual(calls, ["first", "second"]);
});

test("Destructible clear removes a registered cleanup handler", async () => {
  const lifecycle = new Destructible("clear-test");
  let calls = 0;
  const handle = lifecycle.destruct(() => calls++);
  lifecycle.clear(handle);
  lifecycle.destroy();
  await lifecycle.promise;
  assert.equal(calls, 0);
});

test("Destructible exposes countdown and progress controls", async () => {
  const lifecycle = new Destructible("countdown-test");
  lifecycle.increment();
  assert.equal(lifecycle.countdown, 1);
  lifecycle.decrement();
  await lifecycle.promise;
  assert.equal(lifecycle.destroyed, true);
});
