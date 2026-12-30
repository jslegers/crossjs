import test from 'node:test';
import assert from 'node:assert/strict';
import { createZip, readZip, crc32 } from '../../src/util/io/index.mjs';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

test('ZIP STORE archives round-trip entries, comments and CRCs', async () => {
  const archiveBytes = await createZip([{ name: 'hello.txt', data: 'hello world' }, { name: 'folder/data.bin', data: new Uint8Array([0, 1, 2, 255]) }, { name: 'empty-folder', data: new Uint8Array(0), directory: true }], { compression: 'STORE', comment: 'fixture' });
  const archive = readZip(archiveBytes);
  assert.equal(archive.comment, 'fixture');
  assert.deepEqual(archive.entries.map(entry => entry.name), ['hello.txt', 'folder/data.bin', 'empty-folder/']);
  assert.equal(archive.entries[2].directory, true);
  assert.equal(decoder.decode(await archive.extract('hello.txt')), 'hello world');
  assert.deepEqual(await archive.extract('folder/data.bin'), new Uint8Array([0, 1, 2, 255]));
  assert.equal(crc32(encoder.encode('123456789')), 0xcbf43926);
});

test('ZIP DEFLATE archives round-trip when raw DEFLATE is available', async t => {
  const hasRaw = typeof process.getBuiltinModule === 'function' || (typeof CompressionStream === 'function' && (() => { try { new CompressionStream('deflate-raw'); return true; } catch (_) { return false; } })());
  if (!hasRaw) return t.skip('raw DEFLATE is unavailable in this runtime');
  const archive = readZip(await createZip([{ name: 'repeat.txt', data: 'abc'.repeat(500), compression: 'DEFLATE' }]));
  assert.equal(decoder.decode(await archive.extract('repeat.txt')), 'abc'.repeat(500));
  assert.equal(archive.entries[0].method, 'DEFLATE');
});

test('ZIP rejects unsafe names, corrupt archives and oversized extraction', async () => {
  await assert.rejects(createZip({ '../escape.txt': 'no' }), /safe relative path/);
  const bytes = await createZip({ 'large.txt': '123456789' }, { compression: 'STORE' });
  const archive = readZip(bytes);
  await assert.rejects(archive.extract('large.txt', { maxBytes: 4 }), /maxBytes/);
  assert.throws(() => readZip(bytes.subarray(0, 12)), /end of central directory/);
  const corrupt = new Uint8Array(bytes); corrupt[39] ^= 0xff;
  await assert.rejects(readZip(corrupt).extract('large.txt'), /CRC32 mismatch/);
  assert.deepEqual(await readZip(corrupt, { checkCRC: false }).extract('large.txt'), new Uint8Array([...'123456789'].map((_, i) => '123456789'.charCodeAt(i) ^ (i === 0 ? 0xff : 0))));
  assert.throws(() => readZip(bytes, { maxEntries: 0 }), /maxEntries/);
  assert.throws(() => readZip(bytes, { maxEntryBytes: 4 }), /maxEntryBytes/);
  const unsupported = new Uint8Array(bytes);
  let central = -1;
  for (let i = 0; i < unsupported.length - 4; i++) if (unsupported[i] === 0x50 && unsupported[i + 1] === 0x4b && unsupported[i + 2] === 0x01 && unsupported[i + 3] === 0x02) { central = i; break; }
  assert.ok(central >= 0);
  unsupported[central + 10] = 99; unsupported[central + 11] = 0;
  assert.throws(() => readZip(unsupported), /Unsupported ZIP compression method/);
  const encrypted = new Uint8Array(bytes); encrypted[central + 8] |= 1;
  assert.throws(() => readZip(encrypted), /Encrypted ZIP entries/);
  const invalidLocal = new Uint8Array(bytes); invalidLocal[0] = 0;
  await assert.rejects(readZip(invalidLocal).extract('large.txt'), /local header signature/);
  assert.equal(readZip(await createZip([])).entries.length, 0);
});
