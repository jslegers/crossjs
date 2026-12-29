import { installAbort } from "../abort.js";
import { installEncoding } from "../encoding.js";
import { installHeaders } from "../headers.js";

export default {
  async fetch() {
    // Keep the isolate smoke bundle intentionally small: exercise the core
    // Web installers without pulling in the entire CrossJS/browser graph.
    const installed = [
      ...installAbort(globalThis).installed,
      ...installEncoding(globalThis).installed,
      ...installHeaders(globalThis).installed
    ];
    const ok = typeof TextEncoder === "function" &&
      typeof AbortController === "function" &&
      typeof Headers === "function" &&
      typeof fetch === "function";
    return Response.json({
      ok,
      runtime: "worker-or-edge",
      installed: installed.length,
      fetch: typeof fetch,
      textEncoder: typeof TextEncoder,
      abortController: typeof AbortController
    });
  }
};
