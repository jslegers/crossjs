import { build } from "esbuild";
import { copyFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const packageRoot = fileURLToPath(
  new URL("../vendor/node_modules/urlpattern-polyfill/", import.meta.url)
);
const source = path.join(packageRoot, "src", "url-pattern.ts");
const dist = path.join(packageRoot, "dist");

await mkdir(dist, { recursive: true });

await build({
  entryPoints: [source],
  outfile: path.join(dist, "urlpattern.js"),
  bundle: true,
  format: "esm",
  minify: true,
  keepNames: true,
  target: "es2022"
});

await build({
  entryPoints: [source],
  outfile: path.join(dist, "urlpattern.cjs"),
  bundle: true,
  format: "cjs",
  minify: true,
  keepNames: true,
  target: "es2022"
});

await copyFile(path.join(packageRoot, "src", "index.d.ts"), path.join(dist, "index.d.ts"));
await copyFile(path.join(packageRoot, "src", "types.d.ts"), path.join(dist, "types.d.ts"));

console.log("Built vendored urlpattern-polyfill ESM, CJS, and type entry points.");
