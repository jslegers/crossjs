# js-pytorch upstream staging snapshot

- Upstream: https://github.com/eduardoleao052/js-pytorch
- Upstream package version: 0.7.2
- License: MIT; see ./LICENSE.
- Status: staged for review; not a public CrossJS API.
- Dependencies: none installed by CrossJS for this snapshot.
- Provenance: tag `v0.7.2` resolves to commit `7a3212f17eebb9eac6ccaa42a7cb7b88c4538ac0`; staged source files and LICENSE match upstream Git blob IDs.
- README status: this is a curated CrossJS staging note; the upstream README is not included.

The source is retained here as an upstream reference. Do not edit these files to implement CrossJS-specific behavior; create adapted modules under `src/util/` and retain the upstream snapshot for provenance.

## Integration constraints

1. Upstream declares `@eduardoleao052/gpu@2.19.0`. Do not install it. CrossJS already internalizes GPU.js 2.24.2 under `src/util/gpu/vendor.js`, exposed through the lazy `loadGPUJS()` function in `src/util/gpu.cjs`.
2. The tensor source currently uses a dynamic CommonJS `require('@eduardoleao052/gpu')` in the matrix-multiplication path. Replace this only in the CrossJS adaptation with the existing CrossJS loader; do not make GPU initialization eager.
3. Upstream `layers.ts` imports Node's `fs` for model save/load. Keep persistence in a Node-only adapter and keep the tensor, autograd and layer code portable.
4. The upstream implementation uses nested JavaScript arrays. Evaluate typed-array storage, shape/stride metadata, views and broadcasting before making it the canonical numerical storage engine. Avoid maintaining two competing tensor/array representations.
5. Treat upstream behavior as a candidate, not as a correctness guarantee. CrossJS needs its own tests for gradients, broadcasting, reductions, matrix multiplication, serialization, deterministic CPU fallback, GPU.js parity and CJS/ESM/browser/Node imports.
