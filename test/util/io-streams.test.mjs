import test from 'node:test';
import assert from 'node:assert/strict';
import {
  streamBytes, collectBytes, readBytes, readText, loadJSON, loadCSV,
  compressBytes, decompressBytes, detectCompression, encodeJSONBytes, saveCSV
} from '../../src/util/io/index.mjs';

const encoder = new TextEncoder();

async function* splitBytes(bytes) {
  yield bytes.subarray(0, 3);
  yield bytes.subarray(3);
}

test('streamBytes chunks byte buffers and accepts ArrayBuffer views', async () => {
  const bytes = new Uint8Array([0, 1, 2, 3, 4]);
  const parts = [];
  for await (const part of streamBytes(bytes, { chunkSize: 2 })) parts.push([...part]);
  assert.deepEqual(parts, [[0, 1], [2, 3], [4]]);
  assert.deepEqual(await collectBytes(bytes.subarray(1, 4)), new Uint8Array([1, 2, 3]));
  await assert.rejects(async () => {
    for await (const _part of streamBytes(bytes, { chunkSize: 0 })) {}
  }, RangeError);
});

test('byte collection supports async iterables, ReadableStreams, Blob, and Response', async () => {
  const bytes = encoder.encode('stream payload 🌍');
  assert.deepEqual(await collectBytes(splitBytes(bytes)), bytes);
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.subarray(0, 5));
      controller.enqueue(bytes.subarray(5));
      controller.close();
    }
  });
  assert.deepEqual(await collectBytes(stream), bytes);
  if (typeof Blob === 'function') {
    assert.deepEqual(await collectBytes(new Blob([bytes])), bytes);
    assert.deepEqual(await readText(new Blob([bytes])), 'stream payload 🌍');
  }
  if (typeof Response === 'function') {
    assert.deepEqual(await collectBytes(new Response(bytes)), bytes);
    assert.equal(await readText(new Response(bytes)), 'stream payload 🌍');
  }
});

test('byte limits and abort signals reject deterministically', async () => {
  const bytes = encoder.encode('too many bytes');
  await assert.rejects(collectBytes(bytes, { maxBytes: 2 }), RangeError);
  await assert.rejects(collectBytes(bytes, { maxBytes: -1 }), RangeError);
  const alreadyAborted = new AbortController();
  alreadyAborted.abort(new Error('stop now'));
  await assert.rejects(collectBytes(bytes, { signal: alreadyAborted.signal }), /stop now/);

  const abortDuringRead = new AbortController();
  const source = {
    [Symbol.asyncIterator]() {
      return {
        async next() {
          abortDuringRead.abort(new Error('aborted while reading'));
          return { value: bytes, done: false };
        }
      };
    }
  };
  await assert.rejects(collectBytes(source, { signal: abortDuringRead.signal }), /aborted while reading/);
});

test('readBytes uses injected fetch, forwards signals, and rejects HTTP errors', async () => {
  const bytes = encoder.encode('remote data');
  let requestUrl;
  let requestSignal;
  const controller = new AbortController();
  const result = await readBytes('https://example.test/data', {
    signal: controller.signal,
    fetch: async (url, init) => {
      requestUrl = url;
      requestSignal = init.signal;
      return new Response(bytes);
    }
  });
  assert.deepEqual(result, bytes);
  assert.equal(requestUrl, 'https://example.test/data');
  assert.equal(requestSignal, controller.signal);
  await assert.rejects(readBytes('https://example.test/missing', {
    fetch: async () => new Response('missing', { status: 404, statusText: 'Not Found' })
  }), /404 Not Found/);
});

test('readText and structured loaders decode byte sources', async () => {
  assert.equal(await readText(encoder.encode('plain text')), 'plain text');
  assert.deepEqual(await loadJSON(encodeJSONBytes({ ok: true })), { ok: true });
  assert.deepEqual(await loadCSV(saveCSV([{ value: 1 }])), [{ value: '1' }]);
});

