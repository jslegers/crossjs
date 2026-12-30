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
| `node.crypto` | node | planned | not-implemented |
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
| `web.fetch` | web | partial | native-api |
| `web.events` | web | implemented | native-api |
| `web.form-data` | web | partial | native-api |
| `web.indexeddb` | web | partial | native-api |
| `web.streams` | web | partial | native-api |
| `web.structured-clone` | web | partial | native-api |
| `web.text-encoding` | web | partial | native-api |
| `web.url` | web | partial | native-api |
| `web.webgpu` | web | partial | native-api |
| `web.webrtc` | web | partial | native-api |

Detection describes native capability probing, not standards conformance. Node entries require a detected Node runtime; `es.core-js` checks its bundle marker; planned entries have no detector.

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
- `Event`
- `EventTarget`
- `CustomEvent`
- `defineCustomEventTarget`
- `defineEventAttribute`
- `getEventAttributeValue`
- `setEventAttributeValue`
- `createEventTarget`
- `createEvent`
- `eventTargetSupport`
- `installEventTarget`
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
