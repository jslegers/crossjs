import test from 'node:test';
import assert from 'node:assert/strict';
import * as io from '../../src/util/io.mjs';

test('IO codecs cover byte views, JSON replacers and decoder options', () => {
  const backing = new Uint8Array([0, 65, 66, 0]);
  assert.equal(io.decodeText(backing.subarray(1, 3)), 'AB');
  assert.equal(io.decodeText(new Uint8Array([0xff]), { fatal: false }).length, 1);
  assert.throws(() => io.decodeText(new Uint8Array([0xff]), { fatal: true }), TypeError);
  assert.equal(io.encodeText(42).length, 2);
  assert.equal(io.encodeJSON({ a: 1 }, { space: 2, replacer: (key, value) => key === 'a' ? 2 : value }), '{\n  "a": 2\n}');
  assert.deepEqual(io.decodeJSONBytes(io.encodeJSONBytes({ ok: true })), { ok: true });
  assert.throws(() => io.decodeJSONBytes(new Uint8Array([123])), error => error.name === 'ParseError');
  assert.throws(() => io.encodeJSON(undefined), TypeError);
  assert.deepEqual([...io.writeBytes(backing.subarray(1, 3))], [65, 66]);
  assert.equal(io.writeText('x').length, 1);
});

test('CSV parsing covers delimiter, comments, trimming, custom quote and typed rows', () => {
  assert.equal(io.detectDelimiter('a|b|c', [',', '|']), '|');
  assert.deepEqual(io.parseCSV('\uFEFFname;age\n# ignored\n Ada ; 3 \n', {
    delimiter: ';', comment: '#', trim: true, dynamicTyping: true
  }), [{ name: 'Ada', age: 3 }]);
  assert.deepEqual(io.parseCSV('a|b\n1|true', { delimiter: '|', headers: false, dynamicTyping: true }), [['a', 'b'], [1, true]]);
  assert.deepEqual(io.parseCSV('a,b\n1', { skipEmptyLines: false }), [{ a: '1', b: '' }]);
  assert.deepEqual(io.parseCSV('', {}), []);
  assert.throws(() => io.parseCSV('a,b', { quote: 'xx' }), TypeError);
  assert.throws(() => io.parseCSV('a,b', { delimiter: '' }), TypeError);
  assert.throws(() => io.parseCSV('a,"b'), SyntaxError);
  assert.deepEqual(io.parseCSV('a~b\n1~2', { delimiter: '~' }), [{ a: '1', b: '2' }]);
});

test('CSV serialization covers arrays, columns, dates, nulls and formula escaping', () => {
  assert.equal(io.stringifyCSV([{ b: null, a: new Date('2020-01-01T00:00:00.000Z') }], {
    columns: ['a', 'b', 'missing'], nullValue: 'NULL'
  }), 'a,b,missing\n2020-01-01T00:00:00.000Z,NULL,NULL');
  assert.equal(io.stringifyCSV([[1, 2], [3, 4]], { headers: false, delimiter: ';', newline: '\r\n' }), '1;2\r\n3;4');
  assert.equal(io.stringifyCSV([{ value: ' =1+1' }], { formulaEscape: true }), "value\n' =1+1");
  assert.equal(io.stringifyCSV([], {}), '');
  assert.throws(() => io.stringifyCSV({}, {}), TypeError);
  assert.throws(() => io.stringifyCSV([], { quote: '' }), TypeError);
});

test('byte streams, readers and URL fetches cover supported input types', async () => {
  const bytes = new TextEncoder().encode('stream data');
  async function* chunks() { yield bytes.subarray(0, 6); yield bytes.subarray(6); }
  assert.deepEqual(await io.collectBytes(chunks()), bytes);
  assert.deepEqual(await io.collectBytes(new Blob([bytes])), bytes);
  assert.deepEqual(await io.collectBytes(new Response(bytes)), bytes);
  const readable = new ReadableStream({ start(controller) { controller.enqueue(bytes.subarray(0, 4)); controller.enqueue(bytes.subarray(4)); controller.close(); } });
  assert.deepEqual(await io.collectBytes(readable), bytes);
  const parts = [];
  for await (const part of io.streamBytes(bytes, { chunkSize: 4 })) parts.push(part.length);
  assert.deepEqual(parts, [4, 4, 3]);
  await assert.rejects(async () => { for await (const _ of io.streamBytes(bytes, { chunkSize: -1 })) {} }, RangeError);
  await assert.rejects(io.collectBytes(bytes, { maxBytes: -1 }), RangeError);
  await assert.rejects(io.collectBytes(bytes, { maxBytes: 2 }), /maxBytes/);
  const controller = new AbortController();
  controller.abort(new Error('already aborted'));
  await assert.rejects(io.collectBytes(bytes, { signal: controller.signal }), /already aborted/);
  assert.deepEqual(await io.readBytes('https://example.test/data', {
    fetch: async () => new Response(bytes)
  }), bytes);
  await assert.rejects(io.readBytes('https://example.test/404', {
    fetch: async () => new Response('no', { status: 404 })
  }), /404/);
  assert.equal(await io.readText(new Blob([bytes])), 'stream data');
  assert.deepEqual(await io.readBytes(bytes.buffer.slice(0)), bytes);
});

test('JSON, CSV, compression and filesystem adapters cover async helpers', async t => {
  const bytes = io.saveJSON({ answer: 42 });
  assert.deepEqual(io.decodeJSONBytes(bytes), { answer: 42 });
  assert.deepEqual(await io.loadJSON(new Blob([bytes])), { answer: 42 });
  const csv = io.saveCSV([{ x: 1 }, { x: 2 }]);
  assert.deepEqual(await io.loadCSV(new Blob([csv])), [{ x: '1' }, { x: '2' }]);
  if (typeof CompressionStream === 'function' && typeof DecompressionStream === 'function') {
    const source = new TextEncoder().encode('crossjs compression '.repeat(30));
    const compressed = await io.compressBytes(source);
    assert.deepEqual(await io.decompressBytes(compressed), source);
  } else {
    t.skip('native compression streams are unavailable');
  }
  const store = new Map();
  const adapter = io.createFileAdapter({
    async readFile(name) { if (!store.has(name)) throw Error('missing'); return store.get(name); },
    async writeFile(name, data) { store.set(name, new Uint8Array(data)); }
  });
  await adapter.writeText('text', 'hello');
  assert.equal(await adapter.readText('text'), 'hello');
  await adapter.writeJSON('json', { n: 1 });
  assert.deepEqual(await adapter.readJSON('json'), { n: 1 });
  await adapter.writeCSV('csv', [{ n: 2 }]);
  assert.deepEqual(await adapter.readCSV('csv'), [{ n: '2' }]);
  await adapter.writeBytes('bytes', new Uint8Array([1, 2]));
  assert.deepEqual([...await adapter.readBytes('bytes')], [1, 2]);
  assert.throws(() => io.createFileAdapter({}), TypeError);
});
