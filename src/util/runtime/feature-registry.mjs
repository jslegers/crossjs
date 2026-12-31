const registry = {
  "es.array.at": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/array-at.cjs",
    "esm": "../../es/array-at.mjs",
    "globals": [],
    "native": "Array.prototype.at",
    "root": true
  },
  "es.object.hasOwn": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/object-has-own.cjs",
    "esm": "../../es/object-has-own.mjs",
    "globals": [],
    "native": "Object.hasOwn",
    "root": true
  },
  "es.string.replaceAll": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/string-replace-all.cjs",
    "esm": "../../es/string-replace-all.mjs",
    "globals": [],
    "native": "String.prototype.replaceAll",
    "root": true
  },
  "es.promise.withResolvers": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/promise-with-resolvers.cjs",
    "esm": "../../es/promise-with-resolvers.mjs",
    "globals": [],
    "native": "Promise.withResolvers",
    "root": true
  },
  "es.array.toReversed": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/array-to-reversed.cjs",
    "esm": "../../es/array-to-reversed.mjs",
    "globals": [],
    "native": "Array.prototype.toReversed",
    "root": true
  },
  "es.array.toSorted": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/array-to-sorted.cjs",
    "esm": "../../es/array-to-sorted.mjs",
    "globals": [],
    "native": "Array.prototype.toSorted",
    "root": true
  },
  "es.array.toSpliced": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/array-to-spliced.cjs",
    "esm": "../../es/array-to-spliced.mjs",
    "globals": [],
    "native": "Array.prototype.toSpliced",
    "root": true
  },
  "es.array.with": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/array-with.cjs",
    "esm": "../../es/array-with.mjs",
    "globals": [],
    "native": "Array.prototype.with",
    "root": true
  },
  "es.object.groupBy": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/object-group-by.cjs",
    "esm": "../../es/object-group-by.mjs",
    "globals": [],
    "native": "Object.groupBy",
    "root": true
  },
  "es.map.groupBy": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/map-group-by.cjs",
    "esm": "../../es/map-group-by.mjs",
    "globals": [],
    "native": "Map.groupBy",
    "root": true
  },
  "es.promise.try": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/promise-try.cjs",
    "esm": "../../es/promise-try.mjs",
    "globals": [],
    "native": "Promise.try",
    "root": true
  },
  "es.array.classic": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/array-classic.cjs",
    "esm": "../../es/array-classic.mjs",
    "globals": [],
    "root": true,
    "native": [
      "Array.prototype.forEach",
      "Array.prototype.map",
      "Array.prototype.some",
      "Array.prototype.every",
      "Array.prototype.indexOf",
      "Array.prototype.lastIndexOf",
      "Array.prototype.reduce",
      "Array.prototype.reduceRight",
      "Array.prototype.find",
      "Array.prototype.findIndex",
      "Array.from",
      "Array.of",
      "Array.isArray"
    ]
  },
  "es.object.classic": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/object-classic.cjs",
    "esm": "../../es/object-classic.mjs",
    "globals": [],
    "root": true,
    "native": [
      "Object.assign",
      "Object.is",
      "Object.keys",
      "Object.values",
      "Object.entries"
    ]
  },
  "es.number.math": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/number-math.cjs",
    "esm": "../../es/number-math.mjs",
    "globals": [],
    "root": true,
    "native": [
      "Number.isNaN",
      "Number.isFinite",
      "Number.isInteger",
      "Number.isSafeInteger",
      "Math.acosh",
      "Math.asinh",
      "Math.atanh",
      "Math.cosh",
      "Math.sinh",
      "Math.tanh",
      "Math.expm1",
      "Math.log1p",
      "Math.sign",
      "Math.trunc",
      "Math.imul",
      "Math.log2",
      "Math.log10",
      "Math.cbrt",
      "Math.clz32",
      "Math.fround",
      "Math.hypot"
    ]
  },
  "es.string.classic": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/string-classic.cjs",
    "esm": "../../es/string-classic.mjs",
    "globals": [],
    "root": true,
    "native": [
      "String.fromCodePoint",
      "String.prototype.codePointAt",
      "String.prototype.trim",
      "String.prototype.trimStart",
      "String.prototype.trimEnd",
      "String.prototype.startsWith",
      "String.prototype.endsWith",
      "String.prototype.includes",
      "String.prototype.repeat"
    ]
  },
  "es.function.bind": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/function-bind.cjs",
    "esm": "../../es/function-bind.mjs",
    "globals": [],
    "native": "Function.prototype.bind",
    "root": true
  },
  "es.core-js": {
    "domain": "es",
    "status": "implemented",
    "cjs": "./es/core-js.cjs",
    "esm": "../../es/core-js.mjs",
    "globals": [],
    "installer": "core-js",
    "root": true,
    "native": "__core-js_shared__"
  },
  "node.stream": {
    "domain": "node",
    "status": "implemented",
    "cjs": "./node/stream.cjs",
    "esm": "../../node/stream.mjs",
    "globals": [
      "Stream",
      "Readable",
      "Writable",
      "Duplex",
      "Transform",
      "PassThrough"
    ],
    "installer": "node-stream",
    "root": true
  },
  "node.process": {
    "domain": "node",
    "status": "implemented",
    "cjs": "./node/process.cjs",
    "esm": "../../node/process.mjs",
    "globals": [
      "process"
    ],
    "installer": "node-process",
    "root": true
  },
  "node.util": {
    "domain": "node",
    "status": "implemented",
    "cjs": "./node/util.cjs",
    "esm": "../../node/util.mjs",
    "globals": [],
    "root": true
  },
  "node.os": {
    "domain": "node",
    "status": "implemented",
    "cjs": "./node/os.cjs",
    "esm": "../../node/os.mjs",
    "globals": [],
    "root": true
  },
  "node.string-decoder": {
    "domain": "node",
    "status": "implemented",
    "cjs": "./node/string-decoder.cjs",
    "esm": "../../node/string-decoder.mjs",
    "globals": [],
    "root": true
  },
  "node.events": {
    "domain": "node",
    "status": "implemented",
    "cjs": "./node/events.cjs",
    "esm": "../../node/events.mjs",
    "globals": [
      "EventEmitter"
    ],
    "installer": "node-events",
    "root": true
  },
  "node.buffer": {
    "domain": "node",
    "status": "implemented",
    "cjs": "./node/buffer.cjs",
    "esm": "../../node/buffer.mjs",
    "globals": [
      "Buffer"
    ],
    "installer": "node-buffer",
    "root": true
  },
  "node.path": {
    "domain": "node",
    "status": "implemented",
    "cjs": "./node/path.cjs",
    "esm": "../../node/path.mjs",
    "globals": [
      "path"
    ],
    "installer": "node-path",
    "root": true
  },
  "node.timers": {
    "domain": "node",
    "status": "implemented",
    "cjs": "./node/timers.cjs",
    "esm": "../../node/timers.mjs",
    "globals": [
      "setImmediate",
      "clearImmediate"
    ],
    "installer": "node-timers",
    "root": true
  },
  "web.text-encoding": {
    "domain": "web",
    "status": "implemented",
    "cjs": "./web/polyfills/text-encoding.cjs",
    "esm": "../../web/polyfills/text-encoding.mjs",
    "globals": [
      "TextEncoder",
      "TextDecoder"
    ],
    "root": true
  },
  "web.abort-controller": {
    "domain": "web",
    "status": "implemented",
    "cjs": "./web/polyfills/abort-controller.cjs",
    "esm": "../../web/polyfills/abort-controller.mjs",
    "globals": [
      "AbortController",
      "AbortSignal"
    ],
    "root": true
  },
  "web.url": {
    "domain": "web",
    "status": "implemented",
    "cjs": "./web/polyfills/url.cjs",
    "esm": "../../web/polyfills/url.mjs",
    "globals": [
      "URL",
      "URLSearchParams"
    ],
    "root": true
  },
  "web.streams": {
    "domain": "web",
    "status": "implemented",
    "cjs": "./web/polyfills/streams.cjs",
    "esm": "../../web/polyfills/streams.mjs",
    "globals": [
      "ReadableStream",
      "WritableStream",
      "TransformStream"
    ],
    "root": true
  },
  "web.fetch": {
    "domain": "web",
    "status": "implemented",
    "cjs": "./web/polyfills/fetch.cjs",
    "esm": "../../web/polyfills/fetch.mjs",
    "globals": [
      "fetch",
      "Headers",
      "Request",
      "Response"
    ],
    "root": true
  },
  "web.blob": {
    "domain": "web",
    "status": "implemented",
    "cjs": "./web/polyfills/blob.cjs",
    "esm": "../../web/polyfills/blob.mjs",
    "globals": [
      "Blob",
      "File"
    ],
    "root": true
  },
  "web.form-data": {
    "domain": "web",
    "status": "implemented",
    "cjs": "./web/polyfills/form-data.cjs",
    "esm": "../../web/polyfills/form-data.mjs",
    "globals": [
      "FormData"
    ],
    "root": true
  },
  "web.all": {
    "domain": "web",
    "status": "implemented",
    "cjs": "./web/index.cjs",
    "esm": "../../web/index.mjs",
    "globals": [],
    "installer": "web-all",
    "root": true
  },
  "web.core": {
    "domain": "web",
    "status": "implemented",
    "cjs": "./web/index.cjs",
    "esm": "../../web/index.mjs",
    "globals": [],
    "installer": "web-core",
    "root": true
  },
  "web.dom": {
    "domain": "web",
    "status": "implemented",
    "cjs": "./web/index.cjs",
    "esm": "../../web/index.mjs",
    "globals": [],
    "installer": "web-dom",
    "root": true
  },
  "runtime.crypto": {
    "domain": "runtime",
    "status": "implemented",
    "cjs": "./util/runtime/crypto.cjs",
    "esm": "./crypto.mjs",
    "globals": []
  },
  "runtime.compression": {
    "domain": "runtime",
    "status": "implemented",
    "cjs": "./util/runtime/compression.cjs",
    "esm": "./compression.mjs",
    "globals": []
  },
  "runtime.virtual-fs": {
    "domain": "runtime",
    "status": "implemented",
    "cjs": "./util/runtime/virtual-fs.cjs",
    "esm": "./virtual-fs.mjs",
    "globals": []
  },
  "runtime.worker": {
    "domain": "runtime",
    "status": "implemented",
    "cjs": "./util/runtime/worker.cjs",
    "esm": "./worker.mjs",
    "globals": []
  },
  "web.webgpu": {
    "domain": "web",
    "status": "planned",
    "globals": []
  },
  "web.service-worker": {
    "domain": "web",
    "status": "planned",
    "globals": []
  },
  "node.native-addon": {
    "domain": "node",
    "status": "out-of-scope",
    "globals": []
  },
  "runtime.untrusted-eval": {
    "domain": "runtime",
    "status": "out-of-scope",
    "globals": []
  },
  "node.crypto": {
    "domain": "node",
    "status": "implemented",
    "cjs": "./node/crypto.cjs",
    "esm": "../../node/crypto.mjs",
    "globals": [],
    "root": false
  }
};
for (const entry of Object.values(registry)) { if (entry.globals) Object.freeze(entry.globals); if (Array.isArray(entry.native)) Object.freeze(entry.native); Object.freeze(entry); }
Object.freeze(registry);
export { registry };
export default registry;
