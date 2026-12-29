/**
 * @module base64
 * atob / btoa polyfills for non-browser runtimes.
 */

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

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
  if (typeof btoa === "function") return btoa(str);
  str = String(str);
  let output = "";
  for (let i = 0; i < str.length; i += 3) {
    let bitmap = 0;
    for (let j = 0; j < 3; j++) {
      const code = i + j < str.length ? str.charCodeAt(i + j) : 0;
      if (code > 255) throw invalidCharacter();
      bitmap = (bitmap << 8) | code;
    }
    output +=
      CHARS[bitmap >> 18] +
      CHARS[(bitmap >> 12) & 63] +
      (i + 1 < str.length ? CHARS[(bitmap >> 6) & 63] : "=") +
      (i + 2 < str.length ? CHARS[bitmap & 63] : "=");
  }
  return output;
}

/**
 * @param {string} str
 * @returns {string}
 */
export function atobPolyfill(str) {
  if (typeof atob === "function") return atob(str);
  str = String(str).replace(/[\t\n\f\r ]/g, "");
  if (str.length % 4 === 0) str = str.replace(/==?$/, "");
  if (str.length % 4 === 1 || /[^A-Za-z0-9+/]/.test(str)) throw invalidCharacter();
  let output = "";
  let buffer = 0;
  let bits = 0;
  for (const char of str) {
    buffer = ((buffer << 6) | CHARS.indexOf(char)) & 0xffffff;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      output += String.fromCharCode((buffer >> bits) & 255);
    }
  }
  return output;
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
