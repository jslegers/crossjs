# CrossJS

Compatibility layer for JavaScript runtimes: selective ECMAScript and Node.js
polyfills, Web API compatibility shims, native-first Web adapters, and runtime primitives. Native platform APIs are preferred; Node may use an optional external Undici transport.

> **Status: release candidate (`1.0.0-rc.21`), experimental.** Most APIs are
> subsets, not drop-in replacements. Review the [support matrix](#api-and-support-matrix)
> and [limitations](docs/LIMITATIONS.md) before relying on an API.

## Install

```sh
npm install crossjs
```

Node 18 or newer. Node's native Fetch is preferred; install the optional `undici` peer (`^6`) only when a Node runtime lacks a required HTTP/WebSocket transport.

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

Runnable examples are indexed in [examples](docs/EXAMPLES.md), with focused
[ES](src/es/examples/), [Node](src/node/examples/), [Web](src/web/examples/README.md), and
[runtime](src/runtime/examples/README.md) walkthroughs.

The maintained source tree, generated files and package-entry mapping are described in the [source layout guide](docs/SOURCE-LAYOUT.md).

## core-js compatibility

The core-js bundle is kept in the ECMAScript domain only. The legacy
`crossjs/web/core-js` entry remains as a compatibility alias to the ES bundle;
it does not contain a separate Web API bundle.

Web APIs such as Fetch, Streams, URL, Blob, FormData and EventSource are
implemented or adapted by CrossJS's own `src/web` modules, preferring native
platform implementations whenever available. Install Web polyfills through
`crossjs/web/install` or the individual feature modules.

```js
require('crossjs/es/core-js').install(); // ECMAScript compatibility bundle
const { installAll } = await import('crossjs/web/install');
installAll(); // CrossJS Web API polyfills (native APIs are preserved)
```

## Node component implementations

Node compatibility features are implemented in their owning `src/node` modules. The `util` component composes formatting, inspection, type predicates, `parseArgs`, and MIME support; `diagnostics-channel` is implemented as a first-party Node component. Cross-domain byte helpers live under `src/util/`; Node-specific MIME, argument parsing and compatibility helpers stay with the Node util component.

Some algorithms are adapted from Deno and almostnode (MIT). Their notices are retained in `src/node/licenses/`; the implementation sources and build inputs now live with the Node component rather than in a separate vendor tree.

## Standalone utility library

CrossJS also ships a first-party utility library, separate from compatibility
installation. Utilities are available through the root API and focused
`crossjs/util/*` subpaths. Imports are side-effect-free and never patch globals.

| Area | Current scope |
|---|---|
| Collections | ArrayList, HashMap, HashSet, Stack, TreeMap, TreeSet, Arrays and LRUCache |
| Functional and object helpers | Composition, currying, memoization, immutable path access, mapping and matching |
| Arrays and numbers | Iterable transforms, grouping, ranges, statistics, interpolation and numeric conversion |
| Strings and dates | Case conversion, escaping, formatting, immutable date arithmetic and intervals |
| Async | Deferred promises, native-promise interoperability and aggregation, timeouts, retries, bounded concurrency and debounce/throttle |
| Bytes and errors | Shared Uint8Array conversion/concatenation and typed CrossJS errors |
| Random IDs | Cryptographically secure Nano ID-style identifiers; no insecure fallback |

The utility API reference is generated from public JSDoc in `src/util/` as part
of `npm run docs`. Public utility classes are included alongside functions and
modules; update source JSDoc rather than editing generated API Markdown.
See the [utility guide](src/util/README.md) for usage and implementation limits.

## Canvas

`crossjs/web/canvas` picks the first canvas available: the host's `OffscreenCanvas`
or canvas element, then the vendored node-canvas (Node only, once built), then a
JavaScript renderer. Pass `{ backend: 'cairo' }` or `{ backend: 'javascript' }` to choose.

```js
import { createCanvas, canvasToPNG } from 'crossjs/web/canvas';
const canvas = await createCanvas(200, 100);
canvas.getContext('2d').fillRect(10, 10, 50, 50);
const png = await canvasToPNG(canvas);
```

| | JavaScript renderer | Vendored node-canvas |
|---|---|---|
| Runs on | Any JavaScript host | Node.js |
| Setup | None | `npm run build:canvas` ([instructions](src/node/vendor/node-canvas/README.md)) |
| Paths, fills, strokes, dashes, transforms, clipping, pixel data, PNG | Yes | Yes |
| Text, images, gradients, patterns, shadows, other compositing modes, `Path2D` | Throws | Provided by node-canvas, except `Path2D` |

The JavaScript renderer is not pixel-identical to Cairo, and writes uncompressed PNGs.
`DOMMatrix` and `DOMPoint` are partial: strings may use only `matrix()` and
`matrix3d()`, and there is no `DOMMatrixReadOnly`.

## Tensor utilities

`crossjs/util/tensor` provides low-level shape, stride, broadcasting, axis, dtype and
layout helpers, generated from vendored [TensorFlow.js](https://github.com/tensorflow/tfjs)
sources (Apache-2.0). It has no tensors, ops, backends or models: it is a base for a
machine learning library to build on. It needs no Node.js or browser APIs.

```js
import { assertAndGetBroadcastShape, computeStrides } from 'crossjs/util/tensor';
assertAndGetBroadcastShape([3, 1], [1, 4]); // [3, 4]
computeStrides([2, 3, 4]); // [12, 4]
```

## Machine learning math utilities

`crossjs/util/ml` provides softmax, cosine similarity, FFT, windows and mel filter
banks, dynamic time warping, half-float decoding and a Python-compatible seeded
generator, generated from vendored [Transformers.js](https://github.com/huggingface/transformers.js)
sources (Apache-2.0). It has no models, pipelines or tokenizers and needs no Node.js
or browser APIs.

```js
import { softmax, FFT, Random } from 'crossjs/util/ml';
softmax([1, 2, 3]);
new Random(42).random(); // 0.6394267984578837, as in Python
```

## API and support matrix

The links below point to the API reference and runnable examples for each public
API family. The support column is deliberately conservative: **implemented**
means an implementation exists, not that it is fully specification-conformant.
The machine-readable feature registry is [`compatibility.json`](compatibility.json)
and its generated summary is [`FEATURES.md`](FEATURES.md).

| API family | Package entry points | API documentation | Examples | Current support and gaps |
|---|---|---|---|---|
| Core installer and capability APIs | `crossjs` | [Core API reference](docs/API.md) | [Selective install](src/es/examples/01-polyfills.mjs) | Implemented. Importing is side-effect-free; global installation is explicit and feature-selective. |
| ECMAScript polyfills | `crossjs/es/*` | [ECMAScript and core API reference](docs/API.md) | [Polyfill installation](src/es/examples/01-polyfills.mjs) | Selective built-ins include ES5/ES2015 Array, Object, String, Number/Math and Function.bind fallback groups, plus an ES2025 synchronous Iterator Helpers subset at `crossjs/es/iterator-helpers`. Symbols, Reflect, Proxy, complete Map/Set/WeakMap semantics, async iterators, Intl and Temporal remain unsupported; full Test262 conformance is not claimed. See [ECMAScript shim coverage](docs/ES-SHIMS.md). |
| Node.js compatibility APIs | `crossjs/node/*` | [Node API reference](docs/API.md) | [Node API examples](src/node/examples/02-node-apis.mjs), [VirtualFS example](src/runtime/examples/10-fs-adapter.mjs) | Partial subsets only. Full Node parity and many modules (including `child_process`, `net`, `tls`, `http2`, `dns`, `zlib` and the module loader) are unsupported. `node:assert`, `node:querystring` and `node:readline` are partial subsets. |
| Standalone utilities | `crossjs/util/*` | [Generated API reference](docs/API.md), [utility guide](src/util/README.md) | [Utility examples](src/util/examples/) | First-party, side-effect-free helpers for collections, arrays, objects, functions, numbers, strings, async workflows, dates, bytes, errors and secure IDs. Native Map/Set/Promise/Date/typed arrays are preferred; no global patching. |
| Web compatibility shims | `crossjs/web/polyfills/*` | [Core Web shim reference](docs/API.md) and [integrated Web reference](src/web/docs/API.md) | [Fetch and XHR](src/web/examples/02-fetch-and-xhr.mjs), [Streams and FormData](src/web/examples/04-streams-formdata.mjs) | Partial standards subsets. Fetch, URL, Streams, Blob/File, FormData, Abort and text encoding have documented edge-case gaps; no full browser engine is included. |
| Unified Web API and native-first adapters | `crossjs/web`, `crossjs/web/*` | [Web API reference](src/web/docs/API.md), [Web guide](src/web/docs/GUIDE.md), [compatibility notes](src/web/docs/COMPATIBILITY.md) | [Web examples](src/web/examples/README.md) | Adapter-first and host-dependent. Full DOM/CSSOM/layout, complete HTML parsing, Canvas/WebGL engines, WebRTC/WebTransport, Service Workers, full IndexedDB/Cache semantics and complete WebGPU/WASI implementations are unsupported or partial. |
| Browser entry point | `crossjs/browser` | [Web API reference](src/web/docs/API.md), [Web architecture](src/web/docs/ARCHITECTURE.md) | [Web examples](src/web/examples/README.md) | Uses native browser capabilities where available and selected fallbacks; it does not emulate missing browser engines or certify legacy browsers. |
| Runtime and VirtualFS | `crossjs/runtime`, `crossjs/runtime/persistent-fs` | [Runtime API reference](docs/API.md), [runtime guide](src/runtime/docs/README.md), [VirtualFS contract](src/runtime/docs/VIRTUAL-FS.md) | [Runtime examples](src/runtime/examples/README.md), [VirtualFS basics](src/runtime/examples/02-virtual-fs.mjs), [links/descriptors/watchers](src/runtime/examples/08-virtual-fs-links-and-metadata.mjs) | Experimental and partial. VirtualFS is in-memory and POSIX-oriented; permissions are simulated metadata, mounts have limited forwarding, and complete Node filesystem semantics, durable transactions and all descriptor/stream behavior are unsupported. |
| Package installation, CLI and sandbox | `crossjs/runtime` | [Package/runtime API reference](docs/API.md), [runtime guide](src/runtime/docs/README.md), [security boundaries](src/runtime/docs/SECURITY.md) | [Package install](src/runtime/examples/04-package-install.mjs), [trusted CLI runner](src/runtime/examples/05-cli-runner.mjs), [runtime examples index](src/runtime/examples/README.md) | Not npm or a general Node execution environment. Dependency solving and semver are bounded subsets; lifecycle scripts and CLI execution require an application-supplied trusted runner; downloaded code is not evaluated by CrossJS. Sandbox deployment and isolation remain integrator responsibilities. |
| Runtime crypto, compression and workers | `crossjs/runtime` | [Runtime API reference](docs/API.md), [runtime guide](src/runtime/docs/README.md) | [Crypto/compression](src/runtime/examples/06-crypto-and-compression.mjs) | Thin adapters over host Web Crypto, Compression Streams and Worker-like endpoints. No bundled cryptographic primitives or universal compression fallback; worker protocol is application-defined. |

## Missing and incomplete features

CrossJS intentionally implements a set of focused compatibility subsets; it is
not a complete ECMAScript polyfill suite, Node.js runtime, or browser engine.
The following boundaries are important when selecting APIs:

- **ECMAScript:** broad ES2015–ES2026 polyfill coverage is missing. Symbols,
  complete iterator/generator semantics, full Map/Set/WeakMap/WeakSet behavior,
  complete typed-array/DataView coverage, Intl, Temporal and decorators are not
  provided. Implemented helpers do not imply blanket Test262 conformance.
- **Node.js:** modules such as `child_process`, `worker_threads`, `cluster`,
  `net`, `tls`, `http`/`https`, `http2`, `dns`, `dgram`,
  `repl`, `vm`, `module`, `inspector`, `async_hooks`, `perf_hooks`, `tty`,
  `zlib` and native addons
  are not implemented as full Node APIs. Existing `Buffer`, `events`, `path`,
  `timers`, `process`, `util`, `os`, `stream`, `string_decoder`, `assert`,
  `querystring`, `readline` and `fs` adapters are
  subsets with documented edge-case and platform gaps.
- **Web platform:** complete DOM/CSSOM/layout/paint, full HTML5 parsing,
  Canvas/WebGL engines, Web Audio/media codecs, WebRTC/WebTransport,
  Push/Service Worker runtime, full IndexedDB and Cache Storage semantics,
  complete Fetch/CORS and Streams algorithms, full URLPattern, pure-JS
  SubtleCrypto and complete File System Access are not provided. Several
  adapters depend on native host implementations.
- **VirtualFS and runtime:** VirtualFS is an in-memory abstraction, not an OS
  filesystem. Complete POSIX/Windows path semantics, native watchers, full
  descriptor and stream behavior, transactions, durable storage guarantees,
  complete link semantics and kernel-enforced permissions are unsupported.
- **Package installation and execution:** the installer is not npm/Arborist.
  Complete dependency solving, peer placement, workspaces, overrides,
  lockfile parity, registry signatures/provenance and all archive formats are
  incomplete. Downloaded code is not executed by CrossJS; CLI and lifecycle
  execution require an application-supplied trusted runner. Sandbox isolation,
  resource quotas and deployment-specific CSP configuration remain the
  integrator's responsibility.
- **Conformance:** support is verified only for runtime/browser combinations
  explicitly listed in the [reports](reports/). No blanket WPT, Test262 or
  cross-browser conformance claim is made.

Web fallbacks measured against WPT (CrossJS 1.0.0-rc.21, Chromium, `.any.js`
files only, custom runner; see [the summary](reports/wpt-summary.md)). Prefer
native implementations where they exist.

| Area | CrossJS subtests passed | Native subtests passed |
|---|---|---|
| AbortController | 34 / 35 | 35 / 35 |
| Blob/File/FormData | 361 / 585 | 563 / 613 |
| URL | 235 / 645 | 602 / 645 |
| Streams | 375 / 818 | 2478 / 2615 |
| Text encoding | 4179 / 12187 | 12156 / 12428 |

See [the test-report guide](docs/REPORTS.md) for help interpreting CI results, [docs/LIMITATIONS.md](docs/LIMITATIONS.md) for the detailed inventory and
[compatibility.json](compatibility.json) for machine-readable feature status.
A feature marked `implemented` means code exists; it does not guarantee
complete specification parity.

## Development

```sh
npm ci                  # coverage tooling needs Node 20.19+
npm test                # includes the examples
npm run lint
npm run test:coverage   # CrossJS-owned source; optional peers are not bundled
npm run bench
npm run build && npm run test:bundle
```

- After editing `src/**/*.cjs`, run `npm run generate`. Files marked `GENERATED` must
  not be edited. `node/stream`, `web/fetch` and the other unmarked modules are maintained by hand.
- `npm run docs` regenerates `docs/API.md` and `FEATURES.md` from JSDoc; `npm run docs:web` regenerates the integrated Web API reference. Edit source JSDoc, not generated Markdown.
- `npm run report:quality` creates `reports/quality-summary.md`, combining API accuracy, API-to-test traceability, per-Node test status and coverage. JSON reports remain available for tooling.
- `npm run setup:hooks` enables the pre-commit checks and stages regenerated documentation.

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

