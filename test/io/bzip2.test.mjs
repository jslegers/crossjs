import test from 'node:test';
import assert from 'node:assert/strict';
import { decompressBzip2 } from '../../src/io/bzip2.mjs';

const fixture = Uint8Array.from(Buffer.from('QlpoMTFBWSZTWR24RzMAAALfgAAQQAAQAAgQCAAfI95QIAAimhoyGhkaFGjIGjTI0OtE2KmRAqBIX20OLYG9prwJHc3+LuSKcKEgO3COZg==', 'base64'));

test('Bzip2 decoder restores data and validates block CRC', () => {
  assert.equal(new TextDecoder().decode(decompressBzip2(fixture)), 'CrossJS bzip2 decompression fixture\n');
});

test('Bzip2 decoder rejects malformed streams and enforces output limits', () => {
  assert.throws(() => decompressBzip2(new Uint8Array([1, 2, 3])), /Invalid magic|Truncated/);
  assert.throws(() => decompressBzip2(fixture, { maxBytes: 4 }), /maxBytes/);
});
