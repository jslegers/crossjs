# Feature registry

| Feature | Domain | Status |
|---|---|---|
| `es.array.at` | ecmascript | implemented |
| `es.array.classic` | ecmascript | partial |
| `es.array.toReversed` | ecmascript | implemented |
| `es.array.toSorted` | ecmascript | implemented |
| `es.array.toSpliced` | ecmascript | implemented |
| `es.array.with` | ecmascript | implemented |
| `es.core-js` | ecmascript | implemented |
| `es.function.bind` | ecmascript | partial |
| `es.iterator-helpers` | ecmascript | partial |
| `es.map.groupBy` | ecmascript | implemented |
| `es.number.math` | ecmascript | partial |
| `es.object.classic` | ecmascript | partial |
| `es.object.groupBy` | ecmascript | implemented |
| `es.object.hasOwn` | ecmascript | implemented |
| `es.promise.try` | ecmascript | implemented |
| `es.promise.withResolvers` | ecmascript | implemented |
| `es.string.classic` | ecmascript | partial |
| `es.string.replaceAll` | ecmascript | implemented |
| `node.assert` | node | partial |
| `node.buffer` | node | partial |
| `node.crypto` | node | planned |
| `node.diagnostics-channel` | node | partial |
| `node.events` | node | partial |
| `node.os` | node | partial |
| `node.path` | node | partial |
| `node.process` | node | partial |
| `node.querystring` | node | partial |
| `node.readline` | node | partial |
| `node.stream` | node | partial |
| `node.string-decoder` | node | partial |
| `node.timers` | node | partial |
| `node.util` | node | partial |
| `web.abort-controller` | web | partial |
| `web.blob` | web | partial |
| `web.fetch` | web | partial |
| `web.form-data` | web | partial |
| `web.streams` | web | partial |
| `web.structured-clone` | web | partial |
| `web.text-encoding` | web | partial |
| `web.url` | web | partial |

## Integrated Web API surface

- `installAll`
- `featureReport`
- `ensurePlatform`
- `platformMatrix`
- `resolveHttpFetch`
- `resolveWebSocket`
- `resolveWebGpu`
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
- `loadVendoredUndici`
- `webGpuSupport`
- `wasmtimeSupport`
- `webCryptoSupport`
- `tryLoadDawn`
- `createNodeWorker`
- `createFileStorage`
- `createCustomElementRegistry`
- `attachShadow`
- `btoaPolyfill`
- `atobPolyfill`
- `createPerformance`
- `installAnimationFrame`
- `createDOMParser`
- `installDOMParser`

The Web symbols above are public API entry points, not a claim of full standards conformance. See src/web/docs/COMPATIBILITY.md and the README for limits.

## Feature groups

- `es`: realm-aware ECMAScript installers (excludes the global-only `es.core-js` bundle).
- `node`: Node compatibility installers.
- `web`: Web API compatibility installers.
- `all`: the three groups above; does not implicitly include `es.core-js`.

Groups are opt-in through `install({ groups })` or `installGroup(name)`. Individual installers are exposed through `featureInstallers` / `polyfills` and package subpaths.
