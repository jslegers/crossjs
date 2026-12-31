# Browser integration tests

Real Chromium, Firefox and WebKit automation is intentionally external so CI
can supply browser binaries independently of this package.

## Recommended runner: Playwright

```sh
npm i -D playwright
npx playwright install chromium firefox webkit
```

Example smoke scripts live alongside this README:

- `smoke.mjs chromium`
- `smoke.mjs firefox`
- `smoke.mjs webkit`

Run them after installing Playwright:

```sh
node browser-tests/web/smoke.mjs chromium
node browser-tests/web/smoke.mjs firefox
node browser-tests/web/smoke.mjs webkit
```

Each script loads the CrossJS integrated Web API surface in a real page context and
asserts that Fetch, Streams, WebCrypto, URL and Wasm probes succeed.

## Legacy browsers

Legacy-browser builds require an external bundler/transpiler (esbuild, Babel,
SWC, etc.) and are not certified by this package. Use the feature probes
(`streamsSupport`, `wasmSupport`, `webCryptoSupport`, …) to gate behaviour.
