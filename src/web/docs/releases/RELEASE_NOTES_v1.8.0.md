# CrossJS WebPolyfills 1.8.0

## Strategy (locked in)

See `docs/STRATEGY.md`.

- **Browsers:** zero dependencies; full engine features; **caveats** only for missing Wasm / WebGPU.
- **Node:** zero required deps for network (vendored undici), Wasm (host), streams, etc.
- **Node DOM/HTML/CSS:** minimal `dom-min` only; **full** DOM/CSS via **external Playwright**.
- **WebGPU:** native `navigator.gpu` when present; no pure-JS GPU; Node → optional bindings or external Playwright + Chromium.

## WebGPU API

```js
import { webGpuSupport, resolveWebGpu, requestWebGpuDevice } from "crossjs-webpolyfills";

webGpuSupport(); // { navigatorGpu, pureJsPolyfill: false, note }
const { adapter, source, error } = await resolveWebGpu();
if (adapter) await requestWebGpuDevice(adapter);
```
