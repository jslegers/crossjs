# CrossJS UTIL — API reference

> Generated from the aggregate public API reference and component source JSDoc. Do not edit directly.

Public API entries: 169.

### Function: `decompressBzip2`

**Module:** `io.bzip2`
**Source:** `src/util/io/bzip2.cjs`

Decompress a bzip2 stream with optional block CRC validation and output bounds.

**Parameters**

- `{ArrayBuffer | ArrayBufferView} input`
- `{{checkCRC?:boolean,maxBytes?:number}} [options]`

**Returns:** {Uint8Array}
### Function: `crc32`

**Module:** `io.zip`
**Source:** `src/util/io/zip.cjs`

Compute the ZIP/IEEE CRC-32 checksum.

**Parameters**

- `{ArrayBuffer | ArrayBufferView} input`

**Returns:** {number}
### Function: `createZip`

**Module:** `io.zip`
**Source:** `src/util/io/zip.cjs`

Create a ZIP archive from an object or array of `{ name, data }` entries.

**Parameters**

- `{Record<string, ArrayBuffer | ArrayBufferView | string> | Array<{name:string,data:ArrayBuffer | ArrayBufferView | string}>} entries`
- `{object} [options]`

**Returns:** {Promise<Uint8Array>}
### Function: `readZip`

**Module:** `io.zip`
**Source:** `src/util/io/zip.cjs`

Parse a ZIP central directory. Entry data is extracted lazily with `extract()`.

**Parameters**

- `{ArrayBuffer | ArrayBufferView} input`
- `{object} [options]`

**Returns:** {object}
### Module: `runtime.compression`

**Module:** `runtime.compression`
**Source:** `src/util/runtime/compression.cjs`

Shared compression facade. Codec selection and byte limits live in util.io.
### Module: `runtime.persistent-fs`

**Module:** `runtime.persistent-fs`
**Source:** `src/util/runtime/persistent-fs.cjs`

Snapshot-backed persistent VirtualFS adapter.
### Class: `Arrays`

**Module:** `src/util/array`
**Source:** `src/util/array.cjs`

Array helpers adapted from the Arrays portion of javascript.util.
### Function: `Arrays.asList`

**Module:** `src/util/array`
**Source:** `src/util/array.cjs`

Create an independent ArrayList from an array or iterable.
### Function: `Arrays.sort`

**Module:** `src/util/array`
**Source:** `src/util/array.cjs`

Sort an array in place, optionally restricting the sort to [fromIndex, toIndex). A comparator may be either a function or an object with compare(a, b).
### Class: `ArrayList`

**Module:** `src/util/collections`
**Source:** `src/util/collections.cjs`

Array-backed list with explicit indexed access and iterable collection semantics.
### Class: `HashMap`

**Module:** `src/util/collections`
**Source:** `src/util/collections.cjs`

Map with native JavaScript Map key semantics and familiar collection naming.
### Class: `HashSet`

**Module:** `src/util/collections`
**Source:** `src/util/collections.cjs`

Set with native JavaScript Set value semantics and familiar collection naming.
### Class: `Stack`

**Module:** `src/util/collections`
**Source:** `src/util/collections.cjs`

LIFO stack with peek and 1-based search-from-top operations.
### Class: `TreeMap`

**Module:** `src/util/collections`
**Source:** `src/util/collections.cjs`

Sorted map. Supply a comparator for custom key types; insertion is O(n), lookup O(log n).
### Class: `TreeSet`

**Module:** `src/util/collections`
**Source:** `src/util/collections.cjs`

Sorted set. Supply a comparator for custom value types; insertion is O(n), lookup O(log n).
### Function: `createOptionalLoader`

**Module:** `src/util/optional-import`
**Source:** `src/util/optional-import.cjs`

Create a loader that imports once per importer and remembers success. Failures are not cached, so they can be retried.

**Parameters**

- `{(module: object) => object} [onLoad] builds the cached success result`

**Returns:** {{load: (importer: () => Promise<object>) => Promise<object>, forget: (importer: () => Promise<object>) => void}}
### Function: `createCrypto`

**Module:** `src/util/runtime/crypto`
**Source:** `src/util/runtime/crypto.cjs`

Create a thin adapter over a native Web Crypto provider. This module does not implement cryptographic primitives; algorithm availability, secure-context requirements, and key support are defined by the host provider.

**Parameters**

- `{Crypto} [provider=globalThis.crypto] Native provider.`

**Returns:** {{subtle: SubtleCrypto, getRandomValues: Function, randomUUID: Function}} Adapter.
### Function: `compareVersion`

**Module:** `src/util/runtime/package-installer`
**Source:** `src/util/runtime/package-installer.cjs`

Compare two strict semantic versions.

**Parameters**

- `{string} a First version.`
- `{string} b Second version.`

**Returns:** {number} Negative, zero, positive, or NaN for invalid input.
### Class: `PackageInstaller`

**Module:** `src/util/runtime/package-installer`
**Source:** `src/util/runtime/package-installer.cjs`

Install npm registry tarballs into a VirtualFS. Supports registry metadata lookup, HTTPS tarball downloads, streaming size limits, SRI digest verification, gzip/tar extraction, recursive regular and optional dependency installation, a bounded semver subset, peer validation, and lockfile metadata. It is not npm/Arborist parity. Lifecycle hooks are disabled by default and may only be delegated to an explicitly trusted runner. Downloaded package code is never evaluated by this installer.

**Parameters**

- `{VirtualFS} vfs Destination filesystem.`
- `{Object} [options] Installer options.`
- `{Function} [options.fetch] Fetch-compatible transport.`
- `{string} [options.registry='https://registry.npmjs.org'] Registry base URL.`
- `{number} [options.maxTarballBytes=33554432] Positive safe-integer compressed archive byte limit.`
- `{number} [options.maxUnpackedBytes=134217728] Positive safe-integer per-package decompressed archive byte limit.`
- `{number} [options.maxTotalUnpackedBytes=536870912] Positive safe-integer aggregate decompressed archive byte limit for this installer instance.`
- `{number} [options.maxPackages=250] Positive safe-integer dependency graph package limit.`
- `{boolean} [options.allowLifecycleScripts=false] Explicit lifecycle delegation opt-in.`
- `{Function} [options.lifecycleRunner] Application-owned isolated hook runner.`

