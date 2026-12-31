/**
 * @module platform
 * Cross-platform bootstrap: ensurePlatform, capability matrix, Wasm/HTTP/WebGPU resolution.
 * See src/web/docs/STRATEGY.md for browser vs Node policy.
 */
/**
 * Cross-platform capability matrix and bootstrap.
 *
 * Goal: use the strongest native engine available on each platform for
 * web features (JS Web APIs, Wasm, network). Fall back only when impossible.
 *
 * | Feature        | Browser     | Node 18+           | Deno        | Fallback                          |
 * |----------------|-------------|--------------------|-------------|-----------------------------------|
 * | fetch          | native      | native              | native      | optional external undici          |
 * | WebSocket      | native      | native when present | native      | optional external undici          |
 * | WebAssembly    | native      | native             | native      | —                                 |
 * | Wasmtime (WASI)| n/a         | CLI / host WASI    | host WASI   | runWasiModule on host Wasm        |
 * | Streams        | native      | native             | native      | installMinimalStreams             |
 * | DOM / HTML/CSS | native      | limited adapters   | limited     | helpers only (no full HTML engine)|
 */
import { isNode, runtimeReport } from "./node-adapters.js";
import { ensureHttp, httpSupport, resolveHttpFetch } from "./fetch-http.js";
import { resolveWebSocket, webSocketSupport } from "./websocket.js";
import {
  wasmtimeSupport,
  runWasiModule,
  tryLoadWasmtime
} from "./wasmtime-bridge.js";
import { installAll, featureReport } from "./install.js";
import { streamsSupport, ensureStreams } from "./streams.js";
import { installMinimalStreams } from "./streams-min.js";
import { webGpuSupport, resolveWebGpu } from "./webgpu.js";
import { installDomMin, domMinSupport } from "./dom-min.js";

export function platformMatrix() {
  return {
    browser: {
      fetch: "native",
      webSocket: "native",
      webAssembly: "native (caveat if engine lacks Wasm)",
      webGpu: "native (caveat if engine lacks navigator.gpu)",
      wasmtime: "not-applicable (use host Wasm)",
      streams: "native",
      htmlCssDom: "native full engine"
    },
    node: {
      fetch: "native or optional external Undici",
      webSocket: "native or optional external Undici",
      webAssembly: "host Wasm + WASI (zero dep)",
      webGpu: "optional native bindings; else external Playwright+Chromium",
      wasmtime: "optional CLI on PATH",
      streams: "native or minimal polyfill",
      htmlCssDom: "minimal dom-min only; full DOM/CSS → external Playwright"
    },
    deno: {
      fetch: "native",
      webSocket: "native",
      webAssembly: "native",
      webGpu: "native if available",
      wasmtime: "host Wasm + WASI",
      streams: "native",
      htmlCssDom: "limited / native where available"
    }
  };
}

/**
 * Bootstrap the best available web surface for the current runtime.
 * Mutates globals only via opt-in installers for pure-JS gaps.
 */
export async function ensurePlatform(target = globalThis, options = {}) {
  const report = {
    runtime: runtimeReport(target),
    installed: [],
    http: null,
    webSocket: null,
    wasm: null,
    streams: null
  };

  // Pure-JS polyfills for missing primitives (Headers, Abort, etc.)
  if (options.installPolyfills !== false) {
    const { installed } = installAll(target, options.installOptions || {});
    report.installed.push(...installed);
  }

  // HTTP
  try {
    report.http = await ensureHttp(target);
  } catch (e) {
    report.http = { error: e.message };
  }

  // WebSocket
  try {
    const ws = await resolveWebSocket(target);
    report.webSocket = { source: ws.source };
    if (typeof target.WebSocket !== "function") {
      target.WebSocket = ws.WebSocket;
      report.installed.push("WebSocket");
    }
  } catch (e) {
    report.webSocket = { error: e.message };
  }

  // Streams
  try {
    ensureStreams(target);
    report.streams = { source: "native" };
  } catch {
    const r = installMinimalStreams(target);
    report.installed.push(...r.installed);
    report.streams = { source: "minimal-polyfill" };
  }

  // Wasm / Wasmtime preference order
  report.wasm = await resolveWasmEngine(target, options);

  // WebGPU probe (never fake)
  report.webGpu = webGpuSupport(target);

  // DOM: only minimal on Node; browsers already have full DOM
  report.dom = domMinSupport(target);
  if (!report.dom.fullBrowserDOM) {
    const d = installDomMin(target);
    report.installed.push(...(d.installed || []));
  }

  report.features = featureReport(target);
  report.matrix = platformMatrix();
  report.strategy = "src/web/docs/STRATEGY.md";
  return report;
}