test('native compression streams round-trip supported formats', async t => {
  if (typeof CompressionStream !== 'function' || typeof DecompressionStream !== 'function') {
    t.skip('native compression streams are unavailable');
    return;
  }
  const bytes = encoder.encode('CrossJS compression '.repeat(80));
  const compressed = await compressBytes(bytes, 'gzip');
  assert.ok(compressed.byteLength < bytes.byteLength);
  assert.deepEqual(await decompressBytes(compressed, 'gzip'), bytes);
  assert.equal(detectCompression(compressed), 'GZIP');
  assert.deepEqual(await decompressBytes(compressed, 'auto'), bytes);
  assert.deepEqual(await decompressBytes(new Uint8Array([3, 8, 97, 98, 99]), 'snappy'), encoder.encode('abc'));
  assert.deepEqual(await decompressBytes(new Uint8Array([0x30, 97, 98, 99]), 'lz4_raw', { outputLength: 3 }), encoder.encode('abc'));
  await assert.rejects(decompressBytes(new Uint8Array([0x30, 97, 98, 99]), 'lz4_raw'), /outputLength/);
  await assert.rejects(compressBytes(bytes, 'unknown'), RangeError);
});


test('Snappy and LZ4 decoders handle back-references and reject malformed blocks', async () => {
  const snappy = new Uint8Array([9, 8, 97, 98, 99, 9, 3]);
  assert.equal(new TextDecoder().decode(await decompressBytes(snappy, 'snappy')), 'abcabcabc');
  const snappyType2 = new Uint8Array([7, 8, 97, 98, 99, 14, 3, 0]);
  assert.equal(new TextDecoder().decode(await decompressBytes(snappyType2, 'snappy')), 'abcabca');
  const lz4Block = new Uint8Array([0x32, 97, 98, 99, 3, 0]);
  assert.equal(new TextDecoder().decode(await decompressBytes(lz4Block, 'lz4_raw', { outputLength: 9 })), 'abcabcabc');
  const framed = new Uint8Array([0, 0, 0, 9, 0, 0, 0, 6, ...lz4Block]);
  assert.equal(new TextDecoder().decode(await decompressBytes(framed, 'lz4', { outputLength: 9 })), 'abcabcabc');

  await assert.rejects(decompressBytes(new Uint8Array([0x80]), 'snappy'), /Snappy length header/);
  await assert.rejects(decompressBytes(new Uint8Array([3, 0x01]), 'snappy'), /Truncated Snappy copy/);
  await assert.rejects(decompressBytes(new Uint8Array([4, 0x01, 0]), 'snappy'), /Invalid Snappy back-reference/);
  await assert.rejects(decompressBytes(new Uint8Array([0xf0]), 'lz4_raw', { outputLength: 4 }), /Truncated LZ4 literal length/);
  await assert.rejects(decompressBytes(new Uint8Array([0x01, 0, 0]), 'lz4_raw', { outputLength: 4 }), /Invalid LZ4 offset/);
});

test('compression codecs enforce output limits and support zlib aliases', async () => {
  const input = encoder.encode('codec aliases '.repeat(24));
  const codecs = ['gzip', 'gz', 'zlib', 'deflate'];
  // Node 18 has CompressionStream but lacks process.getBuiltinModule(); its
  // stream implementation does not support raw deflate or Brotli.
  if (typeof process.getBuiltinModule === 'function') codecs.push('deflate-raw', 'brotli');
  for (const codec of codecs) {
    const compressed = await compressBytes(input, codec);
    const restored = await decompressBytes(compressed, codec);
    assert.deepEqual(restored, input, codec);
  }
  if (typeof process.getBuiltinModule !== 'function') {
    await assert.rejects(compressBytes(input, 'deflate-raw'), /not supported/);
    await assert.rejects(compressBytes(input, 'brotli'), /not supported/);
  }
  const gzip = await compressBytes(input, 'gzip');
  await assert.rejects(decompressBytes(gzip, 'gzip', { maxBytes: 2 }), /maxOutputLength|larger than/);
  await assert.rejects(decompressBytes(new Uint8Array([3, 8, 97, 98, 99]), 'snappy', { maxBytes: 2 }), /maxBytes/);
  if (typeof (await import('node:zlib')).zstdCompressSync === 'function') {
    const zstd = await compressBytes(input, 'zstd');
    assert.deepEqual(await decompressBytes(zstd, 'zstd'), input);
  }
});

test('portable compression uses injected CompressionStream implementations', async () => {
  const input = encoder.encode('portable injected compression');
  class IdentityCompression {
    constructor() { return new TransformStream(); }
  }
  const realm = { Blob, CompressionStream: IdentityCompression, DecompressionStream: IdentityCompression };
  assert.deepEqual(await compressBytes(input, 'gzip', { global: realm }), input);
  assert.deepEqual(await decompressBytes(input, 'gzip', { global: realm }), input);
  await assert.rejects(compressBytes(input, 'brotli', { global: realm }), /not supported/);
  await assert.rejects(compressBytes(input, 'gzip', { global: { CompressionStream: IdentityCompression } }), /not supported/);
});
