/**
 * @module canvas
 * Native canvas first. In Node, falls back to the optional `canvas` package
 * (node-canvas); CrossJS does not rasterize in JavaScript.
 */
import { createOptionalLoader } from "../util/optional-import.mjs";
import { DOMMatrix, DOMPoint } from "./geometry.js";

export { DOMMatrix, DOMPoint };

// A variable specifier keeps bundlers from requiring the optional package.
const nativeCanvas = createOptionalLoader();
const packageName = "canvas";
const importCanvas = () => import(/* @vite-ignore */ /* webpackIgnore: true */ packageName);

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
 * @param {{ target?: any, importer?: () => Promise<any> }} [options]
 * @returns {Promise<any>} an OffscreenCanvas, canvas element or node-canvas Canvas
 */
export async function createCanvas(width, height, { target = globalThis, importer = importCanvas } = {}) {
  for (const n of [width, height]) {
    if (!Number.isInteger(n) || n < 0) throw new RangeError("Canvas dimensions must be non-negative integers");
  }
  if (typeof target.OffscreenCanvas === "function") return new target.OffscreenCanvas(width, height);
  if (typeof target.document?.createElement === "function") {
    const canvas = target.document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  const { module, error } = await nativeCanvas.load(importer);
  const create = module?.createCanvas || module?.default?.createCanvas;
  if (!create) throw new Error(`No native canvas; install the optional "canvas" package. ${error || ""}`.trim());
  return create(width, height);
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
