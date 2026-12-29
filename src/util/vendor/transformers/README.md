# Vendored Transformers.js utilities

Unmodified files from [Transformers.js](https://github.com/huggingface/transformers.js)
`packages/transformers/src/utils` at commit b29f6cbda02d484c65d5bd4c9603f8c5bbc16867
(Apache-2.0, see `LICENSE`). No models, pipelines, tokenizers or ONNX Runtime.

`scripts/build-util-vendor.cjs` builds `src/util/ml.cjs` and `ml.mjs`: all of `maths.js`,
`Random` from `random.js`, and the mel filter bank and window functions from `audio.js`.
The rest of `audio.js` and its imports are left out of the build.
