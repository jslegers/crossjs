/**
 * Merge CI bench artifacts into a markdown comparison table.
 * Usage: node benchmarks/summarize-ci.mjs <artifact-root>
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.argv[2] || "artifacts-bench";
const outDir = new URL("./out/", import.meta.url);
mkdirSync(outDir, { recursive: true });

function walk(dir, acc = []) {
  try {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p, acc);
      else if (name.endsWith(".json")) acc.push(p);
    }
  } catch {
    /* missing */
  }
  return acc;
}

const files = walk(root);
const rows = [];
for (const f of files) {
  try {
    const j = JSON.parse(readFileSync(f, "utf8"));
    if (Array.isArray(j.benches)) rows.push({ file: f, ...j });
  } catch {
    /* skip */
  }
}

let md = `# Cross CI performance comparison\n\nGenerated: ${new Date().toISOString()}\n\n`;
md += `Artifacts parsed: **${rows.length}**\n\n`;

md += `## Profiles\n\n`;
md += `| Profile | Runtime | Node/Browser | Fetch source | WebGPU | Wasm engine |\n`;
md += `|---------|---------|--------------|--------------|--------|-------------|\n`;
for (const r of rows) {
  const cap = r.capability || {};
  const gpu = cap.webGpu?.navigatorGpu || cap.dawn?.module ? "yes/optional" : "no";
  const eng = cap.wasmEngine?.engine || r.project || "—";
  md += `| ${r.profile || r.project || "?"} | ${r.runtime || "?"} | ${r.node || r.project || "?"} | ${cap.fetchSource || "—"} | ${gpu} | ${eng} |\n`;
}

md += `\n## Bench timings (per-op µs where available)\n\n`;
md += `| Profile | Bench | perOpUs | totalMs |\n`;
md += `|---------|-------|---------|----------|\n`;
for (const r of rows) {
  for (const b of r.benches || []) {
    md += `| ${r.profile || r.project} | ${b.name} | ${b.perOpUs ?? "—"} | ${b.totalMs ?? "—"} |\n`;
  }
}

md += "\n## Native vs polyfill feature comparison\n\n";
md += "| Runtime | Feature | Native µs/op | Polyfill µs/op | Polyfill overhead | Faster |\n";
md += "|---|---|---:|---:|---:|---|\n";
const paired = new Map();
for (const r of rows) for (const b of r.benches || []) {
  const m = /^(native|polyfill)\.(.+)$/.exec(b.name || "");
  if (!m || !Number.isFinite(b.perOpUs)) continue;
  const key = String(r.node || r.project || "unknown") + ":" + m[2];
  if (!paired.has(key)) paired.set(key, { runtime: r.node || r.project || "unknown", feature: m[2] });
  paired.get(key)[m[1]] = b.perOpUs;
}
for (const p of paired.values()) {
  const ratio = p.native > 0 && Number.isFinite(p.polyfill) ? p.polyfill / p.native : null;
  md += "| " + p.runtime + " | " + p.feature + " | " + (p.native ?? "—") + " | " + (p.polyfill ?? "—") + " | " + (ratio === null ? "—" : (ratio * 100).toFixed(1) + "%") + " | " + (ratio === null ? "n/a" : ratio < 1 ? "polyfill" : ratio > 1 ? "native" : "equal") + " |\n";
}
md += "\nOverhead = polyfill/native × 100%; lower latency is faster. These are microbenchmarks, not end-to-end application timings. Browser profiles currently provide native engine baselines; paired rows are emitted only where both implementations are benchmarked.\n";

md += `\n## Interpretation\n\n`;
md += `- **baseline** Node runs: host WebAssembly + vendored undici; no Dawn/WebGPU package, no Wasmtime CLI required.\n`;
md += `- **with-natives** Node runs: optional \`webgpu\` (Dawn) and/or Wasmtime CLI when install succeeds on the runner.\n`;
md += `- **browser-*** runs: native \`fetch\` / \`WebAssembly\` / \`navigator.gpu\` (when available) measured in Chromium/Firefox/WebKit/Edge via Playwright.\n`;
md += `- Compare the same bench names across profiles; browser native is the reference for web runtime speed.\n`;

const out = new URL("./out/summary.md", import.meta.url);
writeFileSync(out, md);
mkdirSync("reports", { recursive: true });
writeFileSync("reports/performance-report.md", md);
writeFileSync("reports/performance-report.json", JSON.stringify({ generatedAt: new Date().toISOString(), artifacts: rows.map(r => ({ file: r.file, runtime: r.runtime, node: r.node, browser: r.project, profile: r.profile, benches: r.benches || [], capability: r.capability || {} })), comparisons: [...paired.values()] }, null, 2) + "\n");
console.log(md);
console.log("wrote", out.pathname);
