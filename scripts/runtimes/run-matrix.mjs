#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const smoke = join(root, "test/runtimes/smoke.mjs");
const outDir = join(root, "reports");
mkdirSync(outDir, { recursive: true });

function which(cmd) {
  const r = spawnSync(process.platform === "win32" ? "where" : "which", [cmd], { encoding: "utf8" });
  return r.status === 0;
}

function run(label, cmd, args) {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", env: process.env });
  return {
    label,
    ok: r.status === 0,
    status: r.status,
    stdout: (r.stdout || "").slice(0, 1500),
    stderr: (r.stderr || "").slice(0, 1500)
  };
}

const results = [];
results.push(run("node", process.execPath, [smoke]));
if (which("deno")) results.push(run("deno", "deno", ["run", "-A", smoke]));
else results.push({ label: "deno", ok: false, skipped: true, reason: "not on PATH" });
if (which("bun")) results.push(run("bun", "bun", [smoke]));
else results.push({ label: "bun", ok: false, skipped: true, reason: "not on PATH" });
results.push(
  run("edge-runtime-approx", process.execPath, [
    "--input-type=module",
    "-e",
    `process.env.CROSSJS_EDGE=1; await import(${JSON.stringify(smoke)});`
  ])
);

const summary = {
  generatedAt: new Date().toISOString(),
  results: results.map((r) => ({
    label: r.label,
    ok: !!r.ok,
    skipped: !!r.skipped,
    reason: r.reason,
    status: r.status
  }))
};
writeFileSync(join(outDir, "runtime-matrix.json"), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
process.exit(results.some((r) => !r.skipped && !r.ok) ? 1 : 0);
