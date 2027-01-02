# Dawn native binaries

CrossJS loads the Node WebGPU addon only from this directory. The vendored
JavaScript wrapper lives under `src/web/webgpu/node.mjs`; this directory
owns the platform-specific `dawn.node` binaries and any adjacent runtime
libraries required by the platform.

Expected layout:

```text
binaries/webgpu/
  index.cjs
  dist/
    darwin-universal.dawn.node
    linux-arm64.dawn.node
    linux-x64.dawn.node
    win32-arm64.dawn.node
    win32-x64.dawn.node
    # Windows runtime DLLs, when required, beside win32-x64.dawn.node
```

The loader rejects unknown platform/architecture pairs and missing files.
It never downloads, installs, compiles, or searches `node_modules` for a
replacement binary. GPU drivers and the platform graphics stack remain host
requirements.

The package's `prepack` step obtains the precompiled artifacts from the pinned
`dawn-gpu/node-webgpu` v0.6.2 release and verifies each file against its
published SHA-256 digest and byte size. The files are included in the packed
CrossJS distribution. This is a packaging-time operation only: installation
and runtime loading never download or compile binaries. Do not commit build
intermediates or Dawn's full source checkout here.

The upstream `webgpu@0.6.2` release publishes macOS universal (Intel and Apple
Silicon), Linux x64/arm64, and Windows x64/arm64 artifacts. The resolver recognizes these five targets. Their assets are materialized and
verified during `npm pack`/`npm publish`, then included under `binaries/webgpu/dist/`.


## Upstream and license provenance

The packaged addon is from `dawn-gpu/node-webgpu` tag `v0.6.2`, commit
`9e52a4b5eefbc08188fe4b7f9d96d2dd7040e513`. The top-level manifest records
the release commit, each asset's byte size and SHA-256, and the applicable
license evidence.

The upstream `webgpu@0.6.2` package metadata declares MIT. The tagged source
tree does not contain a standalone MIT `LICENSE` file; that remains a
license-text retention question. The bundled Dawn native component has a
separate BSD-3-Clause notice retained at
`src/web/webgpu/LICENSE.dawn`. Dawn's own source revision is not independently
pinned by the release artifact manifest. Do not describe the complete native
bundle as BSD-3-Clause only or as fully closed on license evidence until this
distinction is preserved.
