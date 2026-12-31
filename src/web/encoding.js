/**
 * TextEncoder / TextDecoder pure-JS fallbacks (UTF-8 only).
 * Native first; the fallback is the shared web/polyfills/text-encoding implementation.
 */
import polyfill from "./polyfills/text-encoding.mjs";

export function encodingSupport(target = globalThis) {
  return {
    TextEncoder: typeof target.TextEncoder === "function",
    TextDecoder: typeof target.TextDecoder === "function"
  };
}

const encoderClass = () => (typeof TextEncoder === "function" ? TextEncoder : polyfill.TextEncoder);
const decoderClass = () => (typeof TextDecoder === "function" ? TextDecoder : polyfill.TextDecoder);

export function createTextEncoder() {
  return new (encoderClass())();
}

export function createTextDecoder(label = "utf-8", options = {}) {
  return new (decoderClass())(label, options);
}

export function installEncoding(target = globalThis) {
  const installed = [];
  for (const name of ["TextEncoder", "TextDecoder"]) {
    if (typeof target[name] !== "function") {
      target[name] = polyfill[name];
      installed.push(name);
    }
  }
  return { installed };
}
