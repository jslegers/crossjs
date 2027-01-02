# Upstream inspiration and attribution

CrossJS independently implements utility APIs informed by public concepts and API designs; no upstream implementation source is copied.

- [futil-js](https://github.com/smartprocure/futil-js) — MIT; functional composition, async flow and collection helpers.
- [Lodash](https://lodash.com/) — MIT; modular collection, object, string, number and function utility design.
- [date-fns](https://github.com/date-fns/date-fns) — MIT; immutable native-Date arithmetic and interval API design.
- [Radash](https://github.com/sodiray/radash) — MIT; typed array, object, string, number and async helper concepts.
- [nano-id](https://github.com/zelark/nano-id) — MIT; cryptographically secure URL-friendly ID generation and custom alphabets.

- [pymath2](https://github.com/jslegers/pymath2) — MIT; bounded LRU caching, structured error classes, deferred promises and timing helper API concepts.
- [Pareto.js](https://github.com/concretesolutions/pareto.js) — MIT; small functional helpers such as currying, flattening, property accessors and predicate matching.

- [protobuf.js](https://github.com/protobufjs/protobuf.js) — BSD-3-Clause; the public runtime, reflection, parser, generated-code helpers and extension sources are internalized under `src/util/protobufjs/upstream/`. The upstream license is retained at `src/util/protobufjs/upstream/LICENSE`.
- [long.js](https://github.com/dcodeIO/long.js) — Apache-2.0; the compatible 64-bit integer runtime required by protobuf.js is internalized as `src/util/protobufjs/upstream/long.cjs`. Its license is retained alongside the source.

These references do not imply endorsement or affiliation.

- [Hugging Face Transformers.js](https://github.com/huggingface/transformers.js) — Apache-2.0; selected math, audio and deterministic random helpers are retained as first-party build inputs under `src/util/{math,audio,random}.js`. The upstream licence is preserved at `src/util/licenses/transformers-apache-2.0.txt`.
- [TensorFlow.js](https://github.com/tensorflow/tfjs) — Apache-2.0; selected shape, stride, broadcasting, axis, dtype and layout helpers are maintained as first-party sources under `src/util/ml/transformers/`. The upstream licence is preserved at `src/util/licenses/tfjs-apache-2.0.txt`.


## GPU.js

- Upstream: [gpujs/gpu.js](https://github.com/gpujs/gpu.js)
- Version/tag: `2.24.2`
- Commit: `f432419abe138b0900aad3631e1a59a89092adce`
- Internalized file: `src/util/gpu/vendor.js`
- Upstream source: `dist/gpu-browser.min.js`
- Exact Git blob match: `6955be49395a0720acc50e0b4f487ea511303346`
- License: MIT; full notice retained at `src/util/licenses/gpujs-MIT.txt`
- Machine-readable pin: `src/util/gpu/UPSTREAM.json`
