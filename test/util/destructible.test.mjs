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


test("Destructible drains active ephemeral work before resolving drain", async () => {
  const lifecycle = new Destructible("drain-test");
  let finish;
  const work = lifecycle.ephemeral("work", () => new Promise(resolve => { finish = resolve; }));
  let drained = false;
  const draining = lifecycle.drain().then(() => { drained = true; });

  await Promise.resolve();
  assert.equal(drained, false);
  finish("done");
  await work;
  await draining;
  assert.equal(drained, true);

  lifecycle.destroy();
  await lifecycle.promise;
});

test("destroying a parent destroys child destructibles and runs child cleanup", async () => {
  const parent = new Destructible("parent-test");
  const child = parent.ephemeral("child-test");
  const events = [];
  child.destruct(() => events.push("child-cleanup"));

  parent.destroy();
  await parent.promise;

  assert.equal(child.destroyed, true);
  assert.deepEqual(events, ["child-cleanup"]);
});

test("ephemeral failures reject the lifecycle and invoke panic handlers", async () => {
  const lifecycle = new Destructible("failure-test");
  let panics = 0;
  lifecycle.panic(() => { panics++; });
  lifecycle.ephemeral("failing-task", () => Promise.reject(new Error("task failed")));

  await assert.rejects(lifecycle.promise, error => error.code === "ERRORED" && error.errors?.[0]?.message === "task failed");
  assert.equal(lifecycle.destroyed, true);
  assert.equal(lifecycle.errored, true);
  assert.equal(panics, 1);
});

test("durable work that exits before destruction is reported as an error", async () => {
  const lifecycle = new Destructible("durable-test");
  lifecycle.durable("server", Promise.resolve());

  await assert.rejects(lifecycle.promise, error => error.code === "ERRORED" && error.errors?.[0]?.code === "DURABLE");
  assert.equal(lifecycle.destroyed, true);
});

test("clear accepts a collection of cleanup handles", async () => {
  const lifecycle = new Destructible("clear-many-test");
  const calls = [];
  const first = lifecycle.destruct(() => calls.push("first"));
  const second = lifecycle.destruct(() => calls.push("second"));
  lifecycle.clear([first, second]);
  lifecycle.destroy();
  await lifecycle.promise;
  assert.deepEqual(calls, []);
});
