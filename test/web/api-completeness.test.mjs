import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as api from "../../modules/web/src/browser-apis.js";
import { PUBLIC_API_SYMBOLS, MISSING_FEATURES } from "../../modules/web/src/api-manifest.js";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

describe("API completeness", () => {
  it("exports every PUBLIC_API_SYMBOLS entry", () => {
    const missing = [];
    for (const name of PUBLIC_API_SYMBOLS) {
      if (typeof api[name] === "undefined") missing.push(name);
    }
    assert.equal(missing.length, 0, `Missing exports: ${missing.join(", ")}`);
  });

  it("docs/API.md exists and lists installAll", () => {
    const apiMd = join(root, "docs", "web", "API.md");
    assert.ok(existsSync(apiMd), "docs/API.md must exist (run npm run docs:api)");
    const text = readFileSync(apiMd, "utf8");
    assert.ok(text.includes("installAll"), "API.md should document installAll");
    assert.ok(text.includes("Export index"), "API.md should have export index");
  });

  it("README documents missing features", () => {
    const readme = readFileSync(join(root, "README.md"), "utf8");
    assert.ok(/Missing/i.test(readme), "README must have Missing section");
    // At least half of manifest missing features mentioned
    let hits = 0;
    for (const m of MISSING_FEATURES) {
      const key = m.split(/[\s/]/)[0];
      if (readme.includes(key) || readme.toLowerCase().includes(key.toLowerCase())) hits++;
    }
    assert.ok(hits >= 5, `README should mention major missing areas (hits=${hits})`);
  });

  it("MISSING_FEATURES is non-empty (honest scope)", () => {
    assert.ok(MISSING_FEATURES.length >= 10);
  });

  it("featureReport returns structured capability object", () => {
    const report = api.featureReport();
    assert.equal(typeof report, "object");
    assert.ok(report.streams || report.fetch !== undefined || report.runtime);
  });
});
