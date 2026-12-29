/**
 * @module formdata
 */
/** FormData pure-JS — expanded subset (multipart toBlob, iterate, getAll) */
export function createFormData(form) {
  const entries = [];
  const api = {
    append(name, value, filename) {
      const v = value && typeof value === "object" && value._isBlob ? value : String(value);
      entries.push([String(name), v, filename]);
    },
    set(name, value, filename) {
      const n = String(name);
      for (let i = entries.length - 1; i >= 0; i--) if (entries[i][0] === n) entries.splice(i, 1);
      api.append(name, value, filename);
    },
    delete(name) {
      const n = String(name);
      for (let i = entries.length - 1; i >= 0; i--) if (entries[i][0] === n) entries.splice(i, 1);
    },
    get(name) {
      const n = String(name);
      const e = entries.find((x) => x[0] === n);
      return e ? e[1] : null;
    },
    getAll(name) {
      const n = String(name);
      return entries.filter((x) => x[0] === n).map((x) => x[1]);
    },
    has(name) {
      return entries.some((x) => x[0] === String(name));
    },
    *entries() {
      for (const [k, v] of entries) yield [k, v];
    },
    *keys() {
      for (const [k] of entries) yield k;
    },
    *values() {
      for (const [, v] of entries) yield v;
    },
    forEach(cb, thisArg) {
      for (const [k, v] of entries) cb.call(thisArg, v, k, api);
    },
    [Symbol.iterator]() {
      return api.entries();
    },
    async toBlob(boundary = `----crossjs${Date.now()}`) {
      const chunks = [];
      const enc = new TextEncoder();
      for (const [name, value, filename] of entries) {
        chunks.push(enc.encode(`--${boundary}\r\n`));
        if (value && value._isBlob) {
          const fn = filename || value.name || "blob";
          chunks.push(
            enc.encode(
              `Content-Disposition: form-data; name="${name}"; filename="${fn}"\r\nContent-Type: ${value.type || "application/octet-stream"}\r\n\r\n`
            )
          );
          chunks.push(await value.arrayBuffer());
          chunks.push(enc.encode("\r\n"));
        } else {
          chunks.push(enc.encode(`Content-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`));
        }
      }
      chunks.push(enc.encode(`--${boundary}--\r\n`));
      const { createBlob } = await import("./blob.js");
      return createBlob(chunks, { type: `multipart/form-data; boundary=${boundary}` });
    }
  };
  return api;
}

export function installFormData(target = globalThis) {
  if (typeof target.FormData === "function") return { installed: [] };
  target.FormData = function FormData(form) {
    return createFormData(form);
  };
  return { installed: ["FormData"] };
}
