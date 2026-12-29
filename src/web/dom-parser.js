/**
 * @module dom-parser
 * DOMParser subset using parseHTML (text/html only).
 */
import { parseHTML, createDocument } from "./dom-min.js";

/**
 * @returns {{ parseFromString: (str: string, type: string) => object }}
 */
export function createDOMParser() {
  return {
    parseFromString(str, type = "text/html") {
      if (String(type).includes("html")) return parseHTML(str);
      // xml: best-effort same parser
      return parseHTML(str);
    }
  };
}

/**
 * @param {typeof globalThis} [target]
 */
export function installDOMParser(target = globalThis) {
  if (typeof target.DOMParser === "function") return { installed: [] };
  target.DOMParser = function DOMParser() {
    return createDOMParser();
  };
  return { installed: ["DOMParser"] };
}
