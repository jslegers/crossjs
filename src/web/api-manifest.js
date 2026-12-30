/**
 * @module api-manifest
 * Canonical list of public API symbols for completeness tests and docs.
 * Keep in sync with browser-apis.js re-exports (tested in CI).
 */

/** @type {string[]} Expected high-value public exports */
export const PUBLIC_API_SYMBOLS = [
  "installAll",
  "featureReport",
  "ensurePlatform",
  "platformMatrix",
  "resolveHttpFetch",
  "resolveWebSocket",
  "resolveWebGpu",
  "resolveWasmEngine",
  "createWasiContext",
  "runWasiModule",
  "createFormData",
  "createBlob",
  "createFile",
  "createFileReader",
  "createURLPatternFull",
  "createBroadcastChannel",
  "createLocks",
  "createXMLHttpRequest",
  "createEventSource",
  "createDocument",
  "parseHTML",
  "createMessageChannel",
  "installMinimalStreams",
  "installDomMin",
  "loadVendoredUndici",
  "webGpuSupport",
  "wasmtimeSupport",
  "webCryptoSupport",
  "tryLoadDawn",
  "createNodeWorker",
  "createFileStorage",
  "createIndexedDB",
  "getWebRTC",
  "webRTCAvailable",
  "resolveWebRTC",
  "installWebRTC",
  "createPeerConnection",
  "createCustomElementRegistry",
  "attachShadow",
  "btoaPolyfill",
  "atobPolyfill",
  "createPerformance",
  "installAnimationFrame",
  "createDOMParser",
  "installDOMParser"
];

/** Features intentionally not implemented in-package */
export const MISSING_FEATURES = [
  "Full DOM/CSSOM/layout/paint engine",
  "Complete HTML5 parser",
  "Canvas 2D / WebGL / WebGPU software engine",
  "Web Audio / MediaSource / full media codecs",
  "WebRTC media tracks, transceivers, audio, and video",
  "Push API / Service Worker runtime",
  "Real Notification permission UI",
  "Full IndexedDB conformance across browser and Node environments",
  "Full WHATWG Streams (BYOB, all edge cases)",
  "Full URL Pattern Standard",
  "Full WASI Preview 1/2 + filesystem",
  "Wasmtime embedded runtime",
  "Dawn/wgpu embedded binaries",
  "Pure-JS SubtleCrypto suite",
  "SharedWorker",
  "Full Custom Elements reactions + realistic Shadow DOM",
  "Payment Request / Credential Management",
  "Bluetooth / USB / Serial / HID",
  "WebXR",
  "File System Access API (full)"
];