/**
 * Resolve Wasm execution engine:
 * 1. Host WebAssembly (always preferred for in-process)
 * 2. Wasmtime CLI on PATH (real Wasmtime process execution)
 * 3. Optional wasmtime language binding npm module
 */
export async function resolveWasmEngine(target = globalThis, options = {}) {
  const support = wasmtimeSupport(target);
  const result = {
    hostWebAssembly: support.hostWebAssembly,
    wasmtimeCli: false,
    wasmtimeBinding: false,
    engine: support.hostWebAssembly ? "host-webassembly" : "none",
    runWasi: runWasiModule,
    runWithWasmtime: null
  };

  if (isNode() || typeof Deno !== "undefined") {
    const cli = await detectWasmtimeCli();
    if (cli) {
      result.wasmtimeCli = true;
      result.engine = result.engine === "none" ? "wasmtime-cli" : result.engine + "+wasmtime-cli";
      result.runWithWasmtime = (wasmPath, args = []) => runWasmtimeCli(cli, wasmPath, args);
    }
  }

  const binding = await tryLoadWasmtime();
  if (binding.module) {
    result.wasmtimeBinding = true;
    result.binding = binding;
    result.engine = result.engine.includes("wasmtime")
      ? result.engine
      : result.engine + "+wasmtime-binding";
  }

  if (options.preferWasmtimeCli && result.wasmtimeCli) {
    result.engine = "wasmtime-cli";
  }

  return result;
}

async function detectWasmtimeCli() {
  if (!isNode()) {
    // Deno: try Deno.Command
    if (typeof Deno !== "undefined" && Deno.Command) {
      try {
        const c = new Deno.Command("wasmtime", { args: ["--version"] });
        const { success } = await c.output();
        return success ? "wasmtime" : null;
      } catch {
        return null;
      }
    }
    return null;
  }
  try {
    const { execFile } = await import("node:child_process");
    const { promisify } = await import("node:util");
    const execFileAsync = promisify(execFile);
    const { stdout } = await execFileAsync("wasmtime", ["--version"], {
      timeout: 5000
    });
    if (stdout && /wasmtime/i.test(String(stdout))) return "wasmtime";
  } catch {
    /* not on PATH */
  }
  return null;
}

/**
 * Execute a .wasm (or WAT via wasmtime) file with the real Wasmtime CLI.
 * Requires `wasmtime` installed on the system PATH.
 * https://docs.wasmtime.dev/cli-install.html
 */
export async function runWasmtimeCli(cliPath = "wasmtime", wasmPath, args = []) {
  if (isNode()) {
    const { execFile } = await import("node:child_process");
    const { promisify } = await import("node:util");
    const execFileAsync = promisify(execFile);
    try {
      const { stdout, stderr } = await execFileAsync(
        cliPath,
        [wasmPath, ...args],
        { maxBuffer: 16 * 1024 * 1024, timeout: 60_000 }
      );
      return { exitCode: 0, stdout: String(stdout), stderr: String(stderr), engine: "wasmtime-cli" };
    } catch (e) {
      return {
        exitCode: e.code == null ? 1 : e.code,
        stdout: String(e.stdout || ""),
        stderr: String(e.stderr || e.message),
        engine: "wasmtime-cli"
      };
    }
  }
  if (typeof Deno !== "undefined" && Deno.Command) {
    const c = new Deno.Command(cliPath, { args: [wasmPath, ...args] });
    const { code, stdout, stderr } = await c.output();
    return {
      exitCode: code,
      stdout: new TextDecoder().decode(stdout),
      stderr: new TextDecoder().decode(stderr),
      engine: "wasmtime-cli"
    };
  }
  throw new Error(
    "Wasmtime CLI execution requires Node or Deno. " +
      "Install: curl https://wasmtime.dev/install.sh -sSf | bash"
  );
}

export {
  httpSupport,
  webSocketSupport,
  wasmtimeSupport,
  streamsSupport,
  resolveHttpFetch,
  resolveWebSocket,
  runWasiModule,
  webGpuSupport,
  resolveWebGpu
};
