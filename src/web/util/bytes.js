/**
 * Shared byte helpers used by Web feature implementations.
 * Byte conversion and concatenation belong here rather than being duplicated
 * in Blob, stream and body adapters.
 */

/** Convert an ArrayBuffer or view to a Uint8Array view without copying. */
export function toUint8Array(value) {
  if (value instanceof Uint8Array) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  throw new TypeError("Expected an ArrayBuffer or ArrayBuffer view");
}

/** Concatenate byte chunks into one independently-owned Uint8Array. */
export function concatUint8Arrays(chunks) {
  const views = Array.from(chunks, toUint8Array);
  const total = views.reduce((size, chunk) => size + chunk.byteLength, 0);
  const result = new Uint8Array(total);
  let offset = 0;
  for (const chunk of views) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}
