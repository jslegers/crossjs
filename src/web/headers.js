/**
 * Headers polyfill (Fetch standard, pure JS).
 * Prefer native Headers when present.
 */
export function headersSupport(target = globalThis) {
  return { Headers: typeof target.Headers === "function" };
}

function normalizeName(name) {
  name = String(name).toLowerCase();
  if (!/^[!#$%&'*+\-.^_`|~0-9a-z]+$/.test(name)) {
    throw new TypeError(`Invalid header name: ${name}`);
  }
  return name;
}

function normalizeValue(value) {
  value = String(value).replace(/^\s+|\s+$/g, "");
  if (/[\x00-\x1f\x7f]/.test(value)) {
    throw new TypeError("Invalid header value");
  }
  return value;
}

export function createHeaders(init) {
  const map = new Map();

  const api = {
    append(name, value) {
      name = normalizeName(name);
      value = normalizeValue(value);
      if (map.has(name)) map.set(name, map.get(name) + ", " + value);
      else map.set(name, value);
    },
    delete(name) {
      map.delete(normalizeName(name));
    },
    get(name) {
      const v = map.get(normalizeName(name));
      return v === undefined ? null : v;
    },
    has(name) {
      return map.has(normalizeName(name));
    },
    set(name, value) {
      map.set(normalizeName(name), normalizeValue(value));
    },
    forEach(cb, thisArg) {
      for (const [k, v] of map) cb.call(thisArg, v, k, api);
    },
    keys() {
      return map.keys();
    },
    values() {
      return map.values();
    },
    entries() {
      return map.entries();
    },
    [Symbol.iterator]() {
      return map.entries();
    },
    getSetCookie() {
      // Minimal: not tracking multiple Set-Cookie specially
      const v = map.get("set-cookie");
      return v ? [v] : [];
    }
  };

  if (init) {
    if (Array.isArray(init)) {
      for (const pair of init) {
        if (!pair || pair.length !== 2) throw new TypeError("Invalid headers init");
        api.append(pair[0], pair[1]);
      }
    } else if (typeof init.forEach === "function") {
      init.forEach((v, k) => api.append(k, v));
    } else if (typeof init === "object") {
      for (const k of Object.keys(init)) api.append(k, init[k]);
    }
  }
  return api;
}

export function installHeaders(target = globalThis) {
  if (typeof target.Headers === "function") return { installed: [] };
  target.Headers = class Headers {
    #h;
    constructor(init) {
      this.#h = createHeaders(init);
    }
    append(n, v) {
      return this.#h.append(n, v);
    }
    delete(n) {
      return this.#h.delete(n);
    }
    get(n) {
      return this.#h.get(n);
    }
    has(n) {
      return this.#h.has(n);
    }
    set(n, v) {
      return this.#h.set(n, v);
    }
    forEach(cb, t) {
      return this.#h.forEach(cb, t);
    }
    keys() {
      return this.#h.keys();
    }
    values() {
      return this.#h.values();
    }
    entries() {
      return this.#h.entries();
    }
    [Symbol.iterator]() {
      return this.#h[Symbol.iterator]();
    }
    getSetCookie() {
      return this.#h.getSetCookie();
    }
  };
  return { installed: ["Headers"] };
}
