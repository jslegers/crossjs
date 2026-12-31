# CrossJS utility library

The `crossjs/util` entry point and `crossjs/util/*` subpaths expose dependency-free, side-effect-free helpers. They never install polyfills or modify globals. Every utility can be imported independently; the aggregate entry re-exports all utility modules.

The utility source is organized around canonical submodules: `array` (including the `Arrays` class), `ml` (including tensor layout helpers), `io` (including portable codecs, streaming, ZIP and BZip2), and `geodesy` (ellipsoids, coordinate reference systems, WKT and geodetic/geocentric conversions). The previous `arrays`, root-level tensor and root-level I/O implementation files are consolidated into these modules; package-level legacy subpaths remain aliases where applicable.

## Cache and memoization

### `LRUCache<K, V>`

A bounded Map-backed least-recently-used cache. It uses Map insertion order, avoiding a separate linked list and keeping lookup, recency updates and eviction O(1) on average.

```js
import { LRUCache, memoizeLRU } from 'crossjs/util';

const cache = new LRUCache(2, {
  onEvict(key, value) { console.log('evicted', key, value); }
});
cache.set('a', 1).set('b', 2);
cache.get('a');                 // marks a as most recently used
cache.set('c', 3);              // evicts b
[...cache.keys()];              // ['a', 'c']

const square = memoizeLRU(n => n * n, 128);
square(12); square(12);         // second call uses cached value
```

Constructor requires a positive integer `maxSize`. The optional `onEvict(key, value)` callback runs after removal. `get` updates recency; `peek` and `has` do not. Iterators enumerate from least to most recently used. Values may be `undefined`; use `has` to distinguish a miss. `clear` does not invoke eviction callbacks.

Public methods: `get`, `peek`, `has`, `set`, `delete`, `clear`, `keys`, `values`, `entries`, iteration, and the read-only `size` property.

### `memoizeLRU(fn, maxSize = 128, keyOf = (...args) => args[0])`

Memoizes synchronous function results in an `LRUCache`. The optional key selector receives the original arguments and function receiver. The wrapper exposes `.cache` and `.clear()`. This is distinct from the existing unbounded `memoize` helper. Rejected promises are not specially evicted; use the async workflow helpers when async coalescing or retry behavior is required.

## Structured errors

All CrossJS utility errors extend `CrossJSError`, which extends native `Error`. Constructors accept native Error options (including `cause`), set `name` and a stable string `code`, and expose `toJSON()` with only `name`, `code` and `message`.

| Class | Code | Intended use |
|---|---|---|
| `CrossJSError` | `ERR_CROSSJS` | Base class for utility errors |
| `InvalidArgumentError` | `ERR_INVALID_ARGUMENT` | Invalid arguments or options |
| `OutOfBoundsError` | `ERR_OUT_OF_BOUNDS` | Index or value outside supported bounds |
| `NotFoundError` | `ERR_NOT_FOUND` | Missing resource or key |
| `NotImplementedError` | `ERR_NOT_IMPLEMENTED` | Deliberately unsupported operation |
| `ParseError` | `ERR_PARSE` | Invalid or malformed input |
| `TimeoutError` | `ERR_TIMEOUT` | Time limit exceeded |
| `CancelError` | `ERR_CANCELLED` | Operation cancelled |
| `RequestError` | `ERR_REQUEST` | Request failure; optionally includes `status` and `url` |

`isCrossJSError(value)` checks the hierarchy. `ensure(condition, message, ErrorClass = InvalidArgumentError)` throws the selected typed error when the condition is falsy and otherwise returns `undefined`.

## Timing and promise primitives

### `deferred<T>()`

Returns `{ promise, resolve, reject, settled }`. Settlement is idempotent: only the first resolve/reject takes effect. `settled` is a live read-only getter.

### `debounce(fn, wait = 0)`

Returns a wrapper that delays execution until `wait` milliseconds after the latest call. The latest call's arguments and receiver are used. The wrapper exposes `cancel()` and `pending()`. It does not return the wrapped function's result.

### `throttle(fn, wait = 0)`

Invokes immediately by default, then at most once per interval. Calls during the interval are coalesced to the latest arguments/receiver. `{ leading, trailing }` options control either edge; the wrapper exposes `cancel()`, `flush()` and `pending()`.

