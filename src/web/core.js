/**
 * @module core
 * Lightweight entry: install + featureReport + common pure-JS APIs.
 * Does not re-export platform/undici (use main barrel or /platform for those).
 */
export { installAll, featureReport } from "./install.js";
export { createAbortController } from "./abort.js";
export { createEventTarget } from "./events.js";
export { createTextEncoder, createTextDecoder } from "./encoding.js";
export { createHeaders } from "./headers.js";
export { structuredCloneSync } from "./structured-clone.js";
export { getQueueMicrotask } from "./queue-microtask.js";
export { createFormData, installFormData } from "./formdata.js";
export { createBlob, createFile, createFileReader, installBlob } from "./blob.js";
export { createURLPatternFull, installURLPattern } from "./urlpattern-full.js";
export { installMinimalStreams } from "./streams-min.js";
export { createBroadcastChannel } from "./broadcast-channel.js";
export { createLocks } from "./locks.js";
export { PUBLIC_API_SYMBOLS, MISSING_FEATURES } from "./api-manifest.js";
