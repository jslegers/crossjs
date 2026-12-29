import { readFile } from "node:fs/promises";
import {
  createMemoryStorage,
  createStorageAdapter,
  resolveFetch,
  featureReport,
  installAll
} from "../../modules/web/src/browser-apis.js";

const pkg = JSON.parse(await readFile(new URL("../../package.json", import.meta.url), "utf8"));
if (pkg.version !== "1.0.0-rc.17") {
  throw new Error(`Expected version 1.0.0-rc.17, got ${pkg.version}`);
}

const storage = createStorageAdapter(createMemoryStorage());
await storage.set("release-check", "ok");
if ((await storage.get("release-check")) !== "ok") {
  throw new Error("Storage smoke test failed");
}

if (typeof resolveFetch().fetch !== "function") {
  throw new Error("Fetch adapter missing");
}

const before = featureReport();
const { installed } = installAll();
const after = featureReport();

console.log("Release metadata and smoke checks passed.");
console.log("Installed (may be empty on modern Node):", installed);
console.log("Feature report:", JSON.stringify({ before: before.runtime, after: after.abort }, null, 2));
