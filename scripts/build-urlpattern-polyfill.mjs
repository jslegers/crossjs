import { build } from "esbuild";
import { copyFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const sourceRoot = fileURLToPath(
  new URL("../src/web/polyfills/urlpattern/", import.meta.url)
);
const source = path.join(sourceRoot, "url-pattern.ts");
const dist = path.join(sourceRoot, "dist");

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

await copyFile(path.join(sourceRoot, "index.d.ts"), path.join(dist, "index.d.ts"));
await copyFile(path.join(sourceRoot, "types.d.ts"), path.join(dist, "types.d.ts"));

console.log("Built CrossJS Web URLPattern ESM, CJS, and type entry points.");