**Example**

```js
const installer = new PackageInstaller(fs, { maxPackages: 100 });
const result = await installer.install('some-package', '^1.2.0');
```
### Function: `parseSRI`

**Module:** `src/util/runtime/package-installer`
**Source:** `src/util/runtime/package-installer.cjs`

Parse supported Subresource Integrity tokens, strongest supported algorithm first.

**Parameters**

- `{string} sri Integrity metadata string.`

**Returns:** {Array<{algorithm:string,digest:string}>} Recognized digests.
### Function: `parseTar`

**Module:** `src/util/runtime/package-installer`
**Source:** `src/util/runtime/package-installer.cjs`

Parse a tar archive's regular-file entries while rejecting unsafe paths. Supports PAX path/size records and GNU long-name records; archive links remain unsupported.

**Parameters**

- `{Uint8Array} bytes Uncompressed tar bytes.`

**Returns:** {Array<{path:string,bytes:Uint8Array}>} Extractable regular files.
### Function: `parseVersion`

**Module:** `src/util/runtime/package-installer`
**Source:** `src/util/runtime/package-installer.cjs`

Parse a strict three-component semantic version.

**Parameters**

- `{string} version Version text.`

**Returns:** {?Object} Parsed version components or null.
### Function: `satisfiesVersion`

**Module:** `src/util/runtime/package-installer`
**Source:** `src/util/runtime/package-installer.cjs`

Test a version against the supported semver subset. Supports comparators, caret, tilde, wildcard, OR, and simple hyphen ranges.

**Parameters**

- `{string} version Candidate version.`
- `{string} range Range expression.`

**Returns:** {boolean} Whether the candidate satisfies the supported range.
### Function: `verifyIntegrity`

**Module:** `src/util/runtime/package-installer`
**Source:** `src/util/runtime/package-installer.cjs`

Verify a downloaded byte sequence against npm dist.integrity metadata.

**Parameters**

- `{Uint8Array} bytes Compressed tarball bytes.`
- `{string} sri Registry integrity metadata.`

**Returns:** {Promise<string>} Algorithm used for verification.
### Function: `createSandbox`

**Module:** `src/util/runtime/sandbox`
**Source:** `src/util/runtime/sandbox.cjs`

Create a cross-origin iframe execution bridge. The page at `url` must implement the CrossJS sandbox handshake and be hosted on a dedicated origin. The bridge validates both `event.source` and exact `event.origin`; this is an isolation primitive, not a complete security proof.

**Parameters**

- `{Object} options Sandbox configuration.`
- `{string} options.url Absolute URL of the separately hosted sandbox page.`
- `{string} [options.baseURL] Expected sandbox origin.`
- `{number} [options.timeout=10000] Handshake/request timeout in milliseconds.`

**Returns:** {{iframe: HTMLIFrameElement, ready: Promise<void>, execute: Function, close: Function}} Bridge.
### Class: `VirtualFS`

**Module:** `src/util/runtime/virtual-fs`
**Source:** `src/util/runtime/virtual-fs.cjs`

In-memory, POSIX-path-oriented filesystem adapter. Implements a documented subset of Node's `fs` API: byte-oriented files, directories, file descriptors, symbolic and hard links, basic mode bits, mount delegation, watchers, snapshots, and sync/Promise/callback entry points. Permission bits are simulated metadata, not operating-system security. Mounts delegate only the operations explicitly implemented by the backend.

**Parameters**

- `{Object} [options] Construction options.`
- `{string} [options.cwd='/'] Initial working directory.`
- `{number} [options.maxFileSize=67108864] Positive safe-integer maximum size of one file in bytes.`

**Example**

```js
const fs = new VirtualFS({ maxFileSize: 1024 * 1024 });
fs.mkdirSync('/app', { recursive: true });
fs.writeFileSync('/app/hello.txt', 'hello');
console.log(fs.readFileSync('/app/hello.txt', 'utf8'));
```
### Function: `createWorkerClient`

**Module:** `src/util/runtime/worker`
**Source:** `src/util/runtime/worker.cjs`

Create a correlated request/reply client for a Worker-like endpoint. Messages use `{ id, type, payload }`; the worker must reply with the same id and either `result` or a serializable `error` object.

**Parameters**

- `{Worker} worker Worker or Worker-compatible endpoint.`
- `{Object} [options] Reserved options for future protocol extensions.`

**Returns:** {{request: Function, terminate: Function, pending: number}} Client API.
### Function: `transfer`

**Module:** `src/util/runtime/worker`
**Source:** `src/util/runtime/worker.cjs`

Clone a value while transferring ownership of transferable objects. Uses native `structuredClone`; transferables are detached according to host semantics.

**Parameters**

- `{*} value Value to clone.`
- `{Transferable[]} [transferables=[]] Transferable objects to transfer.`

**Returns:** {*} Cloned value.
### Function: `arrayAt`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return the value at a positive or negative array-like index.

**Parameters**

- `{ArrayLike<unknown>} receiver`
- `{number} index`

**Returns:** {unknown}
### Function: `arrayToReversed`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return a reversed copy of an array-like value.

**Parameters**

- `{ArrayLike<unknown>} receiver`

**Returns:** {Array<unknown>}
### Function: `arrayToSorted`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return a sorted copy of an array-like value.

**Parameters**

- `{ArrayLike<unknown>} receiver`
- `{Function} [compareFn]`

**Returns:** {Array<unknown>}
### Function: `arrayToSpliced`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return a spliced copy of an array-like value.

**Parameters**

