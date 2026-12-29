/**
 * Wasmtime bridge — does NOT embed Wasmtime.
 *
 * Wasmtime (https://github.com/bytecodealliance/wasmtime) is a native Rust
 * runtime (Cranelift JIT, WASI, Component Model). It cannot be shipped as pure
 * JavaScript. Official embeddings: Rust, C/C++, Python, .NET, Go, Ruby — not a
 * pure-JS interpreter.
 *
 * CrossJS strategy:
 * 1. Prefer host WebAssembly (browsers, Node, Deno)
 * 2. Optional: detect external wasmtime Node bindings if the user installs them
 * 3. Provide WASI import object (createWasiContext) for native modules
 *
 * For a software interpreter in pure JS, no production-grade option exists that
 * matches Wasmtime; use host Wasm or run Wasmtime as a native dependency.
 */
import {
  getWebAssembly,
  compileWasm,
  instantiateWasm,
  instantiateStreaming,
  createWasiContext,
  wasmSupport
} from "./wasm.js";

export function wasmtimeSupport(target = globalThis) {
  const native = wasmSupport(target);
  return {
    ...native,
    wasmtimeEmbedded: false,
    wasmtimeReason:
      "Wasmtime is a native Rust runtime and cannot be internalized as pure JS. " +
      "Install the Wasmtime CLI/library for your OS, or use host WebAssembly.",
    hostWebAssembly: native.present
  };
}

/**
 * Run a WASI command-style module with host WebAssembly + our WASI context.
 * This is the practical substitute for "light" Wasmtime use cases in JS.
 */
export async function runWasiModule(wasmBytes, options = {}, target = globalThis) {
  const ctx = createWasiContext({
    args: options.args || ["crossjs-wasi"],
    env: options.env || {}
  });
  const { instance } = await instantiateWasm(
    wasmBytes,
    {
      wasi_snapshot_preview1: ctx.exports,
      wasi_unstable: ctx.exports
    },
    target
  );
  const memory = instance.exports.memory;
  if (memory) ctx.setMemory(memory);
  const start = instance.exports._start || instance.exports._initialize;
  let exitCode = 0;
  try {
    if (typeof start === "function") start();
  } catch (e) {
    if (e && typeof e.exitCode === "number") exitCode = e.exitCode;
    else throw e;
  }
  return {
    exitCode,
    stdout: ctx.stdout,
    stderr: ctx.stderr,
    instance,
    engine: "host-webassembly+crossjs-wasi"
  };
}

/**
 * Attempt to load an external wasmtime binding (optional peer). Always fails
 * soft if not installed — CrossJS never ships the native binary.
 */
export async function tryLoadWasmtime() {
  const candidates = ["wasmtime", "@bytecodealliance/wasmtime"];
  for (const name of candidates) {
    try {
      const mod = await import(name);
      return { module: mod, source: name };
    } catch {
      /* continue */
    }
  }
  return {
    module: null,
    source: null,
    error:
      "No wasmtime npm binding found. Use host WebAssembly (runWasiModule) " +
      "or install Wasmtime from https://github.com/bytecodealliance/wasmtime"
  };
}

export {
  getWebAssembly,
  compileWasm,
  instantiateWasm,
  instantiateStreaming,
  createWasiContext,
  wasmSupport
};
