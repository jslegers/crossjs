import test from "node:test";
import assert from "node:assert/strict";
import {
  createPeerConnection,
  getWebRTC,
  installWebRTC,
  resolveWebRTC,
  webRTCAvailable
} from "../../src/web/webrtc.js";

const nodeMajor = Number.parseInt(process.versions.node.split(".")[0], 10);
const hasNodeBackend = nodeMajor >= 20;

test("WebRTC helpers prefer native host constructors", async () => {
  class PeerConnection {}
  class DataChannel {}
  const target = { RTCPeerConnection: PeerConnection, RTCDataChannel: DataChannel };
  const provider = getWebRTC(target);
  assert.equal(webRTCAvailable(target), true);
  assert.equal(provider.kind, "native");
  assert.equal(provider.RTCPeerConnection, PeerConnection);
  assert.equal(provider.RTCDataChannel, DataChannel);
  const resolved = await resolveWebRTC(target, {
    importer: async () => { throw new Error("native host should win"); }
  });
  assert.equal(resolved.kind, provider.kind);
  assert.equal(resolved.RTCPeerConnection, PeerConnection);
});

test("Node backend resolves from the bundled local module on supported Node versions", {
  skip: !hasNodeBackend
}, async () => {
  class PeerConnection {}
  class DataChannel {}
  let requested;
  const provider = await resolveWebRTC({}, {
    importer: async specifier => {
      requested = specifier;
      return { RTCPeerConnection: PeerConnection, RTCDataChannel: DataChannel };
    }
  });
  assert.equal(requested, "./webrtc/vendor/dist/index.js");
  assert.equal(provider.kind, "node");
  assert.equal(provider.source, "crossjs:web/webrtc/node");
  assert.equal(provider.RTCPeerConnection, PeerConnection);
  assert.equal(provider.RTCDataChannel, DataChannel);
});

test("installWebRTC installs only missing constructors", {
  skip: !hasNodeBackend
}, async () => {
  class PeerConnection {}
  class DataChannel {}
  class Existing {}
  const target = { RTCDataChannel: Existing };
  const provider = await installWebRTC(target, {
    importer: async () => ({ RTCPeerConnection: PeerConnection, RTCDataChannel: DataChannel })
  });
  assert.equal(provider.kind, "node");
  assert.equal(target.RTCPeerConnection, PeerConnection);
  assert.equal(target.RTCDataChannel, Existing);
});

test("Node 18 does not attempt to load an unsupported native backend", {
  skip: hasNodeBackend
}, async () => {
  let imported = false;
  assert.equal(await resolveWebRTC({}, {
    importer: async () => { imported = true; return {}; }
  }), null);
  assert.equal(imported, false);
  await assert.rejects(createPeerConnection({}, { target: {} }), /Node.js 20 or newer/);
});

test("createPeerConnection forwards configuration to the resolved provider", {
  skip: !hasNodeBackend
}, async () => {
  class PeerConnection {
    constructor(configuration) { this.configuration = configuration; }
  }
  const configuration = { iceServers: [] };
  const peer = await createPeerConnection(configuration, {
    target: {},
    importer: async () => ({ RTCPeerConnection: PeerConnection })
  });
  assert.deepEqual(peer.configuration, configuration);
});