- `{ArrayLike<unknown>} receiver`
- `{number} start`
- `{number} [deleteCount]`

**Returns:** {Array<unknown>}
### Function: `arrayWithIndex`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return a copy with one indexed value replaced.

**Parameters**

- `{ArrayLike<unknown>} receiver`
- `{number} index`
- `{*} value`

**Returns:** {Array<unknown>}
### Function: `closestXY`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return the point nearest a numeric x coordinate, or null for an empty series.

**Parameters**

- `{{x:Iterable<number>,y:Iterable}} series`
- `{number} target`

**Returns:** {{x:number,y:unknown,index:number}|null}
### Function: `contains`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Check whether an iterable or array-like value contains a value.

**Parameters**

- `{Iterable|ArrayLike} xs`
- `{unknown} value`

**Returns:** {boolean}
### Function: `covarianceXY`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Calculate population covariance or sample covariance for aligned x/y values.

**Parameters**

- `{{x:Iterable<number>,y:Iterable<number>}} series`
- `{object} [options]`

**Returns:** {number|null}
### Function: `every`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Test whether every iterable or array-like item matches a predicate.

**Parameters**

- `{Iterable|ArrayLike} xs`
- `{Function} callback`
- `{unknown} [thisArg]`

**Returns:** {boolean}
### Function: `filter`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Filter iterable or array-like values with an optional callback receiver.

**Parameters**

- `{Iterable|ArrayLike} xs`
- `{Function} callback`
- `{unknown} [thisArg]`

**Returns:** {unknown[]}
### Function: `filterXY`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Filter an x/y series with a predicate receiving x, y and index.

**Parameters**

- `{{x:Iterable,y:Iterable}} series`
- `{Function} predicate`

**Returns:** {{x:unknown[],y:unknown[]}}
### Function: `flatMap`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Map an iterable and flatten returned arrays by one level.

**Parameters**

- `{Iterable<unknown>} xs`
- `{(value:unknown,index:number)=>unknown} mapper`

**Returns:** {unknown[]}
### Function: `flatten`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Flatten nested arrays to a maximum depth; Infinity recursively flattens all levels.

**Parameters**

- `{Iterable<unknown>} xs`
- `{number} [depth=Infinity]`

**Returns:** {unknown[]}
### Function: `forEach`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Visit each iterable or array-like item with optional callback receiver.

**Parameters**

- `{Iterable|ArrayLike} xs`
- `{Function} callback`
- `{unknown} [thisArg]`

**Returns:** {unknown}
### Function: `indexOf`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Find the first matching item in an iterable or array-like value.

**Parameters**

- `{Iterable|ArrayLike} xs`
- `{unknown} value`
- `{number} [fromIndex=0]`

**Returns:** {number}
### Function: `isArrayLike`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Check whether a value has a non-negative safe-integer length and is not a function or string.

**Parameters**

- `{unknown} value`

**Returns:** {boolean}
### Function: `lastIndexOf`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Find the last matching item in an iterable or array-like value.

**Parameters**

- `{Iterable|ArrayLike} xs`
- `{unknown} value`
- `{number} [fromIndex]`

**Returns:** {number}
### Function: `map`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Map iterable or array-like values with an optional callback receiver.

**Parameters**

- `{Iterable|ArrayLike} xs`
- `{Function} callback`
- `{unknown} [thisArg]`

**Returns:** {unknown[]}
### Function: `max`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return the largest finite numeric value, or null for an empty iterable.

**Parameters**

- `{Iterable<number>} xs`

**Returns:** {number|null}
### Function: `maxXY`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return the point with the greatest y value, or null for an empty series.

**Parameters**

- `{{x:Iterable,y:Iterable<number>}} series`

**Returns:** {{x:unknown,y:number,index:number}|null}
### Function: `median`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return the median of finite numeric values, or null for an empty iterable.

**Parameters**

- `{Iterable<number>} xs`

**Returns:** {number|null}
### Function: `min`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return the smallest finite numeric value, or null for an empty iterable.

**Parameters**

- `{Iterable<number>} xs`

**Returns:** {number|null}
### Function: `mode`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return the first value with the highest frequency, or null for an empty iterable.

**Parameters**

- `{Iterable<unknown>} xs`

**Returns:** {unknown|null}
### Function: `normed`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return an Lp-normalized copy of the input; zero vectors remain zero.

**Parameters**

- `{Iterable<number>} xs`
- `{number} [p=2]`

**Returns:** {number[]}
### Function: `numSort`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Compare two numbers in ascending numeric order for Array.sort.

**Parameters**

- `{number} a`
- `{number} b`

**Returns:** {number}
### Function: `rescale`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Linearly rescale finite values to a target range; constant arrays map to its midpoint.

**Parameters**

- `{Iterable<number>} xs`
- `{number} [lower=0]`
- `{number} [upper=1]`

**Returns:** {number[]}
### Function: `sequentialFill`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Create a numeric sequence of a requested length.

**Parameters**

- `{number} length`
- `{number} [start=0]`
- `{number} [step=1]`

**Returns:** {number[]}
### Function: `some`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Test whether any iterable or array-like item matches a predicate.

**Parameters**

- `{Iterable|ArrayLike} xs`
- `{Function} callback`
- `{unknown} [thisArg]`

**Returns:** {boolean}
### Function: `sortBy`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return a stable sorted copy ordered by a property key or selector.

**Parameters**

- `{Iterable<unknown>} xs`
- `{string|Function} selector`

**Returns:** {unknown[]}
### Function: `sortXY`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return aligned x/y series sorted by x while preserving pairings and stable ties.

**Parameters**

- `{{x:Iterable,y:Iterable}} series`

**Returns:** {{x:unknown[],y:unknown[]}}
### Function: `standardDeviation`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return the square root of population or sample variance.

**Parameters**

- `{Iterable<number>} xs`
- `{object} [options]`

**Returns:** {number|null}
### Function: `tail`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return a new array containing every item after the first.

**Parameters**

