# CrossJS

Compatibility layer for JavaScript runtimes: modular ES, Node and Web polyfills,
plus native-first Web adapters. No runtime dependencies to install
(Undici is vendored).

> **Status: release candidate (`1.0.0-rc.21`), experimental.** Most APIs are
> subsets, not drop-in replacements. Check [limitations](docs/LIMITATIONS.md) before relying on one.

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

Runnable versions are in [examples](examples/README.md). There are also [runtime examples](examples/runtime/README.md)
(`npm run examples:runtime`; the package-install one needs a network and is run separately).

## What's included

| Domain | Entry points (`crossjs/...`) |
|---|---|
| ECMAScript | `es/array-at`, `es/array-with`, `es/array-to-{reversed,sorted,spliced}`, `es/object-has-own`, `es/object-group-by`, `es/map-group-by`, `es/string-replace-all`, `es/promise-try`, `es/promise-with-resolvers` |
| Node | `node/{assert,buffer,events,fs,os,path,process,querystring,stream,string-decoder,timers,util}` |
| Web | `web/{abort-controller,blob,fetch,form-data,streams,text-encoding,url}` |
| Runtime | `runtime`, `runtime/persistent-fs`: VirtualFS, package installer, sandbox, worker, crypto, compression |
| Web | `web` and focused subpaths |

The unified API is available from `crossjs/web`; the earlier lightweight compatibility shims remain available under `crossjs/web/polyfills/*`.

`install()` feature IDs and their status are listed in [`compatibility.json`](compatibility.json).
`implemented` means code exists, not that it conforms to the specification.

## Missing and incomplete features

- **ECMAScript:** no broad ES2015+ coverage (Symbols, Reflect, Proxy, collections, Intl, Temporal).
- **Node:** every module is a subset. No `child_process`, `net`, `tls`, `http`, `dns`, `zlib` or module loader.
- **Web:** no full DOM/CSSOM, Canvas, WebRTC or Service Worker runtime. URL, Streams and Fetch are partial.
- **CommonJS and ESM can differ:** `stream`, `fetch` and some other modules are still written twice.
- **Runtime:** the sandbox is not a security certification, and the installer is not npm.

The full list is in [docs/LIMITATIONS.md](docs/LIMITATIONS.md).

## Documentation

| Topic | Link |
|---|---|
| API reference | [Core](docs/API.md), [Web](docs/web/API.md) |
| Runtime and security | [Guide](docs/runtime/README.md), [VirtualFS contract](docs/runtime/VIRTUAL-FS.md), [security](docs/runtime/SECURITY.md) |
| Performance | [Strategy](docs/PERFORMANCE.md), [benchmarks](bench/README.md) |
| Design | [Web architecture](docs/web/ARCHITECTURE.md) |
| History | [Changelog](CHANGELOG.md) |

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
