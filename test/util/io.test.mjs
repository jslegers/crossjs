import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
  encodeText, decodeText, encodeJSON, decodeJSON, encodeJSONBytes, decodeJSONBytes,
  detectDelimiter, parseCSV, stringifyCSV, streamBytes, collectBytes, readBytes,
  readText, loadJSON, loadCSV, saveJSON, saveCSV, writeText, writeBytes,
  compressBytes, decompressBytes, createFileAdapter
} from '../../src/util/io.mjs';
import * as Utility from '../../src/util/index.mjs';
import * as PackageIO from 'crossjs/util/io';

const require = createRequire(import.meta.url);
const cjs = require('../../src/util/io.cjs');

test('text and JSON codecs round-trip UTF-8 and preserve structured values', () => {
  const value = { message: 'héllo 🌍', nested: [1, true, null] };
  const bytes = encodeJSONBytes(value);
  assert.deepEqual(decodeJSONBytes(bytes), value);
  assert.equal(decodeText(encodeText('héllo 🌍')), 'héllo 🌍');
  assert.equal(encodeJSON(value), JSON.stringify(value));
  assert.deepEqual(decodeJSON(encodeJSON(value)), value);
  assert.equal(decodeJSON('{"n":2}', { reviver: (key, item) => key === 'n' ? item * 2 : item }).n, 4);
  assert.throws(() => decodeJSON('{'), error => error.name === 'ParseError' && error.cause instanceof SyntaxError);
  assert.throws(() => encodeJSON(undefined), TypeError);
  assert.throws(() => encodeText('x', { encoding: 'latin1' }), RangeError);
});

test('CSV parser supports quoting, escaped quotes, CRLF, delimiters and typed values', () => {
  const csv = 'name,notes,count,active\r\nAda,"likes, ""math""",3,true\r\nGrace,"line one\nline two",4,false\r\n';
  assert.deepEqual(parseCSV(csv, { dynamicTyping: true }), [
    { name: 'Ada', notes: 'likes, "math"', count: 3, active: true },
    { name: 'Grace', notes: 'line one\nline two', count: 4, active: false }
  ]);
  assert.deepEqual(parseCSV('a;b\n1;2', { delimiter: 'auto' }), [{ a: '1', b: '2' }]);
  assert.throws(() => detectDelimiter('a,b', ['']), TypeError);
  assert.throws(() => stringifyCSV([], { delimiter: '' }), TypeError);
  assert.deepEqual(parseCSV('a|b\n1|2', { delimiter: '|', headers: false }), [['a', 'b'], ['1', '2']]);
  assert.deepEqual(parseCSV('a,b\n1,2', { headers: false }), [['a', 'b'], ['1', '2']]);
  assert.deepEqual(parseCSV('a,b\n1,2\n\n'), [{ a: '1', b: '2' }]);
  assert.throws(() => parseCSV('a,"unfinished'), /Unterminated/);
});

test('CSV serialization escapes fields and round-trips object rows', () => {
  const rows = [{ name: 'Ada, Lovelace', note: 'said "hello"', score: 3 }, { name: 'Grace', note: 'two\nlines', score: 4 }];
  const csv = stringifyCSV(rows);
  assert.deepEqual(parseCSV(csv), rows.map(row => ({ ...row, score: String(row.score) })));
  assert.equal(stringifyCSV([{ value: '=SUM(A1:A2)' }], { formulaEscape: true }), "value\n'=SUM(A1:A2)");
  assert.equal(stringifyCSV([{ value: -5 }], { formulaEscape: true }), 'value\n-5');
  assert.equal(stringifyCSV([[1, 2], [3, 4]], { headers: false }), '1,2\n3,4');
  assert.deepEqual(parseCSV(decodeText(saveCSV(rows))), parseCSV(csv));
});

