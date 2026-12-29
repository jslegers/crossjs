# CrossJS

Compatibility layer for JavaScript runtimes: selective ECMAScript and Node.js
polyfills, Web API compatibility shims, native-first Web adapters, and optional
runtime primitives. No runtime dependencies to install (Undici is vendored).

> **Status: release candidate (`1.0.0-rc.21`), experimental.** Most APIs are
> subsets, not drop-in replacements. Review the [support matrix](#api-and-support-matrix)
> and [limitations](docs/LIMITATIONS.md) before relying on an API.

## Install

```sh
npm install crossjs
```

Node 18 or newer. The vendored Undici needs Node 22.19 or newer.

## Quick start

Importing never patches globals. Call `install()` to opt in.

```js
const crossjs = require('crossjs');

crossjs.install({ features: ['es.array.at', 'node.events'] });
console.log(crossjs.capabilities());
```

Or import a single module without touching globals:

```js
import path from 'crossjs/node/path';
import Buffer from 'crossjs/node/buffer';

path.join('/srv', 'app', '../data.json'); // '/srv/data.json'
Buffer.from('hi').toString('hex');        // '6869'
```

ES module users can choose what `install` applies:

```js
import { install, ensurePlatform } from 'crossjs';

install();                          // pure polyfills (default)
install({ mode: 'native-first' });  // Web adapters only
install({ mode: 'both' });
await ensurePlatform();
```

Runnable examples are indexed in [examples](examples/README.md), with focused
[core](examples/core/), [Web](examples/web/README.md), and
[runtime](examples/runtime/README.md) walkthroughs.

## API and support matrix

The links below point to the API reference and runnable examples for each public
API family. The support column is deliberately conservative: **implemented**
means an implementation exists, not that it is fully specification-conformant.
The machine-readable feature registry is [`compatibility.json`](compatibility.json)
and its generated summary is [`FEATURES.md`](FEATURES.md).

| API family | Package entry points | API documentation | Examples | Current support and gaps |
|---|---|---|---|---|
| Core installer and capability APIs | `crossjs` | [Core API reference](docs/API.md) | [Selective install](examples/core/01-polyfills.mjs) | Implemented. Importing is side-effect-free; global installation is explicit and feature-selective. |
| ECMAScript polyfills | `crossjs/es/*` | [ECMAScript and core API reference](docs/API.md) | [Polyfill installation](examples/core/01-polyfills.mjs) | Selective built-ins only. Broad ES2015–ES2026 coverage, Symbols, Reflect, Proxy, complete collections, Intl and Temporal are unsupported; full Test262 conformance is not claimed. |
| Node.js compatibility APIs | `crossjs/node/*` | [Node API reference](docs/API.md) | [Node API examples](examples/core/02-node-apis.mjs), [VirtualFS example](examples/core/03-virtual-fs.mjs) | Partial subsets only. Full Node parity and many modules (including `child_process`, `net`, `tls`, `http2`, `dns`, `zlib` and the module loader) are unsupported. `node:assert` and `node:querystring` are listed as planned in the feature registry. |
| Web compatibility shims | `crossjs/web/polyfills/*` | [Core Web shim reference](docs/API.md) and [integrated Web reference](docs/web/API.md) | [Fetch and XHR](examples/web/02-fetch-and-xhr.mjs), [Streams and FormData](examples/web/04-streams-formdata.mjs) | Partial standards subsets. Fetch, URL, Streams, Blob/File, FormData, Abort and text encoding have documented edge-case gaps; no full browser engine is included. |
| Unified Web API and native-first adapters | `crossjs/web`, `crossjs/web/*` | [Web API reference](docs/web/API.md), [Web guide](docs/web/GUIDE.md), [compatibility notes](docs/web/COMPATIBILITY.md) | [Web examples](examples/web/README.md) | Adapter-first and host-dependent. Full DOM/CSSOM/layout, complete HTML parsing, Canvas/WebGL engines, WebRTC/WebTransport, Service Workers, full IndexedDB/Cache semantics and complete WebGPU/WASI implementations are unsupported or partial. |
| Browser entry point | `crossjs/browser` | [Web API reference](docs/web/API.md), [Web architecture](docs/web/ARCHITECTURE.md) | [Web examples](examples/web/README.md) | Uses native browser capabilities where available and selected fallbacks; it does not emulate missing browser engines or certify legacy browsers. |
| Runtime and VirtualFS | `crossjs/runtime`, `crossjs/runtime/persistent-fs` | [Runtime API reference](docs/API.md), [runtime guide](docs/runtime/README.md), [VirtualFS contract](docs/runtime/VIRTUAL-FS.md) | [Runtime examples](examples/runtime/README.md), [VirtualFS basics](examples/runtime/02-virtual-fs.mjs), [links/descriptors/watchers](examples/runtime/08-virtual-fs-links-and-metadata.mjs) | Experimental and partial. VirtualFS is in-memory and POSIX-oriented; permissions are simulated metadata, mounts have limited forwarding, and complete Node filesystem semantics, durable transactions and all descriptor/stream behavior are unsupported. |
| Package installation, CLI and sandbox | `crossjs/runtime` | [Package/runtime API reference](docs/API.md), [runtime guide](docs/runtime/README.md), [security boundaries](docs/runtime/SECURITY.md) | [Package install](examples/runtime/04-package-install.mjs), [trusted CLI runner](examples/runtime/05-cli-runner.mjs), [runtime examples index](examples/runtime/README.md) | Not npm or a general Node execution environment. Dependency solving and semver are bounded subsets; lifecycle scripts and CLI execution require an application-supplied trusted runner; downloaded code is not evaluated by CrossJS. Sandbox deployment and isolation remain integrator responsibilities. |
| Runtime crypto, compression and workers | `crossjs/runtime` | [Runtime API reference](docs/API.md), [runtime guide](docs/runtime/README.md) | [Crypto/compression](examples/runtime/06-crypto-and-compression.mjs) | Thin adapters over host Web Crypto, Compression Streams and Worker-like endpoints. No bundled cryptographic primitives or universal compression fallback; worker protocol is application-defined. |

For a complete inventory of unsupported and partially implemented behavior, see
[Limitations](docs/LIMITATIONS.md). Runtime/version verification is reported
separately in [reports](reports/) and should not be inferred from the presence
of an API or example.

## Development

```sh
npm ci                  # coverage tooling needs Node 20.19+
npm test                # includes the examples
npm run lint
npm run test:coverage   # first-party code; vendored Undici excluded
npm run bench
npm run build && npm run test:bundle
```

- After editing `src/polyfills/**/*.cjs`, run `npm run generate`. Files marked `GENERATED` must
  not be edited. `node/stream`, `web/fetch` and the other unmarked modules are maintained by hand.
- `npm run docs` regenerates `docs/API.md` and `FEATURES.md` from JSDoc. Don't edit them directly.
  `npm run setup:hooks` does this on every commit.

### Conformance

```sh
npm run suites:fetch                 # pinned Test262 and WPT checkouts
npm run test:test262
npx playwright install chromium firefox webkit
npm run test:wpt -- chromium         # also firefox, webkit
npm run verify:release
```

The runners are small purpose-built tools, not test262-harness or wptrunner.
Only suites that actually ran count as evidence; see `reports/`.

## License

MIT. Inspired by the modular approach of [core-js](https://github.com/zloirock/core-js/); not affiliated with it.
