# Bigeasy utilities

`crossjs/util/bigeasy` is a Node.js-only namespace containing the 35 direct
Alan Gutierrez modules already used by CrossJS, the nested legacy B-tree
`efcb` source, Destructible, and the supporting packages needed by their
runtime dependency graph.

All source now lives under
`src/util/bigeasy/node_modules` (with Destructible under
`src/util/bigeasy/destructible`). Nothing in this dependency graph remains
under the repository's `vendor/node_modules`. The published package includes
the nested source tree; no consumer install, runtime download, or external
JavaScript dependency is required.

## Quick start

ES modules:

```js
import { keyify, extant, hashFnv, Destructible } from 'crossjs/util/bigeasy';

const value = { name: 'worker', state: 'ready' };
const key = keyify.stringify(value);
const restored = keyify.parse(key);
const selected = extant.coalesce(null, undefined, restored.state);

const bytes = new TextEncoder().encode(key);
const hash = hashFnv(0, bytes, 0, bytes.length);
console.log({ selected, hash });

const lifecycle = new Destructible('worker');
lifecycle.destruct(() => console.log('worker stopped'));
lifecycle.destroy();
await lifecycle.promise;
```

CommonJS:

```js
const { keyify, Destructible } = require('crossjs/util/bigeasy');
const stableKey = keyify.stringify({ b: 2, a: 1 });
const lifecycle = new Destructible('worker');
lifecycle.destroy();
await lifecycle.promise;
console.log(stableKey);
```

## Component guide

The namespace exposes the original package APIs; it does not wrap or rename
their methods. The names below describe the role each group plays in the
Bigeasy ecosystem.

| Area | Components | What they are useful for |
|---|---|---|
| Values and identity | `extant`, `keyify`, `hashFnv`, `perhaps` | Nullish-value selection, stable object serialization, hashing and promise/future primitives. |
| Errors and recovery | `interrupt`, `rescue`, `fracture`, `semblance` | Structured error types, matching/recovery, isolated work and structural comparison. |
| Async coordination | `avenue`, `turnstile`, `reciprocate`, `operation`, `transcript` | Async queues, serialized work, trampolines, operation lifecycles and recording/replay helpers. |
| Iteration and MVCC | `ascension`, `constrain`, `designate`, `dilute`, `homogenize`, `mvcc`, `riffle`, `satiate`, `sequester`, `skip`, `splice`, `twiddle`, `whittle` | Ordered iteration, version filtering, iterator composition, selection and transformation. |
| Storage and persistence | `bTree`, `magazine`, `journalist`, `writeahead`, `amalgamate`, `memento` | Async B-tree storage, page/cache management, journaling, write-ahead logs and transactional stores. |
| Supporting utilities | `eject`, `reciprocate`, `verbatim`, `vivifyer`, `nop`, `sprintfJs`, `stacktraceParser` | Focused helper APIs used by the larger components and available for direct reuse. |
| Lifecycle | `Destructible`, `List`, `location`, `identifier` | Coordinated asynchronous cleanup and the shared low-level structures used by the lifecycle implementation. |

The full pinned package versions, upstream URLs, exports, dependency roles and
license identifiers are recorded in [manifest.json](./manifest.json).

## Runnable examples

These examples run from the repository root with Node.js 18 or newer:

| Example | What it demonstrates | Source |
|---|---|---|
| Namespace basics | Stable keys, nullish-value selection, FNV hashing and orderly cleanup | [bigeasy.mjs](../examples/bigeasy.mjs) |
| Async queue | Streaming consumption from an Avenue queue | [bigeasy-queue.mjs](../examples/bigeasy-queue.mjs) |
| Typed errors | Creating a named Interrupt error family and stable error codes | [bigeasy-errors.mjs](../examples/bigeasy-errors.mjs) |
| Linked list | Using Destructible's public List building block directly | [bigeasy-list.mjs](../examples/bigeasy-list.mjs) |

Run all Bigeasy examples with:

```sh
npm run examples:bigeasy
```

The generated API references also embed each sample and link to its source:
[aggregate API](../../../docs/API.md#module-utilbigeasy) ·
[utility API](../docs/API.md#module-utilbigeasy).

## Dependency and compatibility boundaries

- This subpath is Node.js-only. Do not import it from browser or edge bundles.
- Importing `crossjs/util` does not load Bigeasy modules or modify globals.
- Storage-oriented components such as `bTree`, `amalgamate` and `memento`
  expect Node.js filesystem capabilities and their documented storage options.
- The historical `b-tree/efcb` 1.1 package snapshot is retained in the
  internalized source tree for completeness, but is not exposed as an independent
  API: its old dependency closure references packages not present in the
  vendored snapshot.
- The former `crossjs/util/destructible` subpath remains a compatibility alias
  to the same Destructible implementation.

## Licensing

All component notices are consolidated in the single [Bigeasy license file](./LICENSE).
It includes the MIT notices for Alan Gutierrez and supporting components and
the BSD-3-Clause notice for `sprintf-js`. The manifest identifies each
component's individual license and provenance.
