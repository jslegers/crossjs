# Pinned upstream source

This directory contains the runtime TypeScript sources, public declarations,
native C++ addon sources, CMake build description, and MPL-2.0 license from
`webrtc-node/webrtc` v1.1.0 at commit
`ddb7a263b5e480dcc7f86f2aacb2689f0c37c535`.

CrossJS-specific native integration changes are limited to:

- `src/native/target.ts`: detect Linux glibc/musl without the upstream
  `detect-libc` runtime dependency.
- `src/native/load.ts`: load only the matching addon from
  `binaries/webrtc/<target>/webrtc_node.node`; never resolve an npm optional
  package or download a binary at runtime.

The runtime TypeScript is compiled to
`src/web/webrtc/vendor/dist` by `scripts/build-webrtc.cjs`. Native release
assets are verified and extracted by `scripts/fetch-webrtc-binaries.cjs`.
Both steps run in CI and package preparation, not during consumer installation
or application runtime.
