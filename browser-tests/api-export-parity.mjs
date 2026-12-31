import { createServer } from "node:http";
import { readFileSync, globSync } from "node:fs";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = resolve(fileURLToPath(new URL("../", import.meta.url)));
const engine = process.argv[2] || "chromium";
if (!["chromium", "firefox", "webkit"].includes(engine)) throw new Error("Expected chromium, firefox, or webkit");
const require = createRequire(import.meta.url);
const playwright = require("playwright");
const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));

function browserBranch(value) {
  if (!value || typeof value !== "object") return null;
  if (Object.hasOwn(value, "browser")) {
    const branch = value.browser;
    if (typeof branch === "string") return { target: branch };
    if (branch && typeof branch === "object") return { target: branch.import || branch.default || null };
  }
  for (const child of Object.values(value)) {
    const found = browserBranch(child);
    if (found) return found;
  }
  return null;
}

const surfaces = [];
for (const [key, value] of Object.entries(pkg.exports || {})) {
  const branch = browserBranch(value);
  if (!branch || !branch.target) continue;
  if (!branch.target.includes("*")) {
    surfaces.push({ key, target: branch.target });
    continue;
  }
  const pattern = branch.target.replace(/^\.\//, "");
  const wildcardAt = pattern.indexOf("*");
  const prefix = pattern.slice(0, wildcardAt);
  const suffix = pattern.slice(wildcardAt + 1);
  for (const match of globSync(pattern, { cwd: root })) {
    if (!match.startsWith(prefix) || !match.endsWith(suffix)) continue;
    const capture = match.slice(prefix.length, match.length - suffix.length);
    surfaces.push({ key: key.replace("*", capture), target: "./" + match });
  }
}
const targets = [...new Set(surfaces.map(surface => surface.target))];
const mime = { ".mjs": "text/javascript", ".js": "text/javascript", ".cjs": "text/javascript", ".json": "application/json" };
const server = createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
  catch { res.writeHead(400); return res.end(); }
  const file = resolve(root, "." + pathname);
  if (!file.startsWith(root + sep) || !Object.hasOwn(mime, extname(file))) {
    res.writeHead(403);
    return res.end();
  }
  try {
    res.writeHead(200, { "content-type": mime[extname(file)] + "; charset=utf-8", "access-control-allow-origin": "*" });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404);
    res.end();
  }
});

await new Promise(done => server.listen(0, "127.0.0.1", done));
let browser;
try {
  browser = await playwright[engine].launch();
  const page = await browser.newPage();
  const origin = "http://127.0.0.1:" + server.address().port;
  await page.goto(origin + "/");
  const imports = await page.evaluate(async ({ origin, targets }) => {
    const results = [];
    for (const target of targets) {
      try {
        const module = await import(origin + "/" + target.replace(/^\.\//, ""));
        results.push({ target, status: "loaded", runtimeNames: Object.keys(module).sort() });
      } catch (error) {
        results.push({ target, status: "failed", error: String(error?.stack || error) });
      }
    }
    return results;
  }, { origin, targets });
  const byTarget = new Map(imports.map(result => [result.target, result]));
  const report = {
    schemaVersion: 1,
    engine,
    browserVersion: browser.version(),
    generatedAt: new Date().toISOString(),
    packageVersion: pkg.version,
    surfaces: surfaces.map(surface => ({ ...surface, ...byTarget.get(surface.target) })),
    summary: {
      exportConditions: surfaces.length,
      uniqueTargets: targets.length,
      loaded: imports.filter(result => result.status === "loaded").length,
      failed: imports.filter(result => result.status !== "loaded").length
    }
  };
  const { mkdirSync, writeFileSync } = await import("node:fs");
  const output = resolve(root, "reports");
  mkdirSync(output, { recursive: true });
  writeFileSync(resolve(output, "browser-api-imports-" + engine + ".json"), JSON.stringify(report, null, 2) + "\n");
  const markdown = [
    "# Real-browser conditional export import check",
    "",
    "- Browser: " + engine + " " + report.browserVersion,
    "- Conditional exports: " + report.summary.exportConditions,
    "- Unique targets: " + report.summary.uniqueTargets,
    "- Loaded: " + report.summary.loaded,
    "- Failed: " + report.summary.failed,
    "",
    "## Results",
    "",
    ...report.surfaces.map(surface => "- " + surface.key + " -> " + surface.target + ": " + surface.status +
      (surface.error ? " (" + surface.error.split("\n")[0] + ")" : "")),
    "",
    "Importability and matching export-name inventories are structural evidence only; this check does not establish behavioral or TypeScript semantic parity.",
    ""
  ].join("\n");
  writeFileSync(resolve(output, "browser-api-imports-" + engine + ".md"), markdown);
  console.log(JSON.stringify(report.summary, null, 2));
  if (report.summary.failed) process.exitCode = 1;
} finally {
  await browser?.close();
  await new Promise(done => server.close(done));
}