- `{Iterable<unknown>} xs`

**Returns:** {unknown[]}
### Function: `toArray`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Convert an iterable or array-like value to a new array, optionally skipping an offset.

**Parameters**

- `{Iterable|ArrayLike} value`
- `{number} [offset=0]`

**Returns:** {unknown[]}
### Function: `uniqueXY`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Remove duplicate x coordinates while preserving aligned y values.

**Parameters**

- `{{x:Iterable,y:Iterable}} series`
- `{object} [options]`

**Returns:** {{x:unknown[],y:unknown[]}}
### Module: `util.array`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Standalone array utilities.
### Function: `variance`

**Module:** `util.array`
**Source:** `src/util/array.cjs`

Return population variance by default; set sample:true for sample variance.

**Parameters**

- `{Iterable<number>} xs`
- `{object} [options]`

**Returns:** {number|null}
### Module: `util.async`

**Module:** `util.async`
**Source:** `src/util/async.cjs`

Standalone async utilities.
### Module: `util.bigeasy`

**Module:** `util.bigeasy`
**Source:** `src/util/bigeasy/index.cjs`

Public Node.js namespace for Alan Gutierrez's bigeasy modules and the supporting components required by their dependency graph. Every package is internal to this directory. Importing this subpath does not require consumer-installed dependencies and does not affect the browser-safe cross-platform util aggregate.

**Example**

```js
import { keyify, extant, hashFnv } from 'crossjs/util/bigeasy';
const key = keyify.stringify({ b: 2, a: 1 });
console.log(extant.coalesce(null, undefined, key));
const bytes = new TextEncoder().encode(key);
console.log(hashFnv(0, bytes, 0, bytes.length));
```

<!-- BEGIN GENERATED EXAMPLES: util.bigeasy -->
#### Runnable examples

The examples below are complete, executable programs. Each one introduces a practical use case, links to its maintained source file, and can be run from the repository root.

##### Namespace basics: stable keys, hashing and cleanup

A first look at the namespace: serialize an object with a stable key order, restore it, select a non-null value, hash the resulting bytes, and register orderly shutdown with Destructible.

**Source:** [`bigeasy.mjs`](../examples/bigeasy.mjs)
**Run:** `node src/util/examples/bigeasy.mjs`

```js
import bigeasy, {
  Destructible,
  extant,
  hashFnv,
  keyify
} from 'crossjs/util/bigeasy';

const record = { name: 'worker', state: 'ready' };
const key = keyify.stringify(record);
const restored = keyify.parse(key);
const selected = extant.coalesce(null, undefined, restored.state);
const bytes = new TextEncoder().encode(key);
const hash = hashFnv(0, bytes, 0, bytes.length);

const lifecycle = new Destructible('bigeasy-example');
lifecycle.destruct(() => console.log('worker stopped'));
lifecycle.destroy();
await lifecycle.promise;

console.log({
  selected,
  hash,
  availableComponents: Object.keys(bigeasy).length
});
```

##### Consume an asynchronous Avenue queue

Use an async iterator to consume queued work. The example attaches its consumer before publishing entries and sends a null sentinel to close the stream cleanly.

**Source:** [`bigeasy-queue.mjs`](../examples/bigeasy-queue.mjs)
**Run:** `node src/util/examples/bigeasy-queue.mjs`

```js
import { avenue } from 'crossjs/util/bigeasy';

// A Queue only retains entries while at least one consumer is attached.
// The async iterator provides a convenient consumer for streaming work.
const queue = new avenue.Queue();
const shifter = queue.shifter();
const received = [];

const consumer = (async () => {
  for await (const entry of shifter) {
    received.push(entry);
  }
})();

await queue.push({ type: 'created', id: 1 });
await queue.push({ type: 'updated', id: 1 });

// A null entry closes the stream and lets the async iterator finish.
await queue.push(null);
await consumer;

console.log(received);
```

##### Create a typed Interrupt error

Define a named error family with a stable code, then create an instance that callers can classify without parsing an error message.

**Source:** [`bigeasy-errors.mjs`](../examples/bigeasy-errors.mjs)
**Run:** `node src/util/examples/bigeasy-errors.mjs`

```js
import { interrupt } from 'crossjs/util/bigeasy';

// Define a named error family with stable error codes.
const StateError = interrupt.create('Example.StateError', {
  CLOSED: 'The operation cannot continue because the resource is closed.'
});

const error = StateError.create('CLOSED');
console.log({
  isError: error instanceof Error,
  code: error.code,
  message: error.message
});
```

##### Use the public Destructible List

The linked-list building block used by Destructible is also exported for direct use. This example shows insertion, snapshotting, removal and iteration.

**Source:** [`bigeasy-list.mjs`](../examples/bigeasy-list.mjs)
**Run:** `node src/util/examples/bigeasy-list.mjs`

```js
import { List } from 'crossjs/util/bigeasy';

// Destructible's linked list is also available as a standalone building block.
const pending = new List();
pending.push({ id: 'first' });
pending.push({ id: 'second' });

console.log('pending:', pending.slice());
console.log('next:', pending.shift());
console.log('remaining:', [...pending]);
```

<!-- END GENERATED EXAMPLES: util.bigeasy -->
### Function: `decodeBase64`

**Module:** `util.bytes`
**Source:** `src/util/bytes.cjs`

Decode standard or URL-safe Base64 into bytes. Missing padding is accepted.

**Parameters**

- `{string} value`
- `{{urlSafe?:boolean}} [options]`

**Returns:** {Uint8Array}
### Function: `encodeBase64`

**Module:** `util.bytes`
**Source:** `src/util/bytes.cjs`

Encode bytes as standard or URL-safe Base64.

**Parameters**

- `{ArrayBuffer|ArrayBufferView} value`
- `{{urlSafe?:boolean,padding?:boolean}} [options]`

**Returns:** {string}
### Class: `LRUCache`

**Module:** `util.cache`
**Source:** `src/util/cache.cjs`

