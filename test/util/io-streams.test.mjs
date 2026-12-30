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
