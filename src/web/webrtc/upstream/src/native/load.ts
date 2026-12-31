import fs = require("node:fs");
import path = require("node:path");

import { currentTarget, PREBUILT_TARGETS } from "./target";

const root = path.resolve(__dirname, "..", "..", "..", "..", "..", "..");
const moduleName = "webrtc_node.node";

function nativeCandidate(target: string): string {
  const override = process.env.WEBRTC_NODE_NATIVE_PATH;
  if (override) {
    const file = path.resolve(override);
    if (!fs.existsSync(file)) {
      throw new Error(`WEBRTC_NODE_NATIVE_PATH names ${file}, which does not exist.`);
    }
    return file;
  }
  return path.join(root, "binaries", "webrtc", target, moduleName);
}

export function loadNative(): unknown {
  const target = currentTarget();
  if (!PREBUILT_TARGETS.some(entry => entry.target === target)) {
    const error = new Error(`WebRTC is not supported on ${target || process.platform + "-" + process.arch}.`);
    (error as NodeJS.ErrnoException).code = "ERR_CROSSJS_WEBRTC_UNSUPPORTED_PLATFORM";
    throw error;
  }
  const candidate = nativeCandidate(target);
  if (!fs.existsSync(candidate)) {
    const error = new Error(
      `The bundled WebRTC native binary for ${target} is missing at ${candidate}. ` +
      "Run the package preparation step to include the pinned upstream binary.",
    );
    (error as NodeJS.ErrnoException).code = "ERR_CROSSJS_WEBRTC_BINARY_MISSING";
    throw error;
  }
  try {
    return require(candidate);
  } catch (error) {
    (error as Error).message = `Failed to load WebRTC native addon at ${candidate}: ${(error as Error).message}`;
    throw error;
  }
}
