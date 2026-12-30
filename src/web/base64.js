/**
 * @module base64
 * atob / btoa polyfills for non-browser runtimes.
 */
import { encodeBase64, decodeBase64 } from "../util/bytes.mjs";

function invalidCharacter() {
  const error = new Error("Invalid character");
  error.name = "InvalidCharacterError";
  return error;
}

/**
 * @param {string} str characters in the range U+0000-U+00FF
 * @returns {string}
 */
export function btoaPolyfill(str) {
  str = String(str);
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code > 255) throw invalidCharacter();
    bytes[i] = code;
  }
  return encodeBase64(bytes);
}

/**
 * @param {string} str
 * @returns {string}
 */
export function atobPolyfill(str) {
  str = String(str).replace(/[\\t\\n\\f\\r ]/g, "");
  if (str.length % 4 === 0) str = str.replace(/==?$/, "");
  if (str.length % 4 === 1 || /[^A-Za-z0-9+/]/.test(str)) throw invalidCharacter();
  try {
    const bytes = decodeBase64(str);
    let output = "";
    for (let i = 0; i < bytes.length; i += 0x8000) {
      output += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return output;
  } catch {
    throw invalidCharacter();
  }
}

/**
 * @param {typeof globalThis} [target]
 */
export function installBase64(target = globalThis) {
  const installed = [];
  if (typeof target.btoa !== "function") {
    target.btoa = btoaPolyfill;
    installed.push("btoa");
  }
  if (typeof target.atob !== "function") {
    target.atob = atobPolyfill;
    installed.push("atob");
  }
  return { installed };
}