test('byte readers support buffers, Blob, Response and async iterables', async () => {
  const bytes = new TextEncoder().encode('hello world');
  assert.deepEqual(writeBytes(bytes.subarray(1, 5)), new TextEncoder().encode('ello'));
  assert.equal(await readText(bytes), 'hello world');
  assert.equal(await readText(new Blob([bytes])), 'hello world');
  assert.equal(await readText(new Response(bytes)), 'hello world');
  async function* chunks() { yield bytes.subarray(0, 5); yield bytes.subarray(5); }
  assert.equal(await readText(chunks()), 'hello world');
  assert.deepEqual(await collectBytes(chunks()), bytes);
  assert.deepEqual(await readBytes(bytes), bytes);
  assert.deepEqual(await readBytes('https://example.test/data', { fetch: async () => new Response(bytes) }), bytes);
  const requestController = new AbortController(); let forwardedSignal;
  await readBytes('https://example.test/signal', { signal: requestController.signal, fetch: async (_url, init) => { forwardedSignal = init.signal; return new Response(bytes); } });
  assert.equal(forwardedSignal, requestController.signal);
  await assert.rejects(readBytes('https://example.test/missing', { fetch: async () => new Response('missing', { status: 404 }) }), /404/);
  assert.equal(await loadJSON(new Blob([encodeJSONBytes({ ok: true })])).then(x => x.ok), true);
  assert.deepEqual(await loadCSV(new Blob([saveCSV([{ x: '1' }])])), [{ x: '1' }]);
  assert.deepEqual(decodeJSONBytes(await saveJSON({ ok: 1 })), { ok: 1 });
  assert.deepEqual(writeText('ok'), new TextEncoder().encode('ok'));
  await assert.rejects(collectBytes(bytes, { maxBytes: 2 }), /maxBytes/);
  await assert.rejects(collectBytes(bytes, { maxBytes: -1 }), RangeError);
  const controller = new AbortController(); controller.abort(new Error('stop'));
  await assert.rejects(collectBytes(chunks(), { signal: controller.signal }), /stop/);
});

test('streamBytes chunks byte buffers and validates chunk size', async () => {
  const bytes = new Uint8Array([0, 1, 2, 3, 4]);
  const chunks = [];
  for await (const chunk of streamBytes(bytes, { chunkSize: 2 })) chunks.push([...chunk]);
  assert.deepEqual(chunks, [[0, 1], [2, 3], [4]]);
  await assert.rejects(async () => { for await (const _ of streamBytes(bytes, { chunkSize: 0 })) {} }, RangeError);
  let cancelled = false;
  const earlyStream = new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array([1])); }, cancel() { cancelled = true; } });
  for await (const _ of streamBytes(earlyStream)) break;
  assert.equal(cancelled, true);
  let abortReason;
  const waitingStream = new ReadableStream({ cancel(reason) { abortReason = reason; } });
  const controller = new AbortController();
  const pending = collectBytes(waitingStream, { signal: controller.signal });
  await Promise.resolve();
  controller.abort(new Error('stream aborted'));
  await assert.rejects(pending, /stream aborted/);
  assert.equal(abortReason.message, 'stream aborted');
});

test('streamBytes does not block generator cleanup on pending source cancellation', async () => {
  let cancellationStarted = false;
  const stream = new ReadableStream({
    start(controller) { controller.enqueue(new Uint8Array([1])); },
    cancel() {
      cancellationStarted = true;
      return new Promise(() => {});
    }
  });
  for await (const _ of streamBytes(stream)) break;
  assert.equal(cancellationStarted, true);
});

test('native compression streams round-trip when available', async t => {
  if (typeof CompressionStream !== 'function' || typeof DecompressionStream !== 'function') {
    t.skip('native compression streams are unavailable');
    return;
  }
  const bytes = new TextEncoder().encode('crossjs io '.repeat(100));
  const compressed = await compressBytes(bytes);
  assert.ok(compressed.byteLength < bytes.byteLength);
  assert.deepEqual(await decompressBytes(compressed), bytes);
  await assert.rejects(decompressBytes(compressed, 'gzip', { maxBytes: 10 }), /maxBytes/);
});

test('filesystem adapter delegates bytes, text, JSON and CSV without importing a platform fs', async () => {
  const files = new Map();
  const adapter = createFileAdapter({
    async readFile(path) { if (!files.has(path)) throw Error('missing'); return files.get(path); },
    async writeFile(path, bytes) { files.set(path, new Uint8Array(bytes)); }
  });
  await adapter.writeJSON('data.json', { n: 1 });
  assert.deepEqual(await adapter.readJSON('data.json'), { n: 1 });
  await adapter.writeText('data.txt', 'hello');
  assert.equal(await adapter.readText('data.txt'), 'hello');
  await adapter.writeCSV('data.csv', [{ a: 2 }]);
  assert.deepEqual(await adapter.readCSV('data.csv'), [{ a: '2' }]);
  await adapter.writeBytes('raw.bin', new Uint8Array([1, 2]));
  assert.deepEqual([...await adapter.readBytes('raw.bin')], [1, 2]);
});

test('IO utilities are exported through CommonJS, ESM and the aggregate utility entry', async () => {
  assert.equal(typeof Utility.parseCSV, 'function');
  assert.equal(typeof PackageIO.parseCSV, 'function');
  assert.deepEqual(PackageIO.decodeJSON(PackageIO.encodeJSON({ package: true })), { package: true });
  assert.equal(typeof Utility.createFileAdapter, 'function');
  assert.equal(await cjs.decodeText(cjs.encodeText('cjs')), 'cjs');
  assert.deepEqual(Utility.decodeJSON(Utility.encodeJSON({ ok: true })), { ok: true });
  assert.equal(typeof cjs.compressBytes, 'function');
});