Bounded least-recently-used cache. Map insertion order provides O(1) lookup, recency updates and eviction without a linked-list allocation.
### Module: `util.column`

**Module:** `util.column`
**Source:** `src/util/column.cjs`

Nullable typed column with a separate null mask and zero-copy NDArray interop.
### Function: `createCrypto`

**Module:** `util.crypto`
**Source:** `src/util/crypto.cjs`

Create an adapter that requires the provider's native SubtleCrypto API.
### Function: `createCryptoAdapter`

**Module:** `util.crypto`
**Source:** `src/util/crypto.cjs`

Create a small adapter exposing a selected provider's Web Crypto operations.
### Function: `getCryptoCapabilities`

**Module:** `util.crypto`
**Source:** `src/util/crypto.cjs`

Report provider API capabilities. This reports available operations, not supported algorithms; algorithm support must be tested per provider.
### Function: `getCryptoProvider`

**Module:** `util.crypto`
**Source:** `src/util/crypto.cjs`

Resolve a Crypto provider with a secure random source.
### Function: `resolveCryptoProvider`

**Module:** `util.crypto`
**Source:** `src/util/crypto.cjs`

Resolve a Web Crypto provider for a runtime target, preferring an explicit provider.

**Parameters**

- `{object} [target=globalThis] Runtime target.`
- `{Crypto} [provider] Explicit provider.`

**Returns:** {Crypto|null}
### Function: `secureRandomBytes`

**Module:** `util.crypto`
**Source:** `src/util/crypto.cjs`

Fill a new byte array using the provider's cryptographically secure RNG. Web Crypto limits each getRandomValues call to 65,536 bytes; larger requests are safely chunked without weakening the random source.
### Module: `util.crypto`

**Module:** `util.crypto`
**Source:** `src/util/crypto.cjs`

Shared provider resolution and capability helpers for the Web Crypto API. CrossJS delegates cryptographic primitives to the selected host/provider.
### Module: `util.date`

**Module:** `util.date`
**Source:** `src/util/date.cjs`

Standalone date utilities.
### Class: `Destructible`

**Module:** `util.destructible`
**Source:** `src/util/destructible.cjs`

Structured asynchronous lifecycle and cancellation coordinator.

**Parameters**

- `{Function} [tracer] Optional trace callback.`
- `{number} [timeout=1000] Scram timeout in milliseconds.`
- `{object} [options] Lifecycle options.`
- `{string} id Unique lifecycle identifier.`

**Returns:** {Destructible}

**Example**

```js
const { Destructible } = require('crossjs/util/bigeasy');
```
### Class: `CancelError`

**Module:** `util.errors`
**Source:** `src/util/errors.cjs`

Error raised when an operation is cancelled.
### Class: `CrossJSError`

**Module:** `util.errors`
**Source:** `src/util/errors.cjs`

Base class for structured CrossJS utility errors with stable codes and native cause support.
### Function: `ensure`

**Module:** `util.errors`
**Source:** `src/util/errors.cjs`

Assert a condition, throwing a typed error when false.

**Parameters**

- `{unknown} condition`
- `{string} message`
- `{typeof CrossJSError} [ErrorClass=InvalidArgumentError]`

**Returns:** {void}
### Class: `InvalidArgumentError`

**Module:** `util.errors`
**Source:** `src/util/errors.cjs`

Error for invalid arguments and option values.
### Function: `isCrossJSError`

**Module:** `util.errors`
**Source:** `src/util/errors.cjs`

Test whether a value belongs to the CrossJS utility error hierarchy.

**Parameters**

- `{unknown} value`

**Returns:** {boolean}
### Class: `NotFoundError`

**Module:** `util.errors`
**Source:** `src/util/errors.cjs`

Error for a missing resource or key.
### Class: `NotImplementedError`

**Module:** `util.errors`
**Source:** `src/util/errors.cjs`

Error for an intentionally unsupported operation.
### Class: `OutOfBoundsError`

**Module:** `util.errors`
**Source:** `src/util/errors.cjs`

Error for an index or value outside supported bounds.
### Class: `ParseError`

**Module:** `util.errors`
**Source:** `src/util/errors.cjs`

Error for malformed or unparseable input.
### Class: `RequestError`

**Module:** `util.errors`
**Source:** `src/util/errors.cjs`

Request failure with optional HTTP status and URL metadata.
### Class: `TimeoutError`

**Module:** `util.errors`
**Source:** `src/util/errors.cjs`

Error raised when an operation exceeds its time limit.
### Function: `curry`

**Module:** `util.function`
**Source:** `src/util/function.cjs`

Create a curried function that accumulates arguments until arity is met.

**Parameters**

- `{Function} fn`
- `{number} [arity=fn.length]`

**Returns:** {Function}
### Function: `memoizeLRU`

**Module:** `util.function`
**Source:** `src/util/function.cjs`

Memoize synchronous results in a bounded LRU cache.

**Parameters**

- `{Function} fn`
- `{number} [maxSize=128]`
- `{Function} [keyOf]`

**Returns:** {Function}
### Module: `util.function`

**Module:** `util.function`
**Source:** `src/util/function.cjs`

Standalone function utilities.
### Module: `util.geodesy`

**Module:** `util.geodesy`
**Source:** `src/util/geodesy.cjs`

Dependency-free geodesy, coordinate reference metadata and WKT utilities.
### Function: `createGPU`

**Module:** `util.gpu`
**Source:** `src/util/gpu.cjs`

Create a GPU.js instance using CrossJS's bundled implementation.

**Parameters**

- `{object} [options]`
- `{(specifier:string)=>Promise<any>} [importer] Optional test/custom loader.`

**Returns:** {Promise<GPU>}
### Function: `createGPUMock`

**Module:** `util.gpu`
**Source:** `src/util/gpu.cjs`

Create a deterministic CPU-backed GPU.js-compatible mock kernel.

**Parameters**

