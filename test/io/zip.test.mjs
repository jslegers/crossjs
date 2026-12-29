import test from 'node:test';
import assert from 'node:assert/strict';
import { createZip, readZip, crc32 } from '../../src/io/index.mjs';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

test('ZIP STORE archives round-trip entries, comments and CRCs', async () => {
  const archiveBytes = await createZip({ 'hello.txt': 'hello world', 'folder/data.bin': new Uint8Array([0, 1, 2, 255]) }, { compression: 'STORE', comment: 'fixture' });
  const archive = readZip(archiveBytes);
  assert.equal(archive.comment, 'fixture');
  assert.deepEqual(archive.entries.map(entry => entry.name), ['hello.txt', 'folder/data.bin']);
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
  await assert.rejects(readZip(bytes.subarray(0, 12)), /end of central directory/);
  const corrupt = new Uint8Array(bytes); corrupt[39] ^= 0xff;
  await assert.rejects(readZip(corrupt).extract('large.txt'), /CRC32 mismatch/);
});
