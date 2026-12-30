/**
 * Native-first WebGL context resolution for browsers and Node.js.
 *
 * Browser contexts use the supplied canvas, OffscreenCanvas or DOM canvas.
 * Node.js can opt into the separately installed BSD-2-Clause `gl`
 * (headless-gl) package. No backend is loaded or initialized at import time.
 *
 * @publicApi
 * @module web.webgl
 */

/** Return non-invasive WebGL capability hints without creating a context. */
export function webGLSupport(target = globalThis) {
  const node = typeof target.process?.versions?.node === "string";
  return {
    webgl2: typeof target.WebGL2RenderingContext === "function",
    webgl1: typeof target.WebGLRenderingContext === "function" ||
      typeof target.WebGL2RenderingContext === "function",
    offscreenCanvas: typeof target.OffscreenCanvas === "function",
    domCanvas: typeof target.document?.createElement === "function",
    node,
    headlessGL: null,
    contextProbeRequired: true
  };
}

/**
 * Load the optional Node headless-gl package on demand.
 * An importer can be supplied for testing or custom module resolution.
 */
export async function loadHeadlessGL(importer = specifier => import(/* @vite-ignore */ /* webpackIgnore: true */ specifier)) {
  if (typeof process === "undefined" || !process.versions?.node) return null;
  try {
    const imported = await importer("gl");
    const candidate = imported?.default || imported;
    const createGL = typeof candidate === "function"
      ? candidate
      : candidate?.default;
    if (typeof createGL !== "function") {
      throw new TypeError("The optional gl package does not export a context factory");
    }
    return { createGL, module: candidate, source: "headless-gl" };
  } catch (error) {
    if (error?.code === "ERR_MODULE_NOT_FOUND" ||
        error?.code === "MODULE_NOT_FOUND" ||
        error?.code === "ERR_PACKAGE_PATH_NOT_EXPORTED") return null;
    throw error;
  }
}

function createHostCanvas(target, width, height) {
  if (typeof target.OffscreenCanvas === "function") {
    return new target.OffscreenCanvas(width, height);
  }
  if (typeof target.document?.createElement === "function") {
    const canvas = target.document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  return null;
}

function validateDimensions(width, height) {
  for (const value of [width, height]) {
    if (!Number.isSafeInteger(value) || value <= 0) {
      throw new RangeError("WebGL dimensions must be positive safe integers");
    }
  }
}

/**
 * Resolve an actual WebGL context.
 *
 * @param {{
 *   width?: number, height?: number, version?: 1|2,
 *   backend?: "auto"|"native"|"headless",
 *   canvas?: any, target?: any, attributes?: WebGLContextAttributes,
 *   importer?: (specifier:string)=>Promise<any>,
 *   fallbackToWebGL1?: boolean
 * }} [options]
 * @returns {Promise<{context:any, canvas:any, source:"native"|"headless-gl", version:1|2}>}
 */
export async function resolveWebGL(options = {}) {
  const {
    width = 1,
    height = 1,
    version = 2,
    backend = "auto",
    target = globalThis,
    attributes = {},
    importer,
    fallbackToWebGL1 = false
  } = options;
  validateDimensions(width, height);
  if (version !== 1 && version !== 2) throw new TypeError("WebGL version must be 1 or 2");
  if (!["auto", "native", "headless"].includes(backend)) {
    throw new TypeError(`Unknown WebGL backend: ${backend}`);
  }

  let canvas = options.canvas || null;
  if (backend !== "headless") {
    canvas ||= createHostCanvas(target, width, height);
    if (canvas && typeof canvas.getContext === "function") {
      const requested = version === 2 ? ["webgl2"] : ["webgl"];
      if (version === 2 && fallbackToWebGL1) requested.push("webgl");
      for (const name of requested) {
        const context = canvas.getContext(name, attributes);
        if (context) {
          return {
            context,
            canvas,
            source: "native",
            version: name === "webgl2" ? 2 : 1
          };
        }
      }
    }
    if (backend === "native") {
      throw new Error("WebGL is unavailable: a native context could not be created on the supplied host canvas");
    }
  }

  if (backend !== "native") {
    const loaded = await loadHeadlessGL(importer);
    if (loaded) {
      const glOptions = version === 2 ? { contextType: "webgl2" } : undefined;
      const context = loaded.createGL(width, height, attributes, glOptions);
      if (context) {
        return {
          context,
          canvas: context.canvas || null,
          source: "headless-gl",
          version
        };
      }
    }
  }

  throw new Error(
    "WebGL is unavailable. Use a browser/OffscreenCanvas context or explicitly install the optional Node.js 'gl' package (headless-gl)."
  );
}

/** Resolve a WebGL context and return the context directly. */
export async function createWebGLContext(width, height, options = {}) {
  return (await resolveWebGL({ ...options, width, height })).context;
}

/**
 * Release a context where the host exposes an explicit destruction mechanism.
 * Browser contexts use WEBGL_lose_context; headless-gl may expose
 * STACKGL_destroy_context.
 */
export function destroyWebGLContext(context) {
  if (!context) return false;
  const stackgl = context.getExtension?.("STACKGL_destroy_context");
  if (typeof stackgl?.destroy === "function") {
    stackgl.destroy();
    return true;
  }
  const lose = context.getExtension?.("WEBGL_lose_context");
  if (typeof lose?.loseContext === "function") {
    lose.loseContext();
    return true;
  }
  return false;
}

/** Probe a real context and release it immediately afterwards. */
export async function probeWebGL(options = {}) {
  let resolved;
  try {
    resolved = await resolveWebGL({ ...options, width: 1, height: 1 });
    return { available: true, version: resolved.version, source: resolved.source };
  } catch (error) {
    return { available: false, version: null, source: null, error: error.message };
  } finally {
    if (resolved) destroyWebGLContext(resolved.context);
  }
}
