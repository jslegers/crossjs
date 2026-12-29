import { installAll } from "../install.js";

export default {
  async fetch() {
    // Exercise CrossJS's native-first Web installer without bundling the full
    // package entry point (which also pulls in Node and every ES component).
    const result = installAll(globalThis, {
      skipDom: true,
      skipObservers: true,
      skipHeavy: true
    });
    const ok = typeof TextEncoder === "function" &&
      typeof AbortController === "function" &&
      typeof Headers === "function" &&
      typeof fetch === "function" &&
      Array.isArray(result.installed);
    return Response.json({
      ok,
      runtime: "worker-or-edge",
      installed: result.installed.length,
      fetch: typeof fetch,
      textEncoder: typeof TextEncoder,
      abortController: typeof AbortController
    });
  }
};