- `{Function} fn Kernel function.`
- `{object} [settings] gpu-mock.js kernel settings.`

**Returns:** {Function} Mock kernel with GPU.js-compatible helper methods.
### Function: `getGPUCapabilities`

**Module:** `util.gpu`
**Source:** `src/util/gpu.cjs`

Report GPU execution capabilities without creating a context or requesting a device.
### Function: `gpuMock`

**Module:** `util.gpu`
**Source:** `src/util/gpu.cjs`

Upstream-compatible alias for createGPUMock.

**Parameters**

- `{Function} fn Kernel function.`
- `{object} [settings] gpu-mock.js kernel settings.`

**Returns:** {Function} Mock kernel with GPU.js-compatible helper methods.
### Function: `loadGPUJS`

**Module:** `util.gpu`
**Source:** `src/util/gpu.cjs`

Lazily resolve the bundled GPU.js constructor.

**Parameters**

- `{(specifier:string)=>Promise<any>} [importer] Optional test/custom loader.`

**Returns:** {Promise<object|null>}
### Function: `resolveComputeBackend`

**Module:** `util.gpu`
**Source:** `src/util/gpu.cjs`

Acquire the best requested compute backend in priority order. WebGPU returns an adapter (request a device with requestWebGpuDevice), WebGL returns a context, and WebAssembly is selected only when a module is supplied. No backend is initialized until this function is called.

**Parameters**

- `{object} [options]`

**Returns:** {Promise<object>} Selected backend and its acquired resources.
### Module: `util.gpu`

**Module:** `util.gpu`
**Source:** `src/util/gpu.cjs`

CrossJS GPU.js and deterministic CPU mock integration. The upstream GPU.js runtime is vendored in this component; no runtime package resolution or network access is required.
### Function: `collectBytes`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Collect a byte source into one Uint8Array.

**Parameters**

- `{unknown} source`
- `{object} [options]`

**Returns:** {Promise<Uint8Array>}
### Function: `compressBytes`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Compress bytes using a native CompressionStream format.

**Parameters**

- `{ArrayBuffer | ArrayBufferView} input`
- `{string} format`
- `{object} [options]`

**Returns:** {Promise<Uint8Array>}
### Function: `createFileAdapter`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Create asynchronous text, byte, JSON and CSV helpers around an injected filesystem adapter.

**Parameters**

- `{object} fs`

**Returns:** {object}
### Function: `decodeJSON`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Parse JSON text or UTF-8 bytes.

**Parameters**

- `{string | ArrayBuffer | ArrayBufferView} input`
- `{object} [options]`

**Returns:** {unknown}
### Function: `decodeJSONBytes`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Parse JSON from UTF-8 bytes.

**Parameters**

- `{ArrayBuffer | ArrayBufferView} value`
- `{object} [options]`

**Returns:** {unknown}
### Function: `decodeText`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Decode bytes into text.

**Parameters**

- `{ArrayBuffer | ArrayBufferView} value`
- `{object} [options]`

**Returns:** {string}
### Function: `decompressBytes`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Decompress bytes using a native DecompressionStream format.

**Parameters**

- `{ArrayBuffer | ArrayBufferView} input`
- `{string} format`
- `{object} [options]`

**Returns:** {Promise<Uint8Array>}
### Function: `detectCompression`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Detect self-identifying compression formats.

**Parameters**

- `{ArrayBuffer | ArrayBufferView} input`

**Returns:** {'GZIP'|'ZSTD'|null}
### Function: `detectDelimiter`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Detect a likely delimiter from the first CSV record.

**Parameters**

- `{string} text`
- `{string[]} candidates?`

**Returns:** {string}
### Function: `encodeJSON`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Serialize a value as JSON text.

**Parameters**

- `{unknown} value`
- `{object} [options]`

**Returns:** {string}
### Function: `encodeJSONBytes`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Serialize a value as UTF-8 JSON bytes.

**Parameters**

- `{unknown} value`
- `{object} [options]`

**Returns:** {Uint8Array}
### Function: `encodeText`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Encode a string as UTF-8 bytes.

**Parameters**

- `{string} value`
- `{object} [options]`

**Returns:** {Uint8Array}
### Function: `loadCSV`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Load CSV from a supported byte source.

**Parameters**

- `{unknown} source`
- `{object} [options]`

**Returns:** {Promise<Array<object | unknown[]>>}
### Function: `loadJSON`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Load JSON from a supported byte source.

**Parameters**

- `{unknown} source`
- `{object} [options]`

**Returns:** {Promise<unknown>}
### Function: `parseCSV`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Parse CSV text into rows or header-keyed records.

**Parameters**

- `{string} input`
- `{object} [options]`

**Returns:** {Array<object | unknown[]>}
### Function: `readBytes`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Read bytes from a URL, Response, Blob, stream or byte buffer.

**Parameters**

- `{unknown} source`
- `{object} [options]`

**Returns:** {Promise<Uint8Array>}
### Function: `readText`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Read and decode text from a supported byte source.

**Parameters**

- `{unknown} source`
- `{object} [options]`

**Returns:** {Promise<string>}
### Function: `saveCSV`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Serialize CSV as UTF-8 bytes.

**Parameters**

- `{Array<object | unknown[]>} data`
- `{object} [options]`

**Returns:** {Uint8Array}
### Function: `saveJSON`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Serialize JSON as UTF-8 bytes.

**Parameters**

- `{unknown} value`
- `{object} [options]`

**Returns:** {Uint8Array}
### Function: `streamBytes`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Yield byte chunks from a buffer, Blob, Response, ReadableStream or async iterable.

**Parameters**

- `{unknown} source`
- `{object} [options]`

**Returns:** {AsyncGenerator<Uint8Array>}
### Function: `stringifyCSV`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Serialize rows or records as CSV text.

**Parameters**

- `{Array<object | unknown[]>} data`
- `{object} [options]`

**Returns:** {string}
### Module: `util.io`

