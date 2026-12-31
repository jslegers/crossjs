// Needs CompressionStream (Node 18+ and current browsers).
import assert from 'node:assert/strict';
import { compress, decompress, createCrypto } from '../runtime/index.mjs'; // crossjs/util/runtime

const provider = globalThis.crypto ?? (await import('node:crypto')).webcrypto;
const input = new TextEncoder().encode('crossjs '.repeat(500));
const packed = await compress(input, 'gzip');
assert.deepEqual(await decompress(packed, 'gzip'), input);
console.log(`gzip: ${input.length} -> ${packed.length} bytes`);
console.log('uuid:', createCrypto(provider).randomUUID());
