import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { resolveWebRTC } from "../../src/web/webrtc.js";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const binary = path.join(root, "binaries", "webrtc", "linux-x64-glibc", "webrtc_node.node");
const backend = path.join(root, "src", "web", "webrtc", "vendor", "dist", "index.js");
const supportedNode = Number.parseInt(process.versions.node.split(".")[0], 10) >= 20;

test("bundled WebRTC establishes a local data channel", {
  skip: !supportedNode || !fs.existsSync(binary) || !fs.existsSync(backend),
  timeout: 15000
}, async () => {
  const provider = await resolveWebRTC({});
  assert.equal(provider.kind, "node");
  const { RTCPeerConnection } = provider;
  const left = new RTCPeerConnection({ iceServers: [] });
  const right = new RTCPeerConnection({ iceServers: [] });
  const message = "crossjs local WebRTC";
  let timer;
  try {
    await new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error("Timed out waiting for the WebRTC data channel")), 10000);
      left.addEventListener("icecandidate", ({ candidate }) => {
        if (candidate) right.addIceCandidate(candidate).catch(reject);
      });
      right.addEventListener("icecandidate", ({ candidate }) => {
        if (candidate) left.addIceCandidate(candidate).catch(reject);
      });
      right.addEventListener("datachannel", ({ channel }) => {
        channel.addEventListener("message", ({ data }) => {
          try {
            assert.equal(data, message);
            resolve();
          } catch (error) {
            reject(error);
          }
        });
      });
      const channel = left.createDataChannel("crossjs-test");
      channel.addEventListener("open", () => channel.send(message));
      (async () => {
        const offer = await left.createOffer();
        await left.setLocalDescription(offer);
        await right.setRemoteDescription(left.localDescription);
        const answer = await right.createAnswer();
        await right.setLocalDescription(answer);
        await left.setRemoteDescription(right.localDescription);
      })().catch(reject);
    });
  } finally {
    clearTimeout(timer);
    left.close();
    right.close();
  }
});