**Module:** `util.io`
**Source:** `src/util/io/index.cjs`

Portable serialization, CSV, byte I/O, archive and compression helpers.
### Module: `util.io`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Portable serialization, CSV and byte-oriented I/O helpers.
### Function: `writeBytes`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Copy an ArrayBuffer or view into a standalone Uint8Array.

**Parameters**

- `{ArrayBuffer | ArrayBufferView} value`

**Returns:** {Uint8Array}
### Function: `writeText`

**Module:** `util.io`
**Source:** `src/util/io/portable.cjs`

Encode text as UTF-8 bytes.

**Parameters**

- `{string} value`
- `{object} [options]`

**Returns:** {Uint8Array}
### Module: `util.io.gltf`

**Module:** `util.io.gltf`
**Source:** `src/util/io/gltf.cjs`

Cesium-compatible glTF parsing and transformation utilities.
### Class: `ComputeRegistry`

**Module:** `util.ml`
**Source:** `src/util/ml/compute.cjs`

Deterministic capability registry for pluggable numerical and ML kernels. It selects only explicitly compatible providers and never silently falls back after a backend execution error.
### Class: `Tensor`

**Module:** `util.ml`
**Source:** `src/util/ml/tensor.cjs`

ML-oriented tensor facade over CrossJS NDArray and NumericStorage. CPU is the only storage device in this initial contract; accelerators are selected by compute adapters and must not be implied by this metadata.
### Module: `util.ml`

**Module:** `util.ml`
**Source:** `src/util/ml/index.cjs`

Machine-learning math and tensor-layout utilities.
### Module: `util.nd-array`

**Module:** `util.nd-array`
**Source:** `src/util/nd-array.cjs`

Shared typed-array-backed N-dimensional numerical storage. Views share their backing buffer; copy() creates independent storage.
### Module: `util.number`

**Module:** `util.number`
**Source:** `src/util/number.cjs`

Standalone number utilities.
### Function: `matches`

**Module:** `util.object`
**Source:** `src/util/object.cjs`

Check whether an object has all own properties in a shallow pattern. Values are compared with Object.is.

**Parameters**

- `{unknown} value`
- `{object} pattern`

**Returns:** {boolean}
### Function: `prop`

**Module:** `util.object`
**Source:** `src/util/object.cjs`

Create a unary accessor for a property path.

**Parameters**

- `{string|number|symbol|Array} path`

**Returns:** {Function}
### Module: `util.object`

**Module:** `util.object`
**Source:** `src/util/object.cjs`

Standalone object utilities.
### Class: `PackedRTree`

**Module:** `util.packed-rtree`
**Source:** `src/util/packed-rtree.cjs`

Immutable Hilbert-packed R-tree for static two-dimensional bounding boxes. Bounds use [minX, minY, maxX, maxY].
### Module: `util.protobufjs`

**Module:** `util.protobufjs`
**Source:** `src/util/protobufjs.cjs`

ProtobufJS-compatible Protocol Buffers runtime exposed through CrossJS utilities.
### Class: `Quadtree`

**Module:** `util.quadtree`
**Source:** `src/util/quadtree.cjs`

A bounded two-dimensional point quadtree. Coordinates are finite numbers; bounds are [minX, minY, maxX, maxY].
### Module: `util.random`

**Module:** `util.random`
**Source:** `src/util/random.cjs`

Standalone random utilities.
### Class: `RTree`

**Module:** `util.rtree`
**Source:** `src/util/rtree.cjs`

Dynamic two-dimensional R-tree for axis-aligned bounding boxes. Bounds are [minX, minY, maxX, maxY]. Entries are immutable handles.
### Module: `util.storage`

**Module:** `util.storage`
**Source:** `src/util/storage.cjs`

Shared typed numerical memory with explicit copy, ownership and transfer semantics.
### Module: `util.string`

**Module:** `util.string`
**Source:** `src/util/string.cjs`

Standalone string utilities.
### Module: `util.table`

**Module:** `util.table`
**Source:** `src/util/table.cjs`

Column-oriented table composed of nullable numeric and primitive-value columns. Operations preserve column storage where a view is possible.
### Module: `util.table`

**Module:** `util.table`
**Source:** `src/util/table.cjs`

Export Arrow-compatible primitive array buffers. This is not Arrow IPC or the C Data Interface. Numeric contiguous columns can be exposed as borrowed views; other layouts are materialized.

### Module: `util.table`

**Module:** `util.table`
**Source:** `src/util/table.cjs`

Import the supported primitive subset of the CrossJS Arrow buffer-table representation.
### Function: `debounce`

**Module:** `util.timing`
**Source:** `src/util/timing.cjs`

Debounce calls until wait milliseconds have elapsed since the last call. The latest call's receiver and arguments are used. cancel() clears pending work.
### Function: `deferred`

**Module:** `util.timing`
**Source:** `src/util/timing.cjs`

Create a promise together with externally controlled, idempotent settlement functions.
### Function: `throttle`

**Module:** `util.timing`
**Source:** `src/util/timing.cjs`

Throttle calls with configurable leading/trailing execution. The latest pending call is retained. The returned function exposes cancel(), flush() and pending().

**Parameters**

- `{Function} fn Function to invoke.`
- `{number} [wait=0] Minimum interval between invocations.`
- `{{leading?:boolean,trailing?:boolean}} [options] Execution-edge options; both default to true.`

**Returns:** {Function} A throttled function with cancel, flush and pending methods.
### Function: `withTimeout`

**Module:** `util.timing`
**Source:** `src/util/timing.cjs`

Reject after ms or when aborted. The underlying promise is not cancelled.

**Parameters**

- `{PromiseLike<unknown>|unknown} value`
- `{number} ms`
- `{{signal?:AbortSignal,message?:string}} [options]`
### Module: `util.traits`

**Module:** `util.traits`
**Source:** `src/util/traits.cjs`