### `when(value, fulfilled, rejected)`

Assimilates plain values, native promises and foreign thenables using native
Promise resolution. It returns a native promise and does not introduce a
second promise implementation. The exported `when` function also exposes
`resolve`, `reject`, `all`, `join`, `map`, `reduce`, `any`, `some`,
`settle`, `isPromiseLike` and `defer`. The named helpers are also exported
from `crossjs/util` and `crossjs/util/when`.

```js
import { when, map, some, settle } from 'crossjs/util/when';

const values = await map([Promise.resolve(2), 3], (value, index) => value + index);
const firstTwo = await some([Promise.resolve('a'), Promise.resolve('b')], 2);
const states = await settle([Promise.resolve('ok'), Promise.reject(Error('no'))]);
await when(Promise.resolve(values), result => console.log(result));
```

`some(values, count)` waits for all inputs to settle, then returns the first
`count` fulfilled values in input order; it rejects with `AggregateError`
when too few fulfill. `settle` returns the standard
`Promise.allSettled` result records. `defer()` reuses CrossJS's existing
idempotent deferred capability.

### `withTimeout(value, ms, { signal, message } = {})`

Wraps a value or promise and rejects with `TimeoutError` after `ms`, or with `CancelError` when the optional `AbortSignal` aborts. The underlying operation is not cancelled; pass the same signal to the operation itself if it supports cancellation. Invalid timeout values reject with `InvalidArgumentError`.

The existing `retry`, `sleep`, `mapLimit`, `promiseProps`, `flowAsync` and `debounceAsync` remain in `crossjs/util/async`; this addition avoids a second retry implementation with incompatible option names.

## Pareto-inspired functional helpers

The following helpers complement existing CrossJS APIs and are independently exported:

- Arrays: `flatten(items, depth = Infinity)`, `flatMap(items, mapper)`, `tail(items)`, stable `sortBy(items, selector)`, and generic array-like adapters (`toArray`, `forEach`, `map`, `filter`, `every`, `some`, `indexOf`, `lastIndexOf`). Statistical and numerical helpers include `min`, `max`, `median`, `mode`, `variance`, `standardDeviation`, `normed`, `rescale` and `sequentialFill`.
- Functions: `curry(fn, arity = fn.length)` supports partial application until the requested arity is met; `memoizeLRU` provides bounded memoization.
- Objects: `prop(path)` creates a property-path accessor using CrossJS's existing safe `get`; `matches(value, pattern)` checks own pattern keys using `Object.is`.
- Numeric arrays and signal series: `sortXY`, `uniqueXY`, `closestXY`, `filterXY`, `maxXY`, `covarianceXY` and `numSort` provide aligned x/y data operations without pulling in the broader ML meta-package.

Already-present equivalents are reused instead of duplicated: `cluster` covers chunking, `get` covers path access, and `pipe`/`compose`/`memoize` are already part of the function module.

## Structural traits

Rust-inspired traits provide named capability contracts for JavaScript objects.
A trait declares required methods and properties, may supply default methods,
and can be checked or implemented at runtime. JavaScript has no compile-time
trait bounds, coherence rules or associated types, so CrossJS uses structural
conformance and explicit object/prototype implementation instead.

```js
import { defineTrait, implementTrait, assertTrait } from 'crossjs/util/traits';

const Printable = defineTrait('Printable', {
  methods: ['print'],
  properties: ['label'],
  defaults: {
    describe() { return String(this.label); }
  }
});

class Report {
  constructor(label) { this.label = label; }
}
implementTrait(Report.prototype, Printable, {
  print() { return this.describe(); }
});

const report = new Report('quarterly');
assertTrait(report, Printable);
report.print(); // 'quarterly'
```

- `defineTrait(name, { methods, properties, defaults })` creates an immutable
  contract. Method keys may be strings or symbols; defaults must be functions.
- `implementTrait(target, trait, implementation)` installs the supplied
  methods and any missing defaults as non-enumerable own properties, then
  validates the target. Pass a class prototype to implement a capability for
  all its instances.
- `isTrait(value, trait)` performs a non-throwing structural check.
- `assertTrait(value, trait)` throws a `TypeError` listing missing members.

Traits do not modify built-in prototypes, register global implementations or
require decorators, reflection packages, or runtime dependencies. Compose
capabilities by validating an object against more than one trait.

