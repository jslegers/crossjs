import { createCrypto, compress, decompress } from '../runtime/index.mjs';

let provider = globalThis.crypto;
if (!provider && typeof process !== 'undefined' && process.versions?.node) {
  provider = (await import('node:crypto')).webcrypto;
}
const crypto = createCrypto(provider);
console.log('UUID:', crypto.randomUUID());

if (typeof CompressionStream === 'function' && typeof DecompressionStream === 'function') {
  const input = new TextEncoder().encode('CrossJS runtime example '.repeat(20));
  const compressed = await compress(input, 'gzip');
  const restored = await decompress(compressed, 'gzip');
  console.log('Round-trip:', new TextDecoder().decode(restored) === new TextDecoder().decode(input));
} else {
  console.log('Gzip streams are unavailable in this host.');
}
