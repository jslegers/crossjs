# Vendored runtime dependencies

CrossJS ships its third-party JavaScript runtime code under `vendor/node_modules/`.
Runtime adapters import these local files; they do not resolve the five former peer
packages from the consumer's `node_modules`.

## Direct runtime integrations

- **Undici 6.21.3** — local Node HTTP/WebSocket fallback.
- **WebGPU 0.6.2** — vendored Dawn JavaScript wrapper. The platform-specific
  `dawn.node` binaries and Windows DLLs are intentionally not included; Node
  WebGPU still requires a matching native Dawn build and GPU driver.
- **GPU.js 2.24.2** — vendored self-contained UMD distribution. Its bundled
  JavaScript implementation dependencies, including Acorn, are embedded in the
  bundle. CPU kernels do not require a native graphics runtime.
- **IndexedDB 0.0.1** — opt-in persistent Node backend. Its complete JavaScript
  dependency tree is vendored locally.
- **Destructible 7.0.0-alpha.72** — vendored lifecycle dependency used by the
  persistent IndexedDB backend.

## Dependency and licensing inventory

See [manifest.json](manifest.json) for exact versions, upstream repositories,
transitive packages, embedded/type-only dependencies, and native artifacts that
are not shipped. Upstream license files are retained alongside the vendored
packages wherever provided.

The IndexedDB factory has a small local compatibility patch: it accepts an
options object with an optional lifecycle and exposes `close()` for an
internally owned lifecycle. Its underlying persistent backend remains an
upstream legacy implementation, not a browser IndexedDB polyfill.

No vendored package is installed or fetched at runtime. All module resolution is
local to this repository/package.
