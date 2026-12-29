import { version, install, featureReport } from "../../../browser.mjs";

export default {
  async fetch() {
    const before = featureReport(globalThis);
    install({ mode: "native-first", global: globalThis });
    const after = featureReport(globalThis);
    const ok = typeof TextEncoder === "function" &&
      typeof AbortController === "function" &&
      typeof Headers === "function" &&
      typeof fetch === "function";
    return Response.json({
      ok,
      version,
      runtime: "worker-or-edge",
      before: Object.keys(before.features || {}).length,
      after: Object.keys(after.features || {}).length,
      fetch: typeof fetch,
      textEncoder: typeof TextEncoder,
      abortController: typeof AbortController
    });
  }
};