## Array statistics and data-series helpers

`crossjs/util/array` is a standalone, dependency-free collection. It includes descriptive statistics (`min`, `max`, `mean`, `median`, `mode`, `variance`, `standardDeviation`), normalization (`normed`), min-max rescaling, sequence generation, iterable transforms and Dojo-inspired array-like adapters. `sortXY`, `uniqueXY`, `closestXY`, `filterXY`, `maxXY` and `covarianceXY` operate on paired `{ x, y }` series and always keep coordinates aligned.

```js
import { median, standardDeviation, normed, sortXY, closestXY } from 'crossjs/util/array';

median([8, 1, 4]);                 // 4
standardDeviation([1, 2, 3]);      // population standard deviation
normed([3, 4]);                    // [0.6, 0.8]
const series = sortXY({ x: [2, 1], y: [20, 10] });
closestXY(series, 1.8);             // { x: 2, y: 20, index: 1 }
```

Statistics accept finite numeric iterables; empty inputs return `null` where a scalar statistic is undefined. Variance and standard deviation use population formulas by default; pass `{ sample: true }` for sample statistics. Constant input arrays rescale to the midpoint of the requested output range. All helpers return new arrays/objects and never mutate their input.

## Existing utility modules

- `array`: iterable transforms, stable sorting, descriptive statistics, normalization/rescaling, sequence generation, array-like adapters and aligned x/y series helpers.
- `function`: `identity`, `noop`, `constant`, `once`, `memoize`, `pipe`, `compose`, `converge`, `tap`, `tryCatch`, `times`, `mapArgs`, `ifElse`.
- `object`: `get`, `has`, `set`, `pick`, `omit`, `mapValues`, `mapKeys`, `mapEntries`, `invert`, `isPlainObject`, `shallowClone`.
- `io`: UTF-8 and JSON codecs, CSV parsing/serialization, byte streams and bounded collection, URL/Blob/Response loading, native CompressionStream adapters, and injected filesystem adapters.
- `number`, `string`, `async`, `date`, `random`, `bytes`, `collections`, and `arrays`: see generated [API reference](../../docs/API.md) and TypeScript declarations.

Date helpers use local calendar operations unless named ISO/UTC; they do not implement locale token formatting or time-zone database conversion. ID generation requires cryptographically secure randomness and has no insecure random fallback.

These are independent implementations informed by public API concepts from futil-js, Lodash, date-fns, Radash, nano-id, pymath2, Pareto.js, mljs and Dojo; upstream source code is not copied. See licenses/UPSTREAM.md for attribution.

## Serialization and I/O

The `crossjs/util/io` module supplies portable building blocks rather than a
large dataframe or scientific-file stack. It intentionally relies on native
Web primitives and injected adapters instead of vendoring format engines.

```js
import { loadCSV, saveCSV, loadJSON, saveJSON } from 'crossjs/util/io';

const rows = await loadCSV(new Blob(['name,count\\nAda,3\\n']), { dynamicTyping: true });
const csvBytes = saveCSV(rows);
const config = await loadJSON(new Blob(['{"theme":"dark"}']));
const jsonBytes = saveJSON(config, { space: 2 });
```

- Text and JSON: UTF-8 encoding/decoding, JSON text and byte serialization,
  typed parse errors and reviver/replacer hooks.
- CSV: quoted fields, escaped quotes, embedded newlines, CRLF, delimiter
  detection, optional headers, comments, trimming and dynamic typing.
- Byte I/O: read from buffers, views, Blob, Response, ReadableStream, async
  iterables or URLs; stream chunks or collect them with cancellation and a
  maximum byte limit.
- Compression: gzip, deflate and deflate-raw through native
  `CompressionStream`/`DecompressionStream` where available.
- Filesystem integration: `createFileAdapter(fs)` wraps an injected
  `readFile`/`writeFile` implementation, keeping platform-specific file
  access out of the portable module.

For Node.js files, inject `node:fs/promises` rather than importing Node APIs
into the portable module:

```js
import { createFileAdapter } from 'crossjs/util/io';
import * as fs from 'node:fs/promises';

const files = createFileAdapter(fs);
await files.writeJSON('./config.json', { theme: 'dark' });
const config = await files.readJSON('./config.json');
```

