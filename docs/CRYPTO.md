# Cryptography architecture

CrossJS treats Web Crypto as the shared cross-runtime contract and keeps Node's
legacy/full `node:crypto` API as a separate Node-only surface.

## Provider model

- **Browser:** use the browser's native `globalThis.crypto` and
  `crypto.subtle`. Web Crypto's secure-context requirements and algorithm
  support remain properties of the browser.
- **Node.js:** use the native `node:crypto` module for Node-specific operations.
  Its `webcrypto` export is the provider for code that wants the Web Crypto
  contract. `crossjs/node/crypto` is an exact native passthrough: Node's
  `Buffer` return types, callbacks, errors, constants and complete API are
  preserved.
- **Other compatible providers:** pass a provider explicitly to
  `crossjs/util/crypto` or `crossjs/web/webcrypto`. CrossJS does not silently
  replace the host's provider or install a cryptographic polyfill.

The shared utility layer provides:

- `resolveCryptoProvider(target, provider)` and `getCryptoProvider()` for
  explicit provider resolution.
- `getCryptoCapabilities()` for reporting available API operations.
- `createCryptoAdapter()` for secure random values and UUID generation.
- `createCrypto()` for a provider that also exposes `SubtleCrypto`.
- `secureRandomBytes()`, which chunks requests at Web Crypto's 65,536-byte
  per-call limit.

Capability reporting describes method availability, not algorithm support.
Callers must still handle provider-specific algorithm support and operation
errors. CrossJS does not implement cryptographic primitives in JavaScript.

## Usage

### Browser

```js
import { createWebCryptoAdapter, ensureWebCrypto } from 'crossjs/web/webcrypto';

const provider = await ensureWebCrypto();
const crypto = createWebCryptoAdapter(globalThis, provider.crypto);
const key = await crypto.subtle.generateKey(
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt', 'decrypt']
);
```

### Node.js

```js
import { webcrypto, createHash, randomBytes } from 'crossjs/node/crypto';
import { createCrypto } from 'crossjs/util/crypto';

const crypto = createCrypto(webcrypto);
const digest = await crypto.subtle.digest(
  'SHA-256',
  new TextEncoder().encode('CrossJS')
);
const hash = createHash('sha256').update('CrossJS').digest();
const nonce = randomBytes(12); // Native Node Buffer
```

## PeculiarVentures integrations

These projects are useful references and optional provider integrations, not
mandatory CrossJS runtime dependencies:

- `@peculiar/webcrypto` is MIT-licensed and implements a Node-backed Web Crypto
  provider. Its upstream README explicitly labels the package suitable for
  research and experimentation pending further code and security review. Its
  v2 release requires Node `^20.19.0 || >=22.12.0`, so it cannot be a default
  dependency while CrossJS supports Node 18. Use only as an explicitly
  installed/injected provider after evaluating that warning and its peer
  dependencies.
- `webcrypto-core` is common validation/provider infrastructure for authors
  of Web Crypto polyfills. It is not a cryptographic engine and is not needed
  by ordinary CrossJS consumers.
- `webcrypto-liner` smooths browser implementation differences but carries a
  large legacy dependency tree. CrossJS should prefer native browser Web Crypto
  and test actual operation support rather than install this wrapper by default.
- `node-webcrypto-ossl` is deprecated upstream.
- `node-webcrypto-p11` is relevant to applications that explicitly need
  PKCS#11/HSM-backed keys. Keep it external and inject its provider; do not
  bundle PKCS#11 native modules or credentials into CrossJS.
- `@peculiar/x509` and PKI.js illustrate provider injection for certificate
  and PKI operations. They are useful downstream interoperability targets, not
  replacements for the Web Crypto API.

## Security and compatibility rules

1. Never implement `timingSafeEqual` with a JavaScript comparison loop. Use
   Node's native constant-time primitive or report it unavailable.
2. Never substitute `Uint8Array` for Node's `Buffer` in the Node crypto API.
3. Do not silently downgrade from `SubtleCrypto` to an experimental pure-JS
   implementation.
4. Keep `CryptoKey` instances tied to their creating provider. Do not serialize
   or translate opaque keys implicitly between providers.
5. Do not claim that a provider supports an algorithm because it exposes
   `subtle`; test the actual operation and handle rejection.
6. Keep provider loading explicit and lazy. Native browser and Node providers
   must remain the default.
7. Validate interoperability with Web Platform Tests and real Node/browser
   implementations. A third-party polyfill's own test suite is not a substitute
   for conformance tests.
