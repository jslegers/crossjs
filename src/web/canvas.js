/**
 * @module canvas
 * Picks a canvas: the host's own, then the vendored node-canvas (Cairo) if its
 * native binary is present in Node, then the JavaScript renderer.
 */
import { createOptionalLoader } from "../util/optional-import.mjs";
import { DOMMatrix, DOMPoint } from "./geometry.js";
import { SoftwareCanvas, ImageData } from "./canvas-2d.js";

export { DOMMatrix, DOMPoint, SoftwareCanvas, ImageData as SoftwareImageData };

// A variable specifier keeps bundlers from following the Node-only native addon.
const nativeCanvas = createOptionalLoader();
const nodeCanvasPath = "../node/vendor/node-canvas/index.js";
const importCanvas = () => import(/* @vite-ignore */ /* webpackIgnore: true */ nodeCanvasPath);

export function canvasSupport(target = globalThis) {
  return {
    OffscreenCanvas: typeof target.OffscreenCanvas === "function",
    HTMLCanvasElement: typeof target.document?.createElement === "function",
    DOMMatrix: typeof target.DOMMatrix === "function",
    DOMPoint: typeof target.DOMPoint === "function"
  };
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
