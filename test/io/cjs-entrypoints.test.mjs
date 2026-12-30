import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { crc32, createZip, readZip, decompressBzip2 } = require('../../src/util/io/index.cjs');
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const bzipFixture = Uint8Array.from(Buffer.from('QlpoMTFBWSZTWR24RzMAAALfgAAQQAAQAAgQCAAfI95QIAAimhoyGhkaFGjIGjTI0OtE2KmRAqBIX20OLYG9prwJHc3+LuSKcKEgO3COZg==', 'base64'));
const emptyBzip = Uint8Array.from(Buffer.from('QlpoMRdyRThQkAAAAAA=', 'base64'));
const repeatedBzip = Uint8Array.from(Buffer.from('QlpoMTFBWSZTWaT4ZtcAAeoFAKAAQAAACCAAMMwJqmmpIbUkh4u5IpwoSFJ8M2uA', 'base64'));
const textBzip = Uint8Array.from(Buffer.from('QlpoMTFBWSZTWdhtEKwAMNBfgAAQQAUQCD80TBA6J9wwMAF4ADGmIwjTAAAGNMRhGmAAAE1VU9Iaek9QZHpA0enqm5QJulAncoE+5AnGQJooE4qBM1AnRQJ1UCeygTRQJooE+clAmqgTkoE4KBOagTaQJqoE5qBPiQJqoEzUCeagT8UCZUgTaQJ1UCdFAnCQJhQJsoE3qBMIhS5FAmUgTwkCdigTBQJ4yBNpAmdIE3yBMSBMKBN6gTyUCYUCf5igrJMprIdToGWALkOvwAAIIAKIBB+aJggdE+4YGAC8ABjTEYRpgAADGmIwjTAAACaqpPUNPSekNHpA0PT1TICVlASu4CV9wJXKBK0AlcgJWYEr8AldQJXsBK0AlaQJW4CVqBK5ASswJXMCVtAlagSuYEr3gStQJWYEriBK6ASuygStoErqBK6ASuECVgCVsBK3gSsEKj12oErKBKzgStwErCBK0gStoErhQJXhAlYgSsASt4EryAlYAlf4u5IpwoSF8+sMkA==', 'base64'));

test('CommonJS Bzip2 adapter decodes single- and multi-block streams', () => {
  assert.equal(new TextDecoder().decode(decompressBzip2(bzipFixture)), 'CrossJS bzip2 decompression fixture\n');
  assert.equal(decompressBzip2(emptyBzip).length, 0);
  assert.equal(new TextDecoder().decode(decompressBzip2(repeatedBzip)), 'A'.repeat(250000));
  assert.equal(new TextDecoder().decode(decompressBzip2(textBzip)), ('CrossJS compression compatibility; ZIP, DEFLATE, Bzip2.\n').repeat(3000));
});

test('CommonJS Bzip2 adapter validates limits, headers, truncation and CRC', () => {
  assert.throws(() => decompressBzip2(new Uint8Array([1, 2, 3])), /Invalid magic|Truncated/);
  assert.throws(() => decompressBzip2(bzipFixture, { maxBytes: 4 }), /maxBytes/);
  const method = new Uint8Array(bzipFixture); method[2] = 0x67;
  assert.throws(() => decompressBzip2(method), /Invalid method/);
  const blockSize = new Uint8Array(bzipFixture); blockSize[3] = 0x30;
  assert.throws(() => decompressBzip2(blockSize), /Invalid blocksize/);
  for (let length = 4; length < bzipFixture.length; length += 2) {
    assert.throws(() => decompressBzip2(bzipFixture.subarray(0, length)), /Truncated|Invalid|Huffman|MTF|out of bound/);
  }
  const badCRC = new Uint8Array(bzipFixture); badCRC[10] ^= 1;
  assert.throws(() => decompressBzip2(badCRC), /CRC mismatch/);
  assert.doesNotThrow(() => decompressBzip2(badCRC, { checkCRC: false }));
});

test('CommonJS ZIP adapter handles STORE entries, folders, comments and CRC', async () => {
  const bytes = await createZip([
    { name: 'hello.txt', data: 'hello world' },
    { name: 'folder/data.bin', data: new Uint8Array([0, 1, 2, 255]) },
    { name: 'empty-folder', data: new Uint8Array(0), directory: true }
  ], { compression: 'STORE', comment: 'fixture' });
  const archive = readZip(bytes);
  assert.equal(archive.comment, 'fixture');
  assert.equal(crc32(encoder.encode('123456789')), 0xcbf43926);
  assert.equal(decoder.decode(await archive.extract('hello.txt')), 'hello world');
  assert.deepEqual(await archive.extract('folder/data.bin'), new Uint8Array([0, 1, 2, 255]));
  assert.equal(archive.entries[2].directory, true);
});

test('CommonJS ZIP adapter handles raw DEFLATE when available', async t => {
  const hasRaw = typeof process.getBuiltinModule === 'function' || (typeof CompressionStream === 'function' && (() => { try { new CompressionStream('deflate-raw'); return true; } catch (_) { return false; } })());
  if (!hasRaw) return t.skip('raw DEFLATE is unavailable in this runtime');
  const archive = readZip(await createZip([{ name: 'repeat.txt', data: 'abc'.repeat(500), compression: 'DEFLATE' }]));
  assert.equal(decoder.decode(await archive.extract('repeat.txt')), 'abc'.repeat(500));
});

test('CommonJS ZIP adapter rejects unsafe, corrupt, encrypted and oversized inputs', async () => {
  await assert.rejects(createZip({ '../escape.txt': 'no' }), /safe relative path/);
  const bytes = await createZip({ 'large.txt': '123456789' }, { compression: 'STORE' });
  assert.throws(() => readZip(bytes.subarray(0, 12)), /end of central directory/);
  assert.throws(() => readZip(bytes, { maxEntries: 0 }), /maxEntries/);
  assert.throws(() => readZip(bytes, { maxEntryBytes: 4 }), /maxEntryBytes/);
  await assert.rejects(readZip(bytes).extract('large.txt', { maxBytes: 4 }), /maxBytes/);
  const corrupt = new Uint8Array(bytes); corrupt[39] ^= 0xff;
  await assert.rejects(readZip(corrupt).extract('large.txt'), /CRC32 mismatch/);
  assert.notDeepEqual(await readZip(corrupt, { checkCRC: false }).extract('large.txt'), encoder.encode('123456789'));
  const central = bytes.findIndex((value, i) => value === 0x50 && bytes[i + 1] === 0x4b && bytes[i + 2] === 0x01 && bytes[i + 3] === 0x02);
  const unsupported = new Uint8Array(bytes); unsupported[central + 10] = 99;
  assert.throws(() => readZip(unsupported), /Unsupported ZIP compression method/);
  const encrypted = new Uint8Array(bytes); encrypted[central + 8] |= 1;
  assert.throws(() => readZip(encrypted), /Encrypted ZIP entries/);
  const invalidLocal = new Uint8Array(bytes); invalidLocal[0] = 0;
  await assert.rejects(readZip(invalidLocal).extract('large.txt'), /local header signature/);
  assert.equal(readZip(await createZip([])).entries.length, 0);
});
