import {
  getWebGPU, webGPUAvailable, requestGPUAdapter, requestGPUDevice,
  loadDawn, createDawnGPU
} from "../util/webgpu.mjs";

/**
 * Report native WebGPU capability without loading a native backend.
 * @publicApi
 * @module web.webgpu
 * @see https://github.com/dawn-gpu/node-webgpu
 */
export function webGpuSupport(target = globalThis) {
  const gpu = getWebGPU(target);
  return {
    navigatorGpu: webGPUAvailable(target),
    GPU: typeof target.GPU === "function" || typeof target.GPUAdapter === "function",
    dawnInternalized: false,
    wgpuInternalized: false,
    pureJsPolyfill: false,
    native: !!gpu,
    nodeRuntime: !!(target.process && target.process.versions && target.process.versions.node),
    note:
      "Dawn/wgpu are native (C++/Rust) and are not internalized in CrossJS. " +
      "Use browser navigator.gpu, optional npm webgpu (Dawn node), or external Playwright+Chromium."
  };
}

/**
 * Try to load a Dawn-backed Node binding (npm package webgpu from dawn-gpu/node-webgpu).
 * Does not download or vendor native binaries.
 */
export async function tryLoadDawn() {
  const dawn = await loadDawn();
  return dawn || {
    module: null,
    source: null,
    kind: null,
    error:
      "No Dawn/WebGPU Node binding found. Install optional: npm install webgpu " +
      "(https://github.com/dawn-gpu/node-webgpu). Dawn/wgpu binaries are not shipped inside CrossJS."
  };
}

/**
 * Install Dawn globals onto a target (Node) when an optional provider is present.
 * Existing native navigator.gpu providers are never overwritten.
 */
export async function installDawnGpu(target = globalThis, dawnOptions = []) {
  if (getWebGPU(target)) return { installed: false, error: "A WebGPU provider is already present" };
  const dawn = await loadDawn();
  if (!dawn) {
    return {
      installed: false,
      error: "No Dawn/WebGPU Node binding found. Install optional: npm install webgpu"
    };
  }
  const gpu = await createDawnGPU(target, dawnOptions, undefined, dawn);
  if (!gpu) return { installed: false, error: "Unrecognized Dawn binding shape" };
  return { installed: true, source: dawn.source, kind: dawn.kind };
}

/** Resolve a native browser or optional Node Dawn WebGPU provider. */
export async function resolveWebGpu(target = globalThis, options = {}) {
  let gpu = getWebGPU(target);
  let source = "native";
  if (!gpu && options.tryDawn !== false) {
    const installed = await installDawnGpu(target, options.dawnOptions || []);
    if (installed.installed) {
      gpu = getWebGPU(target);
      source = installed.source || "dawn";
    }
  }

  if (!gpu) {
    return {
      source: null,
      adapter: null,
      dawnInternalized: false,
      error:
        "WebGPU unavailable. Dawn/wgpu are native and not internalized. " +
        "Browser: use Chromium/Firefox with WebGPU. Node: npm install webgpu (Dawn) " +
        "or use external Playwright + Chromium. See src/web/docs/STRATEGY.md"
    };
  }

  try {
    const adapter = await requestGPUAdapter(gpu, options.adapterOptions || {});
    return source === "native" ? { source, adapter, gpu } : { source, adapter, gpu, dawn: true };
  } catch (error) {
    if (error && error.message === "No compatible WebGPU adapter is available") {
      return source === "native"
        ? { source, adapter: null, error: "requestAdapter returned null (no suitable GPU)" }
        : { source, adapter: null, gpu, dawn: true };
    }
    throw error;
  }
}

/** Request a device from a validated WebGPU adapter. */
export async function requestWebGpuDevice(adapter, descriptor = {}) {
  if (!adapter || typeof adapter.requestDevice !== "function") {
    throw new Error("Invalid WebGPU adapter");
  }
  return requestGPUDevice(adapter, descriptor);
}

/** Native-first installer; it never replaces an existing WebGPU implementation. */
export function installWebGpu(target = globalThis) {
  const support = webGpuSupport(target);
  return {
    installed: [],
    support,
    note: support.navigatorGpu
      ? "Native WebGPU present"
      : "Dawn/wgpu not internalized; call await installDawnGpu() if npm webgpu is installed"
  };
}