Archive and additional codec support is integrated into `crossjs/util/io` alongside the portable serialization, CSV and byte-oriented helpers. It provides ZIP STORE/DEFLATE archive creation and reading, lazy entry extraction with CRC-32 checks and byte limits, plus Bzip2 decompression. ZIP64, encrypted entries, multi-disk archives, and ZIP compression methods other than STORE/DEFLATE are currently unsupported. The Bzip2 decoder is adapted from SheetJS/bz2 under its MIT license; ZIP parsing and CRC validation are independent implementations informed by JSZip, while DEFLATE uses the shared raw-DEFLATE adapter informed by pako. See `src/util/io/licenses/UPSTREAM.md` for attribution.

NPY/NPZ, Arrow, Parquet, SQLite and dataframe-specific serialization are not
implemented by this utility module; they belong in future specialized
components when CrossJS has the corresponding data structures.

## Unified machine-learning and tensor utilities

`crossjs/util/ml` is the canonical combined entry point for numerical ML helpers, vector distances and regression metrics, and tensor shape/layout utilities. The old `crossjs/util/tensor` subpath remains a compatibility alias to the same merged surface. `types/util-ml.d.ts`
lists every signature. It includes Euclidean, Manhattan, Chebyshev, Minkowski and Hamming distances, cosine similarity, Pearson correlation, regression errors, R-squared and pairwise distance matrices. Give `softmax`, `log_softmax` and `medianFilter` floating-point or typed
input as declared. `Random` is reproducible and must not be used for secrets. See
[`vendor/transformers/README.md`](vendor/transformers/README.md) for the source and licence.


## Shared platform implementations

Reusable algorithms and provider adapters belong in util; es modules install standards-compatible behavior into a selected realm, while web and node expose host-facing adapters. The Array proposal/classic algorithms are implemented in util/array, with es installers and a non-mutating web/array facade.

Compression is already centralized in util/io/portable: ZIP uses the shared raw-DEFLATE path, Node uses its built-in zlib codecs when available, and browsers use native Compression Streams. These are runtime backends for one codec-selection and byte-limit layer, not separate compression implementations. Bzip2 remains its own decoder; its CRC polynomial differs from ZIP's IEEE CRC-32, so those checksum loops should not be merged as if they were equivalent.

CrossJS does not implement cryptographic algorithms in JavaScript. util/crypto centralizes host-provider validation, secure random bytes, typed-array validation and UUID fallback; Web and runtime adapters delegate to it. Actual hashing, signing, key management and encryption remain the responsibility of the host Web Crypto provider.

Base64 byte encoding and decoding are shared in util/bytes and reused by the Web atob/btoa polyfills and Node Buffer compatibility layer. Their adapters retain their own input validation rules while delegating the byte codec.

The Web TextDecoder and Node StringDecoder UTF-8 paths remain separate for now: their malformed-sequence replacement, fatal-mode, BOM and streaming contracts are not identical. They should only be unified behind a shared decoder after conformance tests prove that the observable behavior remains equivalent.

## Protocol Buffers compatibility

The `crossjs/util` aggregate exposes the complete ProtobufJS-compatible runtime as the `protobufjs` namespace. The dedicated `crossjs/util/protobufjs` subpath preserves the upstream package's full-build API; `/light` and `/minimal` retain the corresponding reduced entry points, and the descriptor, ProtoJSON and text-format extensions have matching `/ext/*` subpaths. The upstream implementation and declaration surfaces are retained under `src/util/protobufjs/upstream`, with the `long` integer runtime internalized as well. This keeps the release independent of external JavaScript runtime packages while retaining familiar ProtobufJS behavior. See [the internalization baseline](../../docs/internalization/protobufjs-gltf.md) and [upstream attribution](licenses/UPSTREAM.md).

### glTF support

The `crossjs/util/io` namespace exposes Cesium-compatible glTF parsing and transformation helpers through `io.gltf`. The dedicated `crossjs/util/io/gltf` subpath preserves the published `@cesium/gltf` runtime exports and schema type surface. Its implementation is internalized under `src/util/io/gltf/upstream`, with a small CrossJS-owned compatibility subset for the required Cesium core primitives. No Cesium rendering engine or runtime package dependency is required.
