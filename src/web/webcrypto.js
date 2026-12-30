import { getCryptoProvider, createCryptoAdapter } from '../util/crypto.mjs';

/**
 * WebCrypto adapter — prefer native crypto.subtle / node:crypto.webcrypto.
 * No pure-JS SubtleCrypto suite.
 */
export function webCryptoSupport(target = globalThis) {
  const c = target.crypto;
  return {
    crypto: typeof c === "object",
    random: !!(c && typeof c.getRandomValues === "function"),
    subtle: !!(c && c.subtle),
    getRandomValues: !!(c && typeof c.getRandomValues === "function"),
    pureJsSubtle: false
  };
}

export function getCrypto(target = globalThis) {
  if (!target.crypto) throw new Error("WebCrypto unavailable");
  return getCryptoProvider(target.crypto);
}

export function createWebCryptoAdapter(target = globalThis) {
  const support = webCryptoSupport(target);
  const adapter = support.random ? createCryptoAdapter(getCrypto(target)) : null;
  return {
    isSupported: !!(support.subtle || support.random),
    support,
    getRandomValues: (array) => {
      if (!adapter) throw new Error("WebCrypto unavailable");
      return adapter.getRandomValues(array);
    },
    randomUUID: () => {
      if (!adapter) throw new Error("WebCrypto unavailable");
      return adapter.randomUUID();
    },
    get subtle() { return adapter?.subtle || null; },
    ensure: () => ensureWebCrypto(target)
  };
}

export async function ensureWebCrypto(target = globalThis) {
  if (target.crypto?.subtle) return { source: "native", crypto: target.crypto };
  try {
    const { webcrypto } = await import("node:crypto");
    if (webcrypto?.subtle) {
      if (!target.crypto) target.crypto = webcrypto;
      return { source: "node:crypto.webcrypto", crypto: webcrypto };
    }
  } catch {
    /* */
  }
  throw new Error(
    "No WebCrypto SubtleCrypto. Browsers/Node provide it natively. " +
      "CrossJS does not ship a pure-JS crypto suite."
  );
}
