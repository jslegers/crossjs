import { getWebGPU, webGPUAvailable, requestGPUAdapter, requestGPUDevice, loadDawn, createDawnGPU } from "../util/webgpu.mjs";

/**
 * Report native WebGPU capability without loading a native backend.
 * @publicApi
 * @module web.webgpu
 */
export function webGpuSupport(target = globalThis) {
  const gpu = getWebGPU(target);
  return {
    navigatorGpu: webGPUAvailable(target),
    GPU: typeof target.GPU === "function" || typeof target.GPUAdapter === "function",
    nodeRuntime: !!(target.process && target.process.versions && target.process.versions.node),
    native: !!gpu,
    note: "WebGPU uses the host API; Node can opt into Dawn through the optional webgpu package."
  };
}

/** Load the optional Dawn Node binding without making it a package dependency. */
export async function tryLoadDawn() {
  const dawn = await loadDawn();
  return dawn ? { module: dawn.module, source: "webgpu", kind: "dawn-node", create: dawn.create, globals: dawn.globals } : {
    module: null, source: null, kind: null,
    error: "Dawn is unavailable. Install it with: npm install webgpu"
  };
}

/** Install Dawn on a Node target without overwriting existing WebGPU globals. */
export async function installDawnGpu(target = globalThis, dawnOptions = []) {
  try {
    const gpu = await createDawnGPU(target, dawnOptions);
    return gpu ? { installed: true, source: "webgpu", kind: "dawn-node", gpu } : {
      installed: false, error: "Dawn is unavailable. Install it with: npm install webgpu"
    };
  } catch (error) {
    return { installed: false, error: error && error.message || String(error) };
  }
}

/** Resolve an existing browser/Node WebGPU provider, optionally loading Dawn in Node. */
export async function resolveWebGpu(target = globalThis, options = {}) {
  let gpu = getWebGPU(target);
  let source = "native";
  if (!gpu && options.tryDawn !== false) {
    const installed = await installDawnGpu(target, options.dawnOptions || []);
    if (installed.installed) {
      gpu = installed.gpu || getWebGPU(target);
      source = installed.source || "dawn";
    }
  }
  if (!gpu) return {
    source: null, adapter: null, dawnInternalized: false,
    error: "WebGPU unavailable. Browsers require a WebGPU-capable engine; Node requires optional npm package webgpu."
  };
  try {
    const adapter = await requestGPUAdapter(gpu, options.adapterOptions || {});
    return { source, adapter, gpu, dawn: source !== "native" };
  } catch (error) {
    return { source, adapter: null, gpu, error: error && error.message || String(error), dawn: source !== "native" };
  }
}

/** Request a device from a validated WebGPU adapter. */
export async function requestWebGpuDevice(adapter, descriptor = {}) {
  return requestGPUDevice(adapter, descriptor);
}

/** Native-first installer; it never replaces an existing WebGPU implementation. */
export function installWebGpu(target = globalThis) {
  const support = webGpuSupport(target);
  return {
    installed: [],
    support,
    note: support.navigatorGpu ? "Native WebGPU present" : "Call installDawnGpu() to opt into the optional Node Dawn backend."
  };
}
