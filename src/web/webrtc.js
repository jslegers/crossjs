/** Browser-native WebRTC with a bundled Node data-channel backend. */
const NODE_BACKEND = "./webrtc/vendor/dist/index.js";
const RTC_CONSTRUCTORS = [
  "RTCCertificate", "RTCDataChannel", "RTCDataChannelEvent", "RTCDtlsTransport",
  "RTCError", "RTCErrorEvent", "RTCIceCandidate", "RTCIceCandidatePair",
  "RTCIceTransport", "RTCPeerConnection", "RTCPeerConnectionIceErrorEvent",
  "RTCPeerConnectionIceEvent", "RTCSctpTransport", "RTCSessionDescription",
  "RTCStatsReport"
];

function providerFrom(target, kind, source) {
  const provider = { kind, source };
  for (const name of RTC_CONSTRUCTORS) {
    if (typeof target?.[name] === "function") provider[name] = target[name];
  }
  return provider;
}

/**
 * Return the host's native WebRTC constructors, or null when unavailable.
 * @publicApi
 * @module web.webrtc
 */
export function getWebRTC(target = globalThis) {
  if (typeof target?.RTCPeerConnection !== "function") return null;
  return providerFrom(target, "native", "host");
}

/**
 * Whether the target exposes a usable RTCPeerConnection constructor.
 * @publicApi
 * @module web.webrtc
 */
export function webRTCAvailable(target = globalThis) {
  return getWebRTC(target) !== null;
}

/**
 * Resolve host WebRTC first, then the bundled Node backend on Node 20+.
 * The upstream implementation supports peer connections and data channels,
 * not media tracks, transceivers, or audio/video codecs.
 * @param {object} [target]
 * @param {{ importer?:(specifier:string)=>Promise<object> }} [options]
 * @returns {Promise<object|null>}
 * @publicApi
 * @module web.webrtc
 */
export async function resolveWebRTC(target = globalThis, { importer = specifier => import(specifier) } = {}) {
  const native = getWebRTC(target);
  if (native) return native;
  if (typeof process === "undefined" || !process.versions?.node) return null;
  const major = Number.parseInt(process.versions.node.split(".")[0], 10);
  if (!Number.isFinite(major) || major < 20) return null;
  const imported = await importer(NODE_BACKEND);
  const backend = imported?.default && !imported.RTCPeerConnection ? imported.default : imported;
  if (typeof backend?.RTCPeerConnection !== "function") {
    throw new TypeError("The bundled WebRTC backend does not expose RTCPeerConnection");
  }
  return { ...backend, kind: "node", source: "crossjs:web/webrtc/node" };
}

/**
 * Install Node WebRTC constructors without overwriting host implementations.
 * Browser-native WebRTC is returned unchanged.
 * @publicApi
 * @module web.webrtc
 */
export async function installWebRTC(target = globalThis, options = {}) {
  const provider = await resolveWebRTC(target, options);
  if (!provider || provider.kind === "native") return provider;
  for (const name of RTC_CONSTRUCTORS) {
    const value = provider[name];
    if (typeof value !== "function" || name in target) continue;
    Object.defineProperty(target, name, { configurable: true, writable: true, value });
  }
  return provider;
}

/**
 * Create a peer connection using the host or bundled Node provider.
 * @publicApi
 * @module web.webrtc
 */
export async function createPeerConnection(configuration = {}, options = {}) {
  const target = options.target || globalThis;
  const provider = await resolveWebRTC(target, options);
  if (!provider) throw new Error("WebRTC is unavailable (the bundled Node backend requires Node.js 20 or newer)");
  return new provider.RTCPeerConnection(configuration);
}
