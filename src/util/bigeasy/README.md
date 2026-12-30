# Bigeasy utilities

`crossjs/util/bigeasy` is a Node.js-only public namespace for the Alan Gutierrez modules already vendored by CrossJS. It exposes their original module APIs without requiring consumers to install any of their dependencies.

## Usage

```js
import bigeasy, {
  Destructible,
  extant,
  keyify,
  hashFnv
} from 'crossjs/util/bigeasy';

const value = { b: 2, a: 1 };
const key = keyify.stringify(value);
console.log(keyify.parse(key));
console.log(extant.coalesce(null, undefined, 'available'));

const bytes = new TextEncoder().encode(key);
console.log(hashFnv(0, bytes, 0, bytes.length));

const lifecycle = new Destructible('worker');
lifecycle.destruct(() => console.log('worker stopped'));
lifecycle.destroy();
await lifecycle.promise;

// Every vendored package is also available as a namespaced component.
console.log(typeof bigeasy.bTree, typeof bigeasy.memento);
```

## Public Alan Gutierrez modules

All 35 direct packages declare the MIT license in their package metadata. Their pinned versions, upstream repositories, and public export names are recorded in [manifest.json](./manifest.json).

| Export | Vendored package | Version |
|---|---|---:|
| `amalgamate` | `amalgamate` | 0.1.82 |
| `ascension` | `ascension` | 3.0.0-alpha.13 |
| `avenue` | `avenue` | 0.6.18 |
| `bTree` | `b-tree` | 2.0.0-alpha.128 |
| `constrain` | `constrain` | 2.0.0-alpha.7 |
| `designate` | `designate` | 2.0.0-alpha.24 |
| `dilute` | `dilute` | 2.0.0-alpha.9 |
| `eject` | `eject` | 0.3.2 |
| `extant` | `extant` | 2.0.0-alpha.5 |
| `fracture` | `fracture` | 0.3.0-alpha.74 |
| `hashFnv` | `hash.fnv` | 1.0.10 |
| `homogenize` | `homogenize` | 2.0.0-alpha.29 |
| `interrupt` | `interrupt` | 11.0.0-alpha.26 |
| `journalist` | `journalist` | 0.1.31 |
| `keyify` | `keyify` | 3.0.1 |
| `magazine` | `magazine` | 6.0.0-alpha.10 |
| `memento` | `memento` | 0.1.51 |
| `mvcc` | `mvcc` | 2.0.0-alpha.5 |
| `operation` | `operation` | 6.0.0-alpha.13 |
| `perhaps` | `perhaps` | 0.0.13 |
| `reciprocate` | `reciprocate` | 0.0.10 |
| `rescue` | `rescue` | 7.0.0-alpha.19 |
| `riffle` | `riffle` | 2.0.0-alpha.99 |
| `satiate` | `satiate` | 0.0.6 |
| `semblance` | `semblance` | 3.0.1 |
| `sequester` | `sequester` | 2.0.0-alpha.3 |
| `skip` | `skip` | 0.2.60 |
| `splice` | `splice` | 3.0.0-alpha.81 |
| `transcript` | `transcript` | 0.1.7 |
| `turnstile` | `turnstile` | 6.0.0-alpha.83 |
| `twiddle` | `twiddle` | 2.0.0-alpha.10 |
| `verbatim` | `verbatim` | 0.1.9 |
| `vivifyer` | `vivifyer` | 3.0.2 |
| `whittle` | `whittle` | 0.0.6 |
| `writeahead` | `writeahead` | 0.0.51 |

## Destructible helper components

The namespace also exposes `Destructible` / `destructible`, `List`, `nop`, `sprintfJs`, `stacktraceParser`, `location`, and `identifier`. The external helper licenses remain with their vendored sources: MIT for `nop` and `stacktrace-parser`, and BSD-3-Clause for `sprintf-js`. The Destructible implementation remains MIT-licensed.

The former private copies of `extant`, `keyify`, `perhaps`, `nop`, `sprintf-js`, `stacktrace-parser`, `location`, and `identifier` have been removed. Destructible now uses the single canonical vendored implementations. The duplicate nested Avenue source in Memento has also been removed; the root Avenue package is pinned to 0.6.18, matching Memento's exact dependency.

The historical `b-tree/efcb` subdirectory is not a separate public component: it is an unused legacy 1.x package snapshot with an incomplete dependency closure. The public `bTree` export is the current 2.x package.

These packages are legacy Node.js APIs, not browser APIs. The B-tree and Memento components are filesystem/storage-oriented; importing this subpath is opt-in and does not change the browser-safe `crossjs/util` aggregate.
