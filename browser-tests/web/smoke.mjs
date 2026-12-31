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
const root = fileURLToPath(new URL("../../src", import.meta.url));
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
    const apis = await import("/web/browser-apis.js");
    const lazyUtils = await import("/util/lazy.mjs");
    const lazyArray = await lazyUtils.loadUtilModule("array");
    const lazyFeatureApi = await import("/util/runtime/feature-loader.mjs");
    const lazyFeatureRuntime = lazyFeatureApi.createFeatureRuntime({ global: globalThis });
    const lazyUrl = await lazyFeatureRuntime.loadFeature("web.url");
    const nativeUrl = globalThis.URL;
    await lazyFeatureRuntime.installFeature("web.url");
    const check = "t.assertAndGetBroadcastShape([3, 1], [1, 4]).join() + '|' + t.computeStrides([2, 3, 4]).join()";
    const tensor = await import("/util/tensor.mjs");
    const mlCheck = "[m.dot([1, 2], [3, 4]), new m.Random(42).random()].join()";
    const ml = await import("/util/ml.mjs");
    const mlWorker = new Worker(URL.createObjectURL(new Blob(
      [`import('${location.origin}/util/ml.mjs').then(m => postMessage(${mlCheck}))`], { type: "text/javascript" })));
    const mlInWorker = await new Promise((resolve, reject) => { mlWorker.onmessage = e => resolve(e.data); mlWorker.onerror = () => reject(new Error("worker failed")); });
    mlWorker.terminate();
    const worker = new Worker(URL.createObjectURL(new Blob(
      [`import('${location.origin}/util/tensor.mjs').then(t => postMessage(${check}))`], { type: "text/javascript" })));
    const inWorker = await new Promise((resolve, reject) => { worker.onmessage = e => resolve(e.data); worker.onerror = () => reject(new Error("worker failed")); });
    worker.terminate();
    return {
      tensor: new Function("t", `return ${check}`)(tensor),
      tensorInWorker: inWorker,
      ml: new Function("m", `return ${mlCheck}`)(ml),
      mlInWorker,
      streams: apis.streamsSupport(),
      wasm: apis.wasmSupport(),
      crypto: apis.webCryptoSupport(),
      url: apis.urlSupport(),
      fetch: apis.resolveFetch().isSupported,
      lazyUtility: [...lazyArray.range(1, 3)].join(','),
      lazyFeature: typeof lazyUrl.URL === 'function',
      nativeUrlPreserved: globalThis.URL === nativeUrl
    };
  });
  console.log(JSON.stringify({ browser: engine, report }, null, 2));
  if (report.ml !== "11,0.6394267984578837" || report.mlInWorker !== report.ml || report.tensor !== "3,4|12,4" || report.tensorInWorker !== "3,4|12,4" || !report.streams.readable || !report.wasm.present || !report.fetch || report.lazyUtility !== '1,2,3' || !report.lazyFeature || !report.nativeUrlPreserved) throw new Error("Smoke assertions failed");
  console.log(engine + " smoke OK");
} finally {
  await browser?.close();
  server.close();
}
