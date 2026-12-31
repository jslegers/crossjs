/**
 * Browser/runtime Web Crypto facade over the shared provider contract.
 * Uses native browser Crypto or lazily loads node:crypto.webcrypto only in a detected Node runtime.
 * No pure-JavaScript cryptographic primitives.
 */
import {
  resolveCryptoProvider,
  getCryptoProvider,
  getCryptoCapabilities,
  createCryptoAdapter
} from '../util/crypto.mjs';

export function webCryptoSupport(target = globalThis, provider) {
  const crypto = resolveCryptoProvider(target, provider);
  const capabilities = getCryptoCapabilities(crypto, target);
  return {
    crypto: capabilities.available,
    random: capabilities.random,
    subtle: capabilities.subtle,
    getRandomValues: capabilities.random,
    randomUUID: capabilities.randomUUID,
    digest: capabilities.digest,
    encrypt: capabilities.encrypt,
    decrypt: capabilities.decrypt,
    sign: capabilities.sign,
    verify: capabilities.verify,
    pureJsSubtle: false
  };
}

export function getCrypto(target = globalThis, provider) {
  return getCryptoProvider(provider, target);
}

export function createWebCryptoAdapter(target = globalThis, provider) {
  const crypto = resolveCryptoProvider(target, provider);
  const support = webCryptoSupport(target, crypto);
  const adapter = crypto ? createCryptoAdapter(crypto) : null;
  return {
    isSupported: !!(support.random && support.subtle),
    support,
    provider: crypto,
    getRandomValues: (array) => {
      if (!adapter) throw new Error('WebCrypto unavailable');
      return adapter.getRandomValues(array);
    },
    randomUUID: () => {
      if (!adapter) throw new Error('WebCrypto unavailable');
      return adapter.randomUUID();
    },
    get subtle() { return adapter?.subtle || null; },
    ensure: () => ensureWebCrypto(target, provider)
  };
}

function isNodeRuntime() {
  const process = typeof globalThis !== 'undefined' ? globalThis.process : null;
  return !!(process && process.release?.name === 'node' && process.versions?.node);
}

export async function ensureWebCrypto(target = globalThis, provider) {
  const crypto = resolveCryptoProvider(target, provider);
  if (crypto?.subtle) {
    return { source: provider ? 'injected' : 'native', crypto };
  }
  
  if (!provider && isNodeRuntime()) {
    try {
      const nodeCrypto = await import(/* @vite-ignore */ /* webpackIgnore: true */ 'node:crypto');
      if (nodeCrypto.webcrypto?.subtle) {
        if (target && !target.crypto) {
          try { target.crypto = nodeCrypto.webcrypto; } catch (_) {}
        }
        return { source: 'node:crypto.webcrypto', crypto: nodeCrypto.webcrypto };
      }
    } catch (_) {
      // The Node built-in is only attempted in a detected Node runtime.
    }
  }
  throw new Error(
    'No usable Web Crypto provider. Supply a native Crypto implementation ' +
    'or explicitly inject a compatible provider; CrossJS does not silently ' +
    'install a cryptographic polyfill.'
  );
}
