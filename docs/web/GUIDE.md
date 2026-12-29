# Cross usage guide

## Quick start

```js
import {
  ensurePlatform,
  installAll,
  featureReport,
  resolveHttpFetch,
  parseHTML
} from "crossjs/web";

// 1) Fill pure-JS gaps (safe on browsers — skips natives)
installAll();

// 2) Wire HTTP / streams / probes
await ensurePlatform();

// 3) Inspect
console.log(featureReport());
```

## Fetch (Node or browser)

```js
import { resolveHttpFetch } from "crossjs/web";

const { fetch, source } = await resolveHttpFetch();
// source: "native" | "vendored-undici"
const res = await fetch("https://example.com");
console.log(source, res.status);
```

## Minimal DOM on Node

```js
import { parseHTML } from "crossjs/web";

const doc = parseHTML(`<div id="a" class="x">hi</div>`);
doc.querySelector("#a").textContent; // "hi"
```

Full layout/CSS still requires a real browser or Playwright.

## Streams when missing

```js
import { installMinimalStreams } from "crossjs/web";

installMinimalStreams(globalThis, { force: false });
// only installs if ReadableStream etc. absent
```

## WebGPU / Dawn

```js
import { resolveWebGpu, installDawnGpu } from "crossjs/web";

// optional: npm install webgpu
await installDawnGpu();
const { adapter, error } = await resolveWebGpu();
```

## Wasmtime CLI

```js
import { resolveWasmEngine } from "crossjs/web";

const eng = await resolveWasmEngine();
if (eng.runWithWasmtime) {
  await eng.runWithWasmtime("./app.wasm");
}
```

## Samples

Runnable scripts live under [`examples/web/`](../../examples/web/).
