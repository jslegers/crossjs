import test from "node:test";
import assert from "node:assert/strict";

import { createURLPattern, getURLPattern, urlSupport } from "../../src/web/url.js";
import {
  URLPattern as VendoredURLPattern,
  createURLPatternFull,
  installURLPattern
} from "../../src/web/urlpattern-full.js";

test("URLPattern helper falls back to the vendored standards implementation", () => {
  const pattern = createURLPattern({ pathname: "/users/:id" }, {});
  assert.ok(pattern instanceof VendoredURLPattern);
  assert.equal(pattern.test("https://example.test/users/42"), true);
  assert.equal(pattern.test("https://example.test/other/42"), false);
  assert.equal(pattern.exec("https://example.test/users/42").pathname.groups.id, "42");
});

test("URLPattern supports full pattern syntax and baseURL resolution", () => {
  const pattern = createURLPatternFull(
    { pathname: "/files/:name(.*)" },
    "https://example.test"
  );
  assert.equal(pattern.test("https://example.test/files/a/b.txt"), true);
  assert.equal(
    pattern.exec("https://example.test/files/a/b.txt").pathname.groups.name,
    "a/b.txt"
  );
});

test("native URLPattern is preferred over the vendored implementation", () => {
  class NativeURLPattern {
    constructor(input) { this.input = input; }
  }
  const target = { URLPattern: NativeURLPattern };
  assert.ok(createURLPattern("/users/:id", target) instanceof NativeURLPattern);
  assert.equal(getURLPattern(target), NativeURLPattern);
});

test("installURLPattern installs only when the target has no native implementation", () => {
  const target = {};
  assert.deepEqual(installURLPattern(target), { installed: ["URLPattern"] });
  assert.equal(target.URLPattern, VendoredURLPattern);
  assert.deepEqual(installURLPattern(target), { installed: [] });

  class NativeURLPattern {}
  const nativeTarget = { URLPattern: NativeURLPattern };
  assert.deepEqual(installURLPattern(nativeTarget), { installed: [] });
  assert.equal(nativeTarget.URLPattern, NativeURLPattern);
});

test("urlSupport reports the vendored URLPattern fallback as available", () => {
  const support = urlSupport({
    URL: globalThis.URL,
    URLSearchParams: globalThis.URLSearchParams
  });
  assert.equal(support.URLPattern, true);
});
