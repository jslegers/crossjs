/**
 * Generate docs/API.md from JSDoc-style comments in modules/web/src/*.js
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, basename } from "node:path";

const srcDir = new URL("../../modules/web/src/", import.meta.url);
const outDir = new URL("../../docs/web/", import.meta.url);
mkdirSync(outDir, { recursive: true });

const files = readdirSync(srcDir)
  .filter((f) => f.endsWith(".js") && f !== "browser-apis.js")
  .sort();

const sections = [];
const exportsIndex = [];

for (const file of files) {
  if (file.startsWith(".") || file === "vendor") continue;
  const path = join(srcDir.pathname, file);
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    continue;
  }
  const moduleTag = text.match(/@module\s+(\S+)/);
  const moduleName = moduleTag ? moduleTag[1] : basename(file, ".js");
  const topComment = text.match(/^\/\*\*([\s\S]*?)\*\//);
  const summary = topComment
    ? topComment[1]
        .split("\n")
        .map((l) => l.replace(/^\s*\*\s?/, "").trim())
        .filter((l) => l && !l.startsWith("@"))
        .join(" ")
    : "";

  const exportFns = [...text.matchAll(/export\s+(?:async\s+)?function\s+(\w+)/g)].map((m) => m[1]);
  const exportClasses = [...text.matchAll(/export\s+class\s+(\w+)/g)].map((m) => m[1]);
  const exportConsts = [...text.matchAll(/export\s+(?:const|let)\s+(\w+)/g)].map((m) => m[1]);

  // Collect JSDoc blocks preceding exports
  const apiBlocks = [];
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim().startsWith("/**")) {
      let j = i;
      let block = "";
      while (j < lines.length) {
        block += lines[j] + "\n";
        if (lines[j].includes("*/")) break;
        j++;
      }
      const after = lines.slice(j + 1, j + 6).join("\n");
      const nameMatch = after.match(/export\s+(?:async\s+)?function\s+(\w+)|export\s+class\s+(\w+)|export\s+\{[^}]*\b(\w+)/);
      const name = nameMatch ? nameMatch[1] || nameMatch[2] || nameMatch[3] : null;
      const desc = block
        .replace(/^\/\*\*/, "")
        .replace(/\*\/$/, "")
        .split("\n")
        .map((l) => l.replace(/^\s*\*\s?/, ""))
        .join("\n")
        .trim();
      if (name || desc.includes("@param") || desc.includes("@returns")) {
        apiBlocks.push({ name: name || "(see file)", desc });
      }
      i = j;
    }
  }

  for (const n of [...exportFns, ...exportClasses, ...exportConsts]) {
    exportsIndex.push({ module: moduleName, file, name: n });
  }

  sections.push({
    file,
    moduleName,
    summary,
    exportFns,
    exportClasses,
    apiBlocks
  });
}

let md = `# Cross Web — API reference\n\n`;
md += `_Auto-generated from JSDoc and exports in \`modules/web/src/\`._\n\n`;
md += `## Export index\n\n| Symbol | Module | File |\n|--------|--------|------|\n`;
for (const e of exportsIndex.sort((a, b) => a.name.localeCompare(b.name))) {
  md += `| \`${e.name}\` | ${e.module} | \`${e.file}\` |\n`;
}

md += `\n## Modules\n\n`;
for (const s of sections) {
  md += `### \`${s.file}\` (${s.moduleName})\n\n`;
  if (s.summary) md += `${s.summary}\n\n`;
  if (s.exportFns.length) md += `**Functions:** ${s.exportFns.map((x) => `\`${x}\``).join(", ")}\n\n`;
  if (s.exportClasses.length) md += `**Classes:** ${s.exportClasses.map((x) => `\`${x}\``).join(", ")}\n\n`;
  for (const b of s.apiBlocks.slice(0, 12)) {
    md += `#### ${b.name}\n\n\`\`\`\n${b.desc.slice(0, 800)}\n\`\`\`\n\n`;
  }
}

md += `\n## See also\n\n- [README](../README.md) — supported vs missing features\n- [STRATEGY](./STRATEGY.md)\n`;

writeFileSync(new URL("./API.md", outDir), md);
console.log("Wrote docs/API.md", "exports:", exportsIndex.length, "modules:", sections.length);
