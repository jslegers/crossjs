/**
 * @module custom-elements
 * Lightweight Custom Elements + Shadow DOM registry (no layout).
 * Prefer native browser implementations when present.
 */

/**
 * @typedef {object} CustomElementRegistryLite
 * @property {(name: string, ctor: Function, options?: object) => void} define
 * @property {(name: string) => Function|undefined} get
 * @property {(name: string) => Promise<Function>} whenDefined
 */

/**
 * Create an in-memory customElements registry.
 * @returns {CustomElementRegistryLite}
 */
export function createCustomElementRegistry() {
  const map = new Map();
  const waiters = new Map();
  return {
    define(name, ctor) {
      const n = String(name).toLowerCase();
      if (map.has(n)) throw new Error(`NotSupportedError: ${n} already defined`);
      map.set(n, ctor);
      const w = waiters.get(n) || [];
      w.forEach((r) => r(ctor));
      waiters.delete(n);
    },
    get(name) {
      return map.get(String(name).toLowerCase());
    },
    whenDefined(name) {
      const n = String(name).toLowerCase();
      if (map.has(n)) return Promise.resolve(map.get(n));
      return new Promise((resolve) => {
        if (!waiters.has(n)) waiters.set(n, []);
        waiters.get(n).push(resolve);
      });
    }
  };
}

/**
 * Attach a minimal open shadow root to a host element-like object.
 * @param {object} host
 * @param {{mode?: string}} [init]
 */
export function attachShadow(host, init = { mode: "open" }) {
  const root = {
    host,
    mode: init.mode || "open",
    childNodes: [],
    appendChild(c) {
      this.childNodes.push(c);
      return c;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    innerHTML: ""
  };
  host.shadowRoot = init.mode === "open" ? root : null;
  host._shadowRoot = root;
  return root;
}

/**
 * @param {typeof globalThis} [target]
 */
export function installCustomElements(target = globalThis) {
  const installed = [];
  if (!target.customElements) {
    target.customElements = createCustomElementRegistry();
    installed.push("customElements");
  }
  return { installed, attachShadow };
}
