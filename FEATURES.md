# Feature registry

| Feature | Domain | Status | Detection |
|---|---|---|---|
| `es.array.at` | ecmascript | implemented | native-api |
| `es.array.classic` | ecmascript | partial | native-api |
| `es.array.toReversed` | ecmascript | implemented | native-api |
| `es.array.toSorted` | ecmascript | implemented | native-api |
| `es.array.toSpliced` | ecmascript | implemented | native-api |
| `es.array.with` | ecmascript | implemented | native-api |
| `es.core-js` | ecmascript | implemented | bundle-marker |
| `es.function.bind` | ecmascript | partial | native-api |
| `es.iterator-helpers` | ecmascript | partial | native-api |
| `es.iterator.chunks` | ecmascript | planned | not-implemented |
| `es.iterator.includes` | ecmascript | planned | not-implemented |
| `es.iterator.join` | ecmascript | planned | not-implemented |
| `es.iterator.windows` | ecmascript | planned | not-implemented |
| `es.map.groupBy` | ecmascript | implemented | native-api |
| `es.number.math` | ecmascript | partial | native-api |
| `es.object.classic` | ecmascript | partial | native-api |
| `es.object.groupBy` | ecmascript | implemented | native-api |
| `es.object.hasOwn` | ecmascript | implemented | native-api |
| `es.promise.try` | ecmascript | implemented | native-api |
| `es.promise.withResolvers` | ecmascript | implemented | native-api |
| `es.string.classic` | ecmascript | partial | native-api |
| `es.string.replaceAll` | ecmascript | implemented | native-api |
| `node.assert` | node | partial | node-runtime |
| `node.buffer` | node | partial | node-runtime |
| `node.crypto` | node | partial | node-runtime |
| `node.diagnostics-channel` | node | partial | node-runtime |
| `node.events` | node | partial | node-runtime |
| `node.os` | node | partial | node-runtime |
| `node.path` | node | partial | node-runtime |
| `node.process` | node | partial | node-runtime |
| `node.querystring` | node | partial | node-runtime |
| `node.readline` | node | partial | node-runtime |
| `node.stream` | node | partial | node-runtime |
| `node.string-decoder` | node | partial | node-runtime |
| `node.timers` | node | partial | node-runtime |
| `node.util` | node | partial | node-runtime |
| `web.abort-controller` | web | partial | native-api |
| `web.all` | web | implemented | native-api |
| `web.blob` | web | partial | native-api |
| `web.canvas` | web | partial | native-api |
| `web.core` | web | implemented | native-api |
| `web.dom` | web | implemented | native-api |
| `web.dom-realtime` | web | partial | native-api |
| `web.events` | web | implemented | native-api |
| `web.fetch` | web | partial | native-api |
| `web.form-data` | web | partial | native-api |
| `web.indexeddb` | web | partial | native-api |
| `web.streams` | web | partial | native-api |
| `web.structured-clone` | web | partial | native-api |
| `web.text-encoding` | web | partial | native-api |
| `web.url` | web | partial | native-api |
| `web.webgpu` | web | partial | native-api |
| `web.webrtc` | web | partial | native-api |

Detection describes native capability probing, not standards conformance. Node entries require a detected Node runtime; `es.core-js` checks its bundle marker; planned entries have no detector.

## ECMAScript standards mapping

Each entry links its edition, normative specification clause, maintained CommonJS implementation and (where currently exercised) pinned Test262 directory. Grouped legacy modules intentionally remain marked partial; the mapping does not imply full edition coverage.

