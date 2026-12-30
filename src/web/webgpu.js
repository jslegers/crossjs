import { cached } from "./resolver-cache.js";
import { getWebGPU, webGPUAvailable, requestGPUAdapter, requestGPUDevice, loadDawn, createDawnGPU } from "../util/webgpu.mjs";
/**
 * WebGPU — native-first; Dawn/wgpu are NOT internalized.
 *
 * Dawn (Google, C++) and wgpu (Rust) are native GPU stacks. They ship as
 * platform binaries / Node native addons (e.g. npm `webgpu` = dawn.node).
 * CrossJS cannot embed those binaries while keeping zero required deps and
 * browser portability — same policy as Wasmtime.
 *
 * Resolution order:
 * 1. navigator.gpu (browsers, or already installed globals)
 * 2. Optional dynamic import of known Node Dawn bindings (`webgpu`, etc.)
 * 3. Explicit error + guidance to install `webgpu` or use Playwright+Chromium
 *
 * @see https://github.com/google/dawn
 * @see https://github.com/gfx-rs/wgpu
 * @see https://github.com/dawn-gpu/node-webgpu  (npm: webgpu)
 */

export function webGpuSupport(target = globalThis) {
  const nav = target.navigator;
  const gpu = getWebGPU(target);
  return {
    navigatorGpu: webGPUAvailable(target),
    GPU: typeof target.GPU === "function" || typeof target.GPUAdapter === "function",
    dawnInternalized: false,
    wgpuInternalized: false,
    pureJsPolyfill: false,
    note:
      "Dawn/wgpu are native (C++/Rust) and are not internalized in CrossJS. " +
      "Use browser navigator.gpu, optional npm `webgpu` (Dawn node), or external Playwright+Chromium."
  };
}

/**
 * Try to load a Dawn-backed Node binding (npm package `webgpu` from dawn-gpu/node-webgpu).
 * Does not download or vendor native binaries.
 */
export async function tryLoadDawn() {
  const candidates = ["webgpu", "webgpu-node", "node-dawn"];
  for (const name of candidates) {
    try {
      const mod = await import(name);
      // dawn-gpu/node-webgpu API: { create, globals }
      if (typeof mod.create === "function") {
        return {
          module: mod,
          source: name,
          kind: "dawn-node",
          create: mod.create,
          globals: mod.globals || {}
        };
      }
      if (typeof mod.createGPU === "function") {
        return {
          module: mod,
          source: name,
          kind: "webgpu-node",
          createGPU: mod.createGPU,
          installGlobals: mod.installGlobals
        };
      }
      if (mod.gpu || mod.default?.gpu) {
        return { module: mod, source: name, kind: "gpu-export", gpu: mod.gpu || mod.default.gpu };
      }
    } catch {
      /* optional peer not installed */
    }
  }
  return {
    module: null,
    source: null,
    kind: null,
    error:
      "No Dawn/WebGPU Node binding found. Install optional: `npm install webgpu` " +
      "(https://github.com/dawn-gpu/node-webgpu). Dawn/wgpu binaries are not shipped inside CrossJS."
  };
}

/**
 * Install Dawn globals onto a target (Node) when the optional `webgpu` package is present.
 * Mirrors the upstream snippet:
 *   import { create, globals } from 'webgpu';
 *   Object.assign(globalThis, globals);
 *   navigator.gpu = create([]);
 */
export async function installDawnGpu(target = globalThis, dawnOptions = []) {
  const dawn = await tryLoadDawn();
  if (!dawn.module) {
    return { installed: false, error: dawn.error };
  }
  if (dawn.kind === "dawn-node" && dawn.create) {
    if (dawn.globals && typeof dawn.globals === "object") {
      Object.assign(target, dawn.globals);
    }
    if (!target.navigator) target.navigator = {};
    target.navigator.gpu = dawn.create(Array.isArray(dawnOptions) ? dawnOptions : []);
    return { installed: true, source: dawn.source, kind: dawn.kind };
  }
  if (dawn.kind === "webgpu-node" && dawn.createGPU) {
    const gpu = dawn.createGPU();
    if (typeof dawn.installGlobals === "function") {
      dawn.installGlobals({ gpu });
    } else {
      if (!target.navigator) target.navigator = {};
      target.navigator.gpu = gpu;
    }
    return { installed: true, source: dawn.source, kind: dawn.kind };
  }
  if (dawn.gpu) {
    if (!target.navigator) target.navigator = {};
    target.navigator.gpu = dawn.gpu;
    return { installed: true, source: dawn.source, kind: dawn.kind };
  }
  return { installed: false, error: "Unrecognized Dawn binding shape" };
}

export async function resolveWebGpu(target = globalThis, options = {}) {
  const nav = target.navigator;
  if (nav && nav.gpu && typeof nav.gpu.requestAdapter === "function") {
    const adapter = await nav.gpu.requestAdapter(options.adapterOptions || {});
    if (!adapter) {
      return {
        source: "native",
        adapter: null,
        error: "requestAdapter returned null (no suitable GPU)"
      };
    }
    return { source: "native", adapter, gpu };
  }

  // Optional Dawn on Node
  if (options.tryDawn !== false) {
    const installed = await installDawnGpu(target, options.dawnOptions || []);
    if (installed.installed && target.navigator?.gpu) {
      const adapter = await target.navigator.gpu.requestAdapter(options.adapterOptions || {});
      return {
        source: installed.source || "dawn",
        adapter,
        gpu: target.navigator.gpu,
        dawn: true
      };
    }
  }

  return {
    source: null,
    adapter: null,
    dawnInternalized: false,
    error:
      "WebGPU unavailable. Dawn/wgpu are native and not internalized. " +
      "Browser: use Chromium/Firefox with WebGPU. Node: `npm install webgpu` (Dawn) " +
      "or use external Playwright + Chromium. See src/web/docs/STRATEGY.md"
  };
}

export async function requestWebGpuDevice(adapter, descriptor = {}) {
  if (!adapter || typeof adapter.requestDevice !== "function") {
    throw new Error("Invalid WebGPU adapter");
  }
  return requestGPUDevice(adapter, descriptor);
}

export function installWebGpu(target = globalThis) {
  const s = webGpuSupport(target);
  return {
    installed: [],
    support: s,
    note: s.navigatorGpu
      ? "Native WebGPU present"
      : "Dawn/wgpu not internalized; call await installDawnGpu() if npm `webgpu` is installed"
  };
}
