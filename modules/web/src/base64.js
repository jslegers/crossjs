/**
 * @module base64
 * atob / btoa polyfills for non-browser runtimes.
 */

/**
 * @param {string} str
 * @returns {string}
 */
export function btoaPolyfill(str) {
  if (typeof btoa === "function") return btoa(str);
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
  let output = "";
  const bytes = new TextEncoder().encode(String(str));
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = bytes[i + 1];
    const c = bytes[i + 2];
    const bitmap = (a << 16) | ((b || 0) << 8) | (c || 0);
    output +=
      chars.charAt((bitmap >> 18) & 63) +
      chars.charAt((bitmap >> 12) & 63) +
      (i + 1 < bytes.length ? chars.charAt((bitmap >> 6) & 63) : "=") +
      (i + 2 < bytes.length ? chars.charAt(bitmap & 63) : "=");
  }
  return output;
}

/**
 * @param {string} str
 * @returns {string}
 */
export function atobPolyfill(str) {
  if (typeof atob === "function") return atob(str);
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
  str = String(str).replace(/=+$/, "");
  let output = "";
  for (let i = 0; i < str.length; i += 4) {
    const enc1 = chars.indexOf(str.charAt(i));
    const enc2 = chars.indexOf(str.charAt(i + 1));
    const enc3 = chars.indexOf(str.charAt(i + 2));
    const enc4 = chars.indexOf(str.charAt(i + 3));
    const bitmap = (enc1 << 18) | (enc2 << 12) | ((enc3 & 63) << 6) | (enc4 & 63);
    output += String.fromCharCode((bitmap >> 16) & 255);
    if (enc3 !== 64 && str.charAt(i + 2) !== "=") output += String.fromCharCode((bitmap >> 8) & 255);
    if (enc4 !== 64 && str.charAt(i + 3) !== "=") output += String.fromCharCode(bitmap & 255);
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