| Feature | Edition | Normative reference | Implementation | Test262 |
|---|---|---|---|---|
| `es.array.at` | ES2022 | [specification](https://tc39.es/ecma262/#sec-array.prototype.at) | `src/es/array-at.cjs` | [`built-ins/Array/prototype/at`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Array/prototype/at) |
| `es.array.classic` | ES2015 | [specification](https://tc39.es/ecma262/#sec-indexed-collections) | `src/es/array-classic.cjs` | — |
| `es.array.toReversed` | ES2023 | [specification](https://tc39.es/ecma262/#sec-array.prototype.toreversed) | `src/es/array-to-reversed.cjs` | [`built-ins/Array/prototype/toReversed`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Array/prototype/toReversed) |
| `es.array.toSorted` | ES2023 | [specification](https://tc39.es/ecma262/#sec-array.prototype.tosorted) | `src/es/array-to-sorted.cjs` | [`built-ins/Array/prototype/toSorted`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Array/prototype/toSorted) |
| `es.array.toSpliced` | ES2023 | [specification](https://tc39.es/ecma262/#sec-array.prototype.tospliced) | `src/es/array-to-spliced.cjs` | [`built-ins/Array/prototype/toSpliced`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Array/prototype/toSpliced) |
| `es.array.with` | ES2023 | [specification](https://tc39.es/ecma262/#sec-array.prototype.with) | `src/es/array-with.cjs` | [`built-ins/Array/prototype/with`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Array/prototype/with) |
| `es.core-js` | multiple | [specification](https://github.com/zloirock/core-js) | `src/es/core-js.cjs` | — |
| `es.function.bind` | ES5.1 | [specification](https://tc39.es/ecma262/#sec-15.3.4.5) | `src/es/function-bind.cjs` | — |
| `es.iterator-helpers` | ES2025 | [specification](https://tc39.es/ecma262/#sec-iterator-helpers) | `src/es/iterator-helpers.cjs` | — |
| `es.iterator.chunks` | ES2027 | [specification](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-iterator.prototype.chunks) | `undefined` | [`built-ins/Iterator/prototype/chunks`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Iterator/prototype/chunks) |
| `es.iterator.includes` | ES2027 | [specification](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-iterator.prototype.includes) | `undefined` | [`built-ins/Iterator/prototype/includes`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Iterator/prototype/includes) |
| `es.iterator.join` | ES2027 | [specification](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-iterator.prototype.join) | `undefined` | [`built-ins/Iterator/prototype/join`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Iterator/prototype/join) |
| `es.iterator.windows` | ES2027 | [specification](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-iterator.prototype.windows) | `undefined` | [`built-ins/Iterator/prototype/windows`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Iterator/prototype/windows) |
| `es.map.groupBy` | ES2024 | [specification](https://tc39.es/ecma262/#sec-map.groupby) | `src/es/map-group-by.cjs` | [`built-ins/Map/groupBy`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Map/groupBy) |
| `es.number.math` | ES2015 | [specification](https://tc39.es/ecma262/#sec-number-objects) | `src/es/number-math.cjs` | — |
| `es.object.classic` | ES5.1, ES2015, ES2017 | [specification](https://tc39.es/ecma262/#sec-properties-of-the-object-constructor) | `src/es/object-classic.cjs` | — |
| `es.object.groupBy` | ES2024 | [specification](https://tc39.es/ecma262/#sec-object.groupby) | `src/es/object-group-by.cjs` | [`built-ins/Object/groupBy`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Object/groupBy) |
| `es.object.hasOwn` | ES2022 | [specification](https://tc39.es/ecma262/#sec-object.hasown) | `src/es/object-has-own.cjs` | [`built-ins/Object/hasOwn`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Object/hasOwn) |
| `es.promise.try` | ES2025 | [specification](https://tc39.es/ecma262/#sec-promise.try) | `src/es/promise-try.cjs` | [`built-ins/Promise/try`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Promise/try) |
| `es.promise.withResolvers` | ES2024 | [specification](https://tc39.es/ecma262/#sec-promise.withresolvers) | `src/es/promise-with-resolvers.cjs` | [`built-ins/Promise/withResolvers`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/Promise/withResolvers) |
| `es.string.classic` | ES5.1, ES2015, ES2019 | [specification](https://tc39.es/ecma262/#sec-text-processing) | `src/es/string-classic.cjs` | — |
| `es.string.replaceAll` | ES2021 | [specification](https://tc39.es/ecma262/#sec-string.prototype.replaceall) | `src/es/string-replace-all.cjs` | [`built-ins/String/prototype/replaceAll`](https://github.com/tc39/test262/tree/3bdf15a6e251c469fea90cc613486b84272785a7/built-ins/String/prototype/replaceAll) |

## Integrated Web API surface

- `installAll`
- `featureReport`
- `ensurePlatform`
- `platformMatrix`
- `resolveHttpFetch`
- `resolveWebSocket`
- `resolveWebGpu`
- `webGLSupport`
- `loadHeadlessGL`
- `resolveWebGL`
- `createWebGLContext`
- `destroyWebGLContext`
- `probeWebGL`
- `resolveWasmEngine`
- `createWasiContext`
- `runWasiModule`
- `createFormData`
- `createBlob`
- `createFile`
- `createFileReader`
- `createURLPatternFull`
- `createBroadcastChannel`
- `createLocks`
- `createXMLHttpRequest`
- `createEventSource`
- `createDocument`
- `parseHTML`
- `createMessageChannel`
- `installMinimalStreams`
- `installDomMin`
- `realDOMSupport`
- `loadRealDOM`
- `installRealDOM`
- `getRealDOM`
- `destroyRealDOM`
- `loadVendoredUndici`
- `webGpuSupport`
- `wasmtimeSupport`
- `webCryptoSupport`
- `createWebCryptoAdapter`
- `getCrypto`
- `ensureWebCrypto`
- `tryLoadDawn`
- `createNodeWorker`
- `createFileStorage`
- `createIndexedDB`
- `getWebRTC`
- `webRTCAvailable`
- `resolveWebRTC`
- `installWebRTC`
- `createPeerConnection`
- `createCustomElementRegistry`
- `attachShadow`
- `btoaPolyfill`
- `atobPolyfill`
- `createPerformance`
- `installAnimationFrame`
- `createDOMParser`
- `installDOMParser`

The Web symbols above are public API entry points, not a claim of full standards conformance. See src/web/docs/COMPATIBILITY.md and the README for limits.

## External ecosystem API targets

- **LuciadRIA:** complete public JavaScript/TypeScript API compatibility is a planned target, tracked separately from the ES/Node/Web feature registry. No Luciad-specific implementation is currently shipped. See [LuciadRIA API compatibility](docs/LUCIAD-API-COMPATIBILITY.md).
