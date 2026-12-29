# Vendored TensorFlow.js utilities

Unmodified files from [TensorFlow.js](https://github.com/tensorflow/tfjs) `tfjs-core/src`
at commit 9f67a8b1fd07e0c63fc01e8901143002b44d6146 (Apache-2.0, see `LICENSE`):
shape, stride, broadcasting, axis, dtype and layout helpers. No ops, backends or models.

`npm run generate` builds `src/util/tensor.cjs` and `tensor.mjs` from these files
with `scripts/build-util-vendor.cjs`, which chooses what is exported.
