import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Cross, {
  web,
  installAll,
  ensurePlatform,
  capabilities,
  version,
  install
} from "../../index.mjs";

test("root ESM package exposes the integrated Web namespace", () => {
  assert.equal(typeof Cross.install, "function");
  assert.equal(typeof web.installAll, "function");
  assert.equal(typeof installAll, "function");
  assert.equal(typeof ensurePlatform, "function");
  assert.ok(web.PUBLIC_API_SYMBOLS.includes("ensurePlatform"));
  const target = {};
  const installed = Cross.install({ features: ["web.all"], global: target });
  assert.deepEqual(installed.installed, ["web.all"]);
  assert.equal(typeof target.Headers, "function");
});

test("unified mode both installs pure polyfills and web", () => {
  const target = Object.create(null);
  target.Object = Object;
  target.Array = Array;
  target.Promise = Promise;
  target.Map = Map;
  target.Set = Set;
  target.queueMicrotask = queueMicrotask;
  const r = install({ mode: "both", global: target });
  assert.ok(r.installed.includes("web.all"));
  assert.ok(r.installed.length > 1);
});

test("capabilities merges web featureReport", () => {
  const expectedVersion = JSON.parse(
    readFileSync(new URL("../../package.json", import.meta.url), "utf8")
  ).version;
  assert.equal(version, expectedVersion);
  const c = capabilities();
  assert.equal(c.version, expectedVersion);
  assert.ok(c.features);
  assert.ok(c.web === null || typeof c.web === "object");
});

test("package self-reference exposes web subpaths", async () => {
  const core = await import("crossjs/web/core");
  assert.equal(typeof core.installAll, "function");
  const platform = await import("crossjs/web/platform");
  assert.equal(typeof platform.ensurePlatform, "function");
  const fetch = await import("crossjs/web/fetch");
  assert.equal(typeof fetch.resolveHttpFetch, "function");
  const dom = await import("crossjs/web/dom");
  assert.equal(typeof dom.installDomMin, "function");
});

test("CommonJS bridge loads the complete ESM Web API", async () => {
  const cjs = await import("node:module").then(({ createRequire }) =>
    createRequire(import.meta.url)("../../index.cjs")
  );
  const api = await cjs.loadWeb();
  assert.equal(typeof api.installAll, "function");
  assert.equal(typeof cjs.installWeb, "function");
  const cjsSubpath = await import("node:module").then(({ createRequire }) =>
    createRequire(import.meta.url)("crossjs/web/core")
  );
  assert.equal(typeof cjsSubpath.installAll, "function");
});
