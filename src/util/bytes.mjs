// GENERATED from src/util/bytes.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Cross-component byte utilities. Preserve byte offsets for views and share
 * one conversion/concatenation implementation across platform adapters.
 */
function toUint8Array(value) {
  if (value instanceof Uint8Array) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  throw new TypeError('Expected an ArrayBuffer or ArrayBuffer view');
}
function concatUint8Arrays(chunks) {
  const views = Array.from(chunks, toUint8Array);
  const total = views.reduce((size, chunk) => size + chunk.byteLength, 0);
  const result = new Uint8Array(total);
  let offset = 0;
  for (const chunk of views) { result.set(chunk, offset); offset += chunk.byteLength; }
  return result;
}
module.exports = { toUint8Array, concatUint8Arrays };

})(module, module.exports);

export default module.exports;
export const { toUint8Array, concatUint8Arrays } = module.exports;
