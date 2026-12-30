# WebRTC native binaries

These are the platform-specific Node-API v8 binaries from
[webrtc-node/webrtc](https://github.com/webrtc-node/webrtc), pinned to v1.1.0.
The package preparation script fetches the eight supported release assets and
verifies their SHA-256 digest before extracting `webrtc_node.node` here.

Supported targets: Linux x64/arm64 (glibc and musl), macOS x64/arm64, and
Windows x64/arm64. The upstream implementation requires Node.js 20 or newer.
No install-time or runtime downloads are performed. The CrossJS npm tarball
contains the binaries selected at runtime by platform, architecture, and libc.

See [manifest.json](./manifest.json) for exact source commit, archive sizes,
and checksums. Upstream source and MPL-2.0 license are preserved under
`src/web/webrtc/upstream`.
