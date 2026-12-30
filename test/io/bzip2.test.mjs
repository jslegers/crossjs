import test from 'node:test';
import assert from 'node:assert/strict';
import { decompressBzip2 } from '../../src/util/io/bzip2.mjs';

const fixture = Uint8Array.from(Buffer.from('QlpoMTFBWSZTWR24RzMAAALfgAAQQAAQAAgQCAAfI95QIAAimhoyGhkaFGjIGjTI0OtE2KmRAqBIX20OLYG9prwJHc3+LuSKcKEgO3COZg==', 'base64'));

test('Bzip2 decoder restores data and validates block CRC', () => {
  assert.equal(new TextDecoder().decode(decompressBzip2(fixture)), 'CrossJS bzip2 decompression fixture\n');
});

test('Bzip2 decoder rejects malformed streams and enforces output limits', () => {
  assert.throws(() => decompressBzip2(new Uint8Array([1, 2, 3])), /Invalid magic|Truncated/);
  assert.throws(() => decompressBzip2(fixture, { maxBytes: 4 }), /maxBytes/);
});

const emptyFixture = Uint8Array.from(Buffer.from('QlpoMRdyRThQkAAAAAA=', 'base64'));
const repeatedFixture = Uint8Array.from(Buffer.from('QlpoMTFBWSZTWaT4ZtcAAeoFAKAAQAAACCAAMMwJqmmpIbUkh4u5IpwoSFJ8M2uA', 'base64'));
const textFixture = Uint8Array.from(Buffer.from('QlpoMTFBWSZTWdhtEKwAMNBfgAAQQAUQCD80TBA6J9wwMAF4ADGmIwjTAAAGNMRhGmAAAE1VU9Iaek9QZHpA0enqm5QJulAncoE+5AnGQJooE4qBM1AnRQJ1UCeygTRQJooE+clAmqgTkoE4KBOagTaQJqoE5qBPiQJqoEzUCeagT8UCZUgTaQJ1UCdFAnCQJhQJsoE3qBMIhS5FAmUgTwkCdigTBQJ4yBNpAmdIE3yBMSBMKBN6gTyUCYUCf5igrJMprIdToGWALkOvwAAIIAKIBB+aJggdE+4YGAC8ABjTEYRpgAADGmIwjTAAACaqpPUNPSekNHpA0PT1TICVlASu4CV9wJXKBK0AlcgJWYEr8AldQJXsBK0AlaQJW4CVqBK5ASswJXMCVtAlagSuYEr3gStQJWYEriBK6ASuygStoErqBK6ASuECVgCVsBK3gSsEKj12oErKBKzgStwErCBK0gStoErhQJXhAlYgSsASt4EryAlYAlf4u5IpwoSF8+sMkA==', 'base64'));

test('Bzip2 handles empty streams, long runs and multiple blocks', () => {
  assert.equal(decompressBzip2(emptyFixture).length, 0);
  assert.equal(new TextDecoder().decode(decompressBzip2(repeatedFixture)), 'A'.repeat(250000));
  assert.equal(new TextDecoder().decode(decompressBzip2(textFixture)), ('CrossJS compression compatibility; ZIP, DEFLATE, Bzip2.\n').repeat(3000));
});

test('Bzip2 validates headers, truncation and block CRCs', () => {
  const badMethod = new Uint8Array(fixture); badMethod[2] = 0x67;
  assert.throws(() => decompressBzip2(badMethod), /Invalid method/);
  const badBlockSize = new Uint8Array(fixture); badBlockSize[3] = 0x30;
  assert.throws(() => decompressBzip2(badBlockSize), /Invalid blocksize/);
  assert.throws(() => decompressBzip2(fixture.subarray(0, 5)), /Truncated bzip2 stream/);
  for (let length = 4; length < fixture.length; length += 2) assert.throws(() => decompressBzip2(fixture.subarray(0, length)), /Truncated|Invalid|Huffman|MTF|out of bound/);
  const badCRC = new Uint8Array(fixture); badCRC[10] ^= 1;
  assert.throws(() => decompressBzip2(badCRC), /CRC mismatch/);
  assert.doesNotThrow(() => decompressBzip2(badCRC, { checkCRC: false }));
});
