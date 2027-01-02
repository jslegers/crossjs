import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { resolve, extname, sep, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = resolve(fileURLToPath(new URL("../", import.meta.url)));
const engine = process.argv[2] || "chromium";
if (!["chromium", "firefox", "webkit"].includes(engine)) throw new Error("Expected chromium, firefox, or webkit");
const require = createRequire(import.meta.url);
const playwright = require("playwright");
const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
const { extractDeclarationExports } = require(resolve(root, "scripts/audit-declaration-runtime-parity.cjs"));

function resolveTarget(value) {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return null;
  for (const condition of ["default", "import", "require", "node", "browser"]) {
    if (Object.hasOwn(value, condition)) {
      const target = resolveTarget(value[condition]);
      if (target) return target;
    }
  }
  return null;
}

function resolveTypes(value) {
  if (!value || typeof value !== "object") return null;
  if (typeof value.types === "string") return value.types;
  if (value.types && typeof value.types === "object") {
    const nested = resolveTypes(value.types);
    if (nested) return nested;
  }
  for (const condition of ["import", "require", "default", "node", "browser"]) {
    const found = resolveTypes(value[condition]);
    if (found) return found;
  }
  return null;
}

function browserBranch(value) {
  if (!value || typeof value !== "object") return null;
  if (Object.hasOwn(value, "browser")) {
    const branch = value.browser;
    if (typeof branch === "string") return { target: branch, types: null };
    if (branch && typeof branch === "object") {
      const importBranch = branch.import;
      const target = resolveTarget(importBranch) || resolveTarget(branch);
      const types = resolveTypes(importBranch) || resolveTypes(branch) || resolveTypes(value);
      return target ? { target, types } : null;
    }
  }
  for (const child of Object.values(value)) {
    const found = browserBranch(child);
    if (found) return found;
  }
  return null;
}

function declarationGraph(declarationPath, seen = new Set(), names = new Set(), issues = []) {
  const absolute = resolve(root, declarationPath.replace(/^\.\//, ""));
  if (seen.has(absolute)) return { names, issues };
  seen.add(absolute);
  if (!absolute.startsWith(root + sep) || !existsSync(absolute) || !statSync(absolute).isFile()) {
    issues.push("Missing declaration file: " + declarationPath);
    return { names, issues };
  }
  const source = readFileSync(absolute, "utf8");
  const parsed = extractDeclarationExports(source);
  for (const name of parsed.names) names.add(name);
  for (const item of parsed.unsupported) {
    const star = /^star export: \*\s+from\s+["']([^"']+)["']/.exec(item);
    if (!star) {
      issues.push(declarationPath + ": " + item);
      continue;
    }
    const specifier = star[1];
    if (!specifier.startsWith(".")) {
      issues.push("External declaration re-export not expanded: " + declarationPath + " -> " + specifier);
      continue;
    }
    const base = resolve(dirname(absolute), specifier);
    const candidates = [
      base,
      base + ".d.ts",
      base + ".d.mts",
      base.replace(/\.js$/, ".d.ts"),
      resolve(base, "index.d.ts"),
      resolve(base, "index.d.mts")
    ];
    const found = candidates.find(candidate => existsSync(candidate) && statSync(candidate).isFile());
    if (!found) issues.push("Unresolved declaration re-export: " + declarationPath + " -> " + specifier);
    else declarationGraph(found.slice(root.length + 1), seen, names, issues);
  }
  return { names, issues };
}

const surfaces = [];
for (const [key, value] of Object.entries(pkg.exports || {})) {
  const branch = browserBranch(value);
  if (branch && branch.target && !branch.target.includes("*")) surfaces.push({ key, target: branch.target, types: branch.types || null });
}
const targets = [...new Set(surfaces.map(surface => surface.target))];
const mime = { ".mjs": "text/javascript", ".js": "text/javascript", ".cjs": "text/javascript", ".json": "application/json" };
const server = createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
  catch { res.writeHead(400); return res.end(); }
  if (pathname === "/") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    return res.end("<!doctype html><title>CrossJS browser API probe</title>");
  }
  const file = resolve(root, "." + pathname);
  if (!file.startsWith(root + sep) || !Object.hasOwn(mime, extname(file))) {
    res.writeHead(403);
    return res.end();
  }
  try {
    const body = readFileSync(file);
    res.writeHead(200, { "content-type": mime[extname(file)] + "; charset=utf-8", "access-control-allow-origin": "*" });
    res.end(body);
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
  const failedRequests = [];
  page.on("requestfailed", request => failedRequests.push({ url: request.url(), error: request.failure()?.errorText || "request failed" }));
  page.on("response", response => { if (response.status() >= 400) failedRequests.push({ url: response.url(), status: response.status() }); });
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
  const behavioralChecks = await page.evaluate(async origin => {
    const results = [];
    const check = (name, callback) => {
      try { results.push({ name, passed: !!callback() }); }
      catch (error) { results.push({ name, passed: false, error: String(error?.stack || error) }); }
    };
    try {
      const cross = await import(origin + "/index.browser.mjs");
      check("root version", () => typeof cross.version === "string" && cross.version.length > 0);
      check("Buffer round-trip", () => cross.Buffer.from("crossjs").toString("utf8") === "crossjs");
      check("EventEmitter dispatch", () => {
        const emitter = new cross.EventEmitter();
        let value = 0;
        emitter.on("probe", next => { value = next; });
        emitter.emit("probe", 42);
        return value === 42;
      });
      check("TextEncoder/TextDecoder round-trip", () => {
        const bytes = new cross.TextEncoder().encode("crossjs");
        return new cross.TextDecoder().decode(bytes) === "crossjs";
      });
      check("AbortController signal", () => {
        const controller = new cross.AbortController();
        controller.abort();
        return controller.signal.aborted;
      });
      check("Web EventTarget dispatch", () => {
        const target = cross.web.createEventTarget();
        let fired = false;
        target.addEventListener("probe", () => { fired = true; });
        target.dispatchEvent(cross.web.createEvent("probe"));
        return fired;
      });
      try {
        const values = [];
        for await (const value of cross.Readable.from([1, 2, 3])) values.push(value);
        results.push({ name: "Readable.from async iteration", passed: values.join(",") === "1,2,3" });
      } catch (error) {
        results.push({ name: "Readable.from async iteration", passed: false, error: String(error?.stack || error) });
      }
      check("native-first web installer surface", () => typeof cross.web.installAll === "function" && typeof cross.web.featureReport === "function");
    } catch (error) {
      results.push({ name: "browser root module setup", passed: false, error: String(error?.stack || error) });
    }
    return results;
  }, origin);
  const byTarget = new Map(imports.map(result => [result.target, result]));
  const comparedSurfaces = surfaces.map(surface => {
    const runtime = byTarget.get(surface.target);
    let declarationNames = null;
    let declarationIssues = [];
    if (surface.types) {
      try {
        const parsed = declarationGraph(surface.types);
        declarationNames = [...parsed.names].sort();
        declarationIssues = parsed.issues;
      } catch (error) {
        declarationIssues = ["Unable to read declaration " + surface.types + ": " + String(error)];
      }
    }
    const runtimeNames = runtime?.runtimeNames || [];
    let comparisonNames = runtimeNames;
    if (surface.types && runtimeNames.includes("default") && declarationNames && !declarationNames.includes("default")) {
      const runtimePath = resolve(root, surface.target.replace(/^\.\//, ""));
      const runtimeSource = readFileSync(runtimePath, "utf8");
      if (/export\s+default\s+module\.exports\b/.test(runtimeSource)) comparisonNames = runtimeNames.filter(name => name !== "default");
    }
    const comparable = !!declarationNames && declarationIssues.length === 0;
    return {
      ...surface,
      ...runtime,
      declarationNames,
      declarationIssues,
      comparisonNames,
      comparisonComplete: comparable,
      runtimeOnly: comparable ? comparisonNames.filter(name => !declarationNames.includes(name)) : [],
      declarationOnly: comparable ? declarationNames.filter(name => !comparisonNames.includes(name)) : []
    };
  });
  const report = {
    schemaVersion: 1,
    engine,
    browserVersion: browser.version(),
    generatedAt: new Date().toISOString(),
    packageVersion: pkg.version,
    failedRequests,
    behavioralChecks,
    surfaces: comparedSurfaces,
    summary: {
      exportConditions: surfaces.length,
      uniqueTargets: targets.length,
      loaded: imports.filter(result => result.status === "loaded").length,
      failed: imports.filter(result => result.status !== "loaded").length,
      declarationComparisons: comparedSurfaces.filter(surface => surface.comparisonComplete).length,
      declarationReviews: comparedSurfaces.filter(surface => surface.declarationIssues.length).length,
      declarationMismatches: comparedSurfaces.filter(surface => surface.comparisonComplete && (surface.runtimeOnly.length || surface.declarationOnly.length)).length,
      failedRequests: failedRequests.length,
      behavioralChecks: behavioralChecks.length,
      behavioralFailures: behavioralChecks.filter(check => !check.passed).length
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
      (surface.runtimeOnly?.length ? "; runtime-only: " + surface.runtimeOnly.join(", ") : "") +
      (surface.declarationOnly?.length ? "; declaration-only: " + surface.declarationOnly.join(", ") : "") +
      (surface.declarationIssues?.length ? "; declaration review: " + surface.declarationIssues.join("; ") : "") +
      (surface.error ? " (" + surface.error.split("\n")[0] + ")" : "")),
    "",
    "Importability and matching export-name inventories are structural evidence only; this check does not establish behavioral or TypeScript semantic parity.",
    ""
  ].join("\n");
  writeFileSync(resolve(output, "browser-api-imports-" + engine + ".md"), markdown);
  console.log(JSON.stringify(report.summary, null, 2));
  if (failedRequests.length) console.error("Failed browser requests: " + JSON.stringify(failedRequests));
  if (report.summary.behavioralFailures) console.error("Browser behavior failures: " + JSON.stringify(behavioralChecks.filter(check => !check.passed)));
  for (const surface of comparedSurfaces) {
    if (surface.status !== "loaded" || surface.runtimeOnly.length || surface.declarationOnly.length || surface.declarationIssues.length) {
      console.error(JSON.stringify({ key: surface.key, target: surface.target, status: surface.status, error: surface.error, runtimeOnly: surface.runtimeOnly, declarationOnly: surface.declarationOnly, declarationIssues: surface.declarationIssues }));
    }
  }
  if (report.summary.failed || report.summary.declarationMismatches || report.summary.behavioralFailures) process.exitCode = 1;
} finally {
  await browser?.close();
  await new Promise(done => server.close(done));
}
