/**
 * @module canvas
 * Browser-compatible Canvas interfaces with host-first selection and an optional
 * Node/Cairo backend; the dependency-free software renderer is the final fallback.
 */
import { createOptionalLoader } from "../util/optional-import.mjs";
import { DOMMatrix, DOMPoint } from "./geometry.js";
import { SoftwareCanvas, ImageData } from "./canvas-2d.js";

export { DOMMatrix, DOMPoint, SoftwareCanvas, ImageData as SoftwareImageData };

// A variable specifier keeps bundlers from following the Node-only native addon.
const nativeCanvas = createOptionalLoader();
const nodeCanvasPath = "../node/canvas/index.js";
const importCanvas = () => import(/* @vite-ignore */ /* webpackIgnore: true */ nodeCanvasPath);

export function canvasSupport(target = globalThis) {
  const element = typeof target.document?.createElement === "function"
    ? target.document.createElement("canvas")
    : null;
  const context = element?.getContext?.("2d");
  return {
    OffscreenCanvas: typeof target.OffscreenCanvas === "function",
    HTMLCanvasElement: !!element && typeof element.getContext === "function",
    CanvasRenderingContext2D: typeof target.CanvasRenderingContext2D === "function" || !!context,
    ImageData: typeof target.ImageData === "function",
    DOMMatrix: typeof target.DOMMatrix === "function",
    DOMPoint: typeof target.DOMPoint === "function",
    software: true,
    node: typeof target.process?.versions?.node === "string"
  };
}

/**
 * Probe the optional Cairo backend without making it a requirement for browser
 * consumers. The returned `cairo` flag means the native addon loaded successfully.
 * @publicApi
 * @function detectCanvasFeatures
 * @param {{ target?: any, importer?: () => Promise<any> }} [options]
 * @returns {Promise<{ OffscreenCanvas: boolean, HTMLCanvasElement: boolean, CanvasRenderingContext2D: boolean, ImageData: boolean, DOMMatrix: boolean, DOMPoint: boolean, software: boolean, node: boolean, cairo: boolean, cairoVersion: string|null }>}
 */
export async function detectCanvasFeatures({ target = globalThis, importer = importCanvas } = {}) {
  const features = canvasSupport(target);
  let cairo = false;
  let cairoVersion = null;
  if (features.node) {
    try {
      const loaded = await importer();
      const api = loaded?.default || loaded;
      cairo = typeof api?.createCanvas === "function";
      cairoVersion = api?.cairoVersion || null;
    } catch {
      // The addon is optional: missing binaries or system libraries are normal.
    }
  }
  return { ...features, cairo, cairoVersion };
}

/**
 * @param {number} width
 * @param {number} height
 * @param {{ backend?: "auto"|"cairo"|"javascript", target?: any, importer?: () => Promise<any> }} [options]
 *   "auto" prefers the host canvas, then Cairo, then JavaScript.
 * @returns {Promise<any>} an OffscreenCanvas, canvas element, node-canvas Canvas or SoftwareCanvas
 */
export async function createCanvas(width, height, { backend = "auto", target = globalThis, importer = importCanvas } = {}) {
  for (const n of [width, height]) {
    if (!Number.isInteger(n) || n < 0) throw new RangeError("Canvas dimensions must be non-negative integers");
  }
  if (!["auto", "cairo", "javascript"].includes(backend)) throw new TypeError(`Unknown canvas backend: ${backend}`);
  if (backend === "javascript") return new SoftwareCanvas(width, height);
  if (backend === "auto") {
    if (typeof target.OffscreenCanvas === "function") return new target.OffscreenCanvas(width, height);
    if (typeof target.document?.createElement === "function") {
      const canvas = target.document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      return canvas;
    }
  }
  const { module, error } = await nativeCanvas.load(importer);
  const create = module?.createCanvas || module?.default?.createCanvas;
  if (create) return create(width, height);
  if (backend === "cairo") throw new Error(`Cairo canvas is not built; run "npm run build:canvas". ${error || ""}`.trim());
  return new SoftwareCanvas(width, height);
}

/**
 * Encode any canvas returned by createCanvas() as PNG bytes.
 * @param {any} canvas
 * @returns {Promise<Uint8Array>}
 */
export async function canvasToPNG(canvas) {
  let blob;
  if (typeof canvas?.convertToBlob === "function") blob = await canvas.convertToBlob({ type: "image/png" });
  else if (typeof canvas?.toBlob === "function") {
    blob = await new Promise((resolve, reject) =>
      canvas.toBlob(b => (b ? resolve(b) : reject(new Error("Canvas encoding failed"))), "image/png"));
  } else if (typeof canvas?.toBuffer === "function") return new Uint8Array(canvas.toBuffer("image/png"));
  else throw new TypeError("Unsupported canvas object");
  return new Uint8Array(await blob.arrayBuffer());
}

export function installCanvas(target = globalThis) {
  const installed = [];
  for (const [name, value] of [["DOMMatrix", DOMMatrix], ["DOMPoint", DOMPoint]]) {
    if (typeof target[name] !== "function") {
      target[name] = value;
      installed.push(name);
    }
  }
  return { installed };
}
