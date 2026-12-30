# WebRTC backend provenance

CrossJS vendors the data-channel-focused Node.js implementation from
[webrtc-node/webrtc](https://github.com/webrtc-node/webrtc), pinned to commit
`ddb7a263b5e480dcc7f86f2aacb2689f0c37c535` (release `v1.1.0`).

The upstream TypeScript and native C++ source forms are included under `upstream/` and are licensed under MPL-2.0; see [upstream/LICENSE](upstream/LICENSE). CrossJS patches the native target detection and loader so they resolve only locally packaged binaries.
The corresponding Node-API native binaries are fetched from the same upstream
release and verified against the SHA-256 manifest in
`binaries/webrtc/manifest.json` during package preparation. They are included
in the CrossJS package; installation and runtime do not download binaries.

The upstream implementation supports `RTCPeerConnection` and
`RTCDataChannel`. It does not implement media tracks, transceivers, audio, or
video. Browser runtimes continue to use their native WebRTC implementation.