Lightweight structural traits for JavaScript objects. A trait describes required methods/properties and optional default methods. Unlike Rust traits, conformance is checked at runtime and implementations are attached to individual objects or prototypes.
### Function: `createDawnGPU`

**Module:** `util.webgpu`
**Source:** `src/util/webgpu.cjs`

Install and return a Dawn-backed GPU provider on a target.

**Parameters**

- `{object} [target]`
- `{string[]} [options]`
- `{(specifier:string)=>Promise<any>} [importer]`
- `{object} [loadedDawn]`

**Returns:** {Promise<GPU|null>}
### Function: `getWebGPU`

**Module:** `util.webgpu`
**Source:** `src/util/webgpu.cjs`

Resolve a target's WebGPU provider.

**Parameters**

- `{object} [target]`

**Returns:** {GPU|null}
### Function: `loadDawn`

**Module:** `util.webgpu`
**Source:** `src/util/webgpu.cjs`

Lazily load the vendored Dawn/WebGPU Node wrapper and its host-native binary.

**Parameters**

- `{(specifier:string)=>Promise<any>} [importer]`

**Returns:** {Promise<object|null>}
### Function: `requestGPUAdapter`

**Module:** `util.webgpu`
**Source:** `src/util/webgpu.cjs`

Request a compatible GPU adapter.

**Parameters**

- `{GPU|object} [gpuOrTarget]`
- `{GPURequestAdapterOptions} [options]`

**Returns:** {Promise<GPUAdapter>}
### Function: `requestGPUDevice`

**Module:** `util.webgpu`
**Source:** `src/util/webgpu.cjs`

Request a device from a GPU adapter.

**Parameters**

- `{GPUAdapter} adapter`
- `{GPUDeviceDescriptor} [descriptor]`

**Returns:** {Promise<GPUDevice>}
### Module: `util.webgpu`

**Module:** `util.webgpu`
**Source:** `src/util/webgpu.cjs`

Shared WebGPU capability and device helpers. Platform-specific bindings are loaded lazily by adapters.
### Function: `webGPUAvailable`

**Module:** `util.webgpu`
**Source:** `src/util/webgpu.cjs`

Check whether a target exposes navigator.gpu.

**Parameters**

- `{object} [target]`

**Returns:** {boolean}
### Function: `all`

**Module:** `util.when`
**Source:** `src/util/when.cjs`

Resolve when every item in an iterable fulfills.

**Parameters**

- `{Iterable<unknown>} values Input values or promises.`

**Returns:** {Promise<unknown[]>} Fulfilled values in input order.
### Function: `any`

**Module:** `util.when`
**Source:** `src/util/when.cjs`

Resolve with the first fulfilled input, rejecting only if all inputs reject.

**Parameters**

- `{Iterable<unknown>} values Input values or promises.`

**Returns:** {Promise<unknown>} First fulfilled value.
### Function: `defer`

**Module:** `util.when`
**Source:** `src/util/when.cjs`

Create an externally controlled promise capability.

**Returns:** {object} Promise capability with promise, resolve, reject and settled.
### Function: `isPromiseLike`

**Module:** `util.when`
**Source:** `src/util/when.cjs`

Test whether a value has a callable then method.

**Parameters**

- `{unknown} value Candidate value.`

**Returns:** {boolean} Whether the value is thenable.
### Function: `join`

**Module:** `util.when`
**Source:** `src/util/when.cjs`

Resolve all supplied values as an ordered tuple-like array.

**Parameters**

- `{...unknown} values Values or promises to join.`

**Returns:** {Promise<unknown[]>} Fulfilled values in argument order.
### Function: `map`

**Module:** `util.when`
**Source:** `src/util/when.cjs`

Map an iterable with an asynchronous mapper while preserving input order.

**Parameters**

- `{Iterable<unknown>} values Input values or promises.`
- `{Function} mapper Asynchronous or synchronous mapper.`

**Returns:** {Promise<unknown[]>} Mapped values in input order.
### Function: `reduce`

**Module:** `util.when`
**Source:** `src/util/when.cjs`

Reduce an iterable sequentially; reducer results may be promises.

**Parameters**

- `{Iterable<unknown>} values Input values or promises.`
- `{Function} reducer Sequential reducer.`
- `{unknown} initial Initial accumulator.`

**Returns:** {Promise<unknown>} Final accumulator.
### Function: `reject`

**Module:** `util.when`
**Source:** `src/util/when.cjs`

Create a rejected native promise.

**Parameters**

- `{unknown} reason Rejection reason.`

**Returns:** {Promise<never>} A rejected native promise.
### Function: `resolve`

**Module:** `util.when`
**Source:** `src/util/when.cjs`

Resolve a value or thenable with the native Promise constructor.

**Parameters**

- `{unknown|PromiseLike<unknown>} value Value to assimilate.`

**Returns:** {Promise<unknown>} A native promise.
### Function: `settle`

**Module:** `util.when`
**Source:** `src/util/when.cjs`

Wait for every input to settle, returning native allSettled result records.

**Parameters**

- `{Iterable<unknown>} values Input values or promises.`

**Returns:** {Promise<PromiseSettledResult<unknown>[]>} Native allSettled result records.
### Function: `some`

**Module:** `util.when`
**Source:** `src/util/when.cjs`

Resolve with the first count fulfilled values, or reject when that count is impossible.

**Parameters**

- `{Iterable<unknown>} values Input values or promises.`
- `{number} [count=1] Number of fulfilled values required.`

**Returns:** {Promise<unknown[]>} First requested number of fulfilled values, in input order.
### Function: `when`

**Module:** `util.when`
**Source:** `src/util/when.cjs`

Interoperate with values and promises using native Promise assimilation.

**Parameters**

- `{unknown|PromiseLike<unknown>} value Value or thenable to observe.`
- `{Function} [fulfilled] Fulfillment handler.`
- `{Function} [rejected] Rejection handler.`

**Returns:** {Promise<unknown>} A native promise for the assimilated value or handler result.
