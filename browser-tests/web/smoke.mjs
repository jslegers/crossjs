/**
 * Browser smoke for one engine: node browser-tests/web/smoke.mjs chromium|firefox|webkit
 * Modules are served over HTTP because browsers refuse to import them from file: URLs.
 */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import * as playwright from "playwright";

const engine = process.argv[2] || "chromium";
const root = fileURLToPath(new URL("../../modules", import.meta.url));
const server = createServer(async (req, res) => {
  const file = resolve(root, "." + req.url.split("?")[0]);
  if (req.url === "/") { res.writeHead(200, { "content-type": "text/html" }); return res.end("<!doctype html>"); }
  try {
    if (!file.startsWith(root + sep)) throw new Error("outside root");
    const body = await readFile(file);
    res.writeHead(200, { "content-type": "text/javascript" });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
let browser;
try {
  browser = await (engine === 'edge' ? playwright.chromium.launch({ channel: 'msedge' }) : playwright[engine].launch());
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const report = await page.evaluate(async () => {
    const apis = await import("/web/src/browser-apis.js");
    return {
      streams: apis.streamsSupport(),
      wasm: apis.wasmSupport(),
      crypto: apis.webCryptoSupport(),
      url: apis.urlSupport(),
      fetch: apis.resolveFetch().isSupported
    };
  });
  console.log(JSON.stringify({ browser: engine, report }, null, 2));
  if (!report.streams.readable || !report.wasm.present || !report.fetch) throw new Error("Smoke assertions failed");
  console.log(engine + " smoke OK");
} finally {
  await browser?.close();
  server.close();
}
