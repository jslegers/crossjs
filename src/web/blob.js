/**
 * @module blob
 */
import { concatUint8Arrays, toUint8Array } from "../util/bytes.mjs";
/** Blob / File / FileReader pure-JS */
function toBytes(parts) {
  const chunks = [];
  const Encoder = globalThis.TextEncoder;
  for (const part of parts) {
    if (part == null) continue;
    if (typeof part === "string") {
      if (typeof Encoder !== "function") throw new Error("TextEncoder is required to encode Blob strings");
      chunks.push(new Encoder().encode(part));
    } else if (part instanceof ArrayBuffer || ArrayBuffer.isView(part)) {
      chunks.push(toUint8Array(part));
    } else if (part._isBlob) {
      chunks.push(toUint8Array(part._buf));
    } else {
      if (typeof Encoder !== "function") throw new Error("TextEncoder is required to encode Blob parts");
      chunks.push(new Encoder().encode(String(part)));
    }
  }
  return concatUint8Arrays(chunks);
}

export function createBlob(parts = [], options = {}) {
  const buf = toBytes(Array.isArray(parts) ? parts : [parts]);
  const type = options.type || "";
  const blob = {
    _isBlob: true,
    _buf: buf,
    size: buf.byteLength,
    type,
    async arrayBuffer() {
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    },
    async text() {
      return new TextDecoder().decode(buf);
    },
    slice(start = 0, end = buf.byteLength, contentType = type) {
      const s = start < 0 ? Math.max(buf.byteLength + start, 0) : start;
      const e = end < 0 ? Math.max(buf.byteLength + end, 0) : end;
      return createBlob([buf.slice(s, e)], { type: contentType });
    },
    stream() {
      const b = buf;
      return {
        getReader() {
          let done = false;
          return {
            async read() {
              if (done) return { value: undefined, done: true };
              done = true;
              return { value: b, done: false };
            },
            releaseLock() {}
          };
        }
      };
    }
  };
  return blob;
}

export function createFile(parts, name, options = {}) {
  const blob = createBlob(parts, options);
  blob.name = String(name);
  blob.lastModified = options.lastModified || Date.now();
  return blob;
}

export function createFileReader() {
  const fr = {
    result: null,
    error: null,
    readyState: 0,
    onload: null,
    onerror: null,
    onloadend: null,
    readAsText(blob) {
      fr.readyState = 1;
      Promise.resolve()
        .then(() => (blob.text ? blob.text() : new TextDecoder().decode(blob._buf)))
        .then((t) => {
          fr.result = t;
          fr.readyState = 2;
          fr.onload && fr.onload({ target: fr });
          fr.onloadend && fr.onloadend({ target: fr });
        })
        .catch((e) => {
          fr.error = e;
          fr.readyState = 2;
          fr.onerror && fr.onerror({ target: fr });
          fr.onloadend && fr.onloadend({ target: fr });
        });
    },
    readAsArrayBuffer(blob) {
      fr.readyState = 1;
      Promise.resolve()
        .then(() => (blob.arrayBuffer ? blob.arrayBuffer() : blob._buf.buffer))
        .then((b) => {
          fr.result = b;
          fr.readyState = 2;
          fr.onload && fr.onload({ target: fr });
          fr.onloadend && fr.onloadend({ target: fr });
        })
        .catch((e) => {
          fr.error = e;
          fr.onerror && fr.onerror({ target: fr });
        });
    },
    readAsDataURL(blob) {
      fr.readyState = 1;
      Promise.resolve()
        .then(async () => {
          const ab = blob.arrayBuffer ? await blob.arrayBuffer() : blob._buf.buffer;
          const bytes = new Uint8Array(ab);
          let bin = "";
          for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
          const b64 = btoa(bin);
          return `data:${blob.type || "application/octet-stream"};base64,${b64}`;
        })
        .then((t) => {
          fr.result = t;
          fr.readyState = 2;
          fr.onload && fr.onload({ target: fr });
          fr.onloadend && fr.onloadend({ target: fr });
        });
    },
    abort() {},
    addEventListener(type, fn) {
      if (type === "load") fr.onload = fn;
      if (type === "error") fr.onerror = fn;
      if (type === "loadend") fr.onloadend = fn;
    },
    removeEventListener() {}
  };
  return fr;
}

export function installBlob(target = globalThis) {
  const installed = [];
  if (typeof target.Blob !== "function") {
    target.Blob = function Blob(parts, options) {
      return createBlob(parts, options);
    };
    installed.push("Blob");
  }
  if (typeof target.File !== "function") {
    target.File = function File(parts, name, options) {
      return createFile(parts, name, options);
    };
    installed.push("File");
  }
  if (typeof target.FileReader !== "function") {
    target.FileReader = function FileReader() {
      return createFileReader();
    };
    installed.push("FileReader");
  }
  return { installed };
}
