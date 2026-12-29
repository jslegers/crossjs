import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { createMemoryStoragePersist, createFileStorage, installStorage } from '../../modules/web/src/storage-persist.js';
import { createBlob, createFile, createFileReader, installBlob } from '../../modules/web/src/blob.js';
import { getFetch, createFetchAdapter, resolveFetch, resolveFetchWithHeaders } from '../../modules/web/src/fetch.js';
import { wasmSupport, getWebAssembly, compileWasm, instantiateWasm, instantiateStreaming, createWasiContext } from '../../modules/web/src/wasm.js';
import { createEventSource, installEventSource } from '../../modules/web/src/eventsource.js';

const tick = () => new Promise(resolve => setTimeout(resolve, 10));

test('memory and file storage cover key, coercion, reload and persistence paths', async t => {
  const memory = createMemoryStoragePersist();
  assert.equal(memory.length, 0);
  assert.equal(memory.getItem('missing'), null);
  memory.setItem(1, 2);
  assert.equal(memory.getItem('1'), '2');
  assert.equal(memory.key(0), '1');
  assert.equal(memory.key(1), null);
  memory.removeItem(1);
  assert.equal(memory.length, 0);
  memory.setItem('a', 'b');
  memory.clear();
  assert.equal(memory.length, 0);

  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'crossjs-storage-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'storage.json');
  const storage = await createFileStorage(file);
  assert.equal(storage.getItem('missing'), null);
  storage.setItem('number', 42);
  await tick();
  assert.deepEqual(JSON.parse(await fs.readFile(file, 'utf8')), { number: '42' });
  storage.setItem('second', 'value');
  await tick();
  assert.equal(storage.key(1), 'second');
  storage.removeItem('number');
  await tick();
  assert.deepEqual(JSON.parse(await fs.readFile(file, 'utf8')), { second: 'value' });
  storage.clear();
  await tick();
  assert.deepEqual(JSON.parse(await fs.readFile(file, 'utf8')), {});

  await fs.writeFile(file, '{invalid json');
  const recovered = await createFileStorage(file);
  assert.equal(recovered.length, 0);
  recovered.setItem('recovered', 'yes');
  await tick();
  assert.deepEqual(JSON.parse(await fs.readFile(file, 'utf8')), { recovered: 'yes' });

  const target = {};
  assert.deepEqual(installStorage(target).installed, ['localStorage', 'sessionStorage']);
  assert.deepEqual(installStorage(target).installed, []);
  assert.equal(typeof target.localStorage.getItem, 'function');
  const partial = { localStorage: memory };
  assert.deepEqual(installStorage(partial).installed, ['sessionStorage']);
});

test('Blob, File and FileReader exercise byte conversion and reader events', async () => {
  const backing = new Uint8Array([65, 66]).buffer;
  const view = new Uint8Array([67, 68]);
  const nested = createBlob(['E']);
  const blob = createBlob([null, 'A', backing, view.subarray(1), nested, 7], { type: 'text/plain' });
  assert.equal(await blob.text(), 'ABDE7');
  assert.equal(blob.size, 5);
  assert.equal(blob.type, 'text/plain');
  assert.equal((await blob.arrayBuffer()).byteLength, 5);
  const part = blob.slice(-3, -1, 'application/test');
  assert.equal(await part.text(), 'DE');
  assert.equal(part.type, 'application/test');
  const reader = blob.stream().getReader();
  assert.deepEqual(await reader.read(), { value: blob._buf, done: false });
  assert.deepEqual(await reader.read(), { value: undefined, done: true });
  reader.releaseLock();

  const file = createFile(['hello'], 123, { type: 'text/plain', lastModified: 10 });
  assert.equal(file.name, '123');
  assert.equal(file.lastModified, 10);
  const fileReader = createFileReader();
  const events = [];
  fileReader.addEventListener('load', event => events.push(['load', event.target.result]));
  fileReader.addEventListener('loadend', () => events.push(['loadend']));
  fileReader.readAsText(file);
  await tick();
  assert.equal(fileReader.readyState, 2);
  assert.deepEqual(events, [['load', 'hello'], ['loadend']]);

  const binaryReader = createFileReader();
  binaryReader.readAsArrayBuffer(file);
  await tick();
  assert.equal(new TextDecoder().decode(binaryReader.result), 'hello');

  const dataReader = createFileReader();
  dataReader.readAsDataURL(file);
  await tick();
  assert.match(dataReader.result, /^data:text\/plain;base64,/);

  const failedReader = createFileReader();
  let failed = false;
  failedReader.onerror = () => { failed = true; };
  failedReader.onloadend = () => events.push(['error-end']);
  failedReader.readAsText({ text: () => Promise.reject(new Error('read failed')) });
  await tick();
  assert.equal(failed, true);
  assert.equal(failedReader.error.message, 'read failed');
  assert.deepEqual(events.at(-1), ['error-end']);

  const arrayFailure = createFileReader();
  arrayFailure.onerror = () => { failed = true; };
  arrayFailure.readAsArrayBuffer({ arrayBuffer: () => Promise.reject(new Error('binary failed')) });
  await tick();
  assert.equal(arrayFailure.error.message, 'binary failed');
  fileReader.abort();
  fileReader.removeEventListener('load', () => {});
  const target = {};
  assert.deepEqual(installBlob(target).installed, ['Blob', 'File', 'FileReader']);
  assert.deepEqual(installBlob(target).installed, []);
  assert.equal(new target.File(['x'], 'x.txt').name, 'x.txt');
  assert.deepEqual(installBlob({ Blob: function Blob(){}, File: function File(){}, FileReader: function FileReader(){} }).installed, []);
});

test('fetch helpers bind native implementations and report missing fetch', async () => {
  const target = { marker: 7, fetch(input) { return { input, marker: this.marker }; } };
  const fetcher = getFetch(target);
  assert.deepEqual(fetcher('/resource'), { input: '/resource', marker: 7 });
  assert.throws(() => getFetch({}), /Fetch is unavailable/);
  assert.throws(() => createFetchAdapter(null), TypeError);
  const adapter = createFetchAdapter(async value => value);
  assert.equal(adapter.isSupported, true);
  assert.equal(await adapter.fetch('payload'), 'payload');
  assert.equal(Object.isFrozen(adapter), true);
  assert.equal(resolveFetch(target).isSupported, true);
  const missing = resolveFetch({});
  assert.equal(missing.isSupported, false);
  await assert.rejects(missing.fetch(), /Fetch is unavailable/);
  const withHeaders = resolveFetchWithHeaders({});
  assert.equal(withHeaders.isSupported, false);
  assert.equal(typeof withHeaders.fetch, 'function');
});

test('WebAssembly adapters cover native, fallback and unavailable paths', async () => {
  const unavailable = {};
  assert.deepEqual(wasmSupport(unavailable), {
    present: false, compile: false, instantiate: false,
    instantiateStreaming: false, validate: false, softwareInterpreter: false
  });
  assert.throws(() => getWebAssembly(unavailable), /unavailable/);
  const calls = [];
  const native = {
    compile: async bytes => ({ compiled: bytes.byteLength }),
    instantiate: async (bytes, imports) => ({ bytes: bytes.byteLength, imports }),
    validate: bytes => bytes.byteLength > 0,
    instantiateStreaming: async (response, imports) => ({ response, imports })
  };
  assert.equal(wasmSupport({ WebAssembly: native }).validate, true);
  assert.deepEqual(await compileWasm(new Uint8Array([1, 2]), { WebAssembly: native }), { compiled: 2 });
  assert.deepEqual(await instantiateWasm(new Uint8Array([1]), { env: {} }, { WebAssembly: native }), { bytes: 1, imports: { env: {} } });
  const response = new Response(new Uint8Array([1, 2, 3]));
  const streamed = await instantiateStreaming(response, { env: 1 }, { WebAssembly: native });
  assert.equal(streamed.response, response);
  assert.deepEqual(streamed.imports, { env: 1 });
  const fallback = { instantiate: async (bytes, imports) => ({ bytes: bytes.byteLength, imports }) };
  assert.deepEqual(await instantiateStreaming(new Response(new Uint8Array([1, 2])), {}, { WebAssembly: fallback }), { bytes: 2, imports: {} });
  assert.equal(native.validate(new Uint8Array([1])), true);
});

test('WASI context covers argv, environment, clocks, descriptors and exit', () => {
  const wasi = createWasiContext({ args: ['crossjs', 7], env: { MODE: 'test' }, stdin: 'input' });
  const memory = new WebAssembly.Memory({ initial: 1 });
  const view = new DataView(memory.buffer);
  const bytes = new Uint8Array(memory.buffer);
  assert.throws(() => wasi.exports.random_get(0, 1), /memory not set/);
  wasi.setMemory(memory);

  wasi.exports.args_sizes_get(0, 4);
  assert.equal(view.getUint32(0, true), 2);
  assert.equal(view.getUint32(4, true), 10);
  wasi.exports.args_get(8, 32);
  assert.equal(view.getUint32(8, true), 32);
  assert.equal(new TextDecoder().decode(bytes.slice(32, 40)), 'crossjs\0');
  wasi.exports.environ_sizes_get(16, 20);
  assert.equal(view.getUint32(16, true), 1);
  wasi.exports.environ_get(24, 48);
  assert.equal(new TextDecoder().decode(bytes.slice(48, 58)), 'MODE=test\0');

  wasi.exports.clock_time_get(0, 0, 64);
  assert.ok(view.getBigUint64(64, true) > 0n);
  wasi.exports.clock_res_get(0, 72);
  assert.equal(view.getBigUint64(72, true), 1000000n);
  wasi.exports.random_get(80, 8);
  assert.equal(bytes.slice(80, 88).length, 8);

  view.setUint32(100, 120, true);
  view.setUint32(104, 5, true);
  bytes.set(new TextEncoder().encode('hello'), 120);
  wasi.exports.fd_write(1, 100, 1, 112);
  assert.equal(view.getUint32(112, true), 5);
  assert.equal(wasi.stdout, 'hello');
  wasi.exports.fd_write(2, 100, 1, 112);
  assert.equal(wasi.stderr, 'hello');
  view.setUint32(100, 140, true);
  view.setUint32(104, 8, true);
  wasi.exports.fd_read(0, 100, 1, 112);
  assert.equal(view.getUint32(112, true), 5);
  assert.equal(new TextDecoder().decode(bytes.slice(140, 145)), 'input');
  wasi.exports.fd_read(3, 100, 1, 112);
  assert.equal(view.getUint32(112, true), 0);
  assert.deepEqual([...wasi.stdoutBytes()], [...new TextEncoder().encode('hello')]);
  assert.deepEqual([...wasi.stderrBytes()], [...new TextEncoder().encode('hello')]);
  assert.equal(wasi.exports.fd_close(1), 0);
  assert.equal(wasi.exports.fd_fdstat_get(1), 0);
  assert.equal(wasi.exports.fd_prestat_get(1), 8);
  assert.equal(wasi.exports.fd_prestat_dir_name(1), 8);
  assert.equal(wasi.exports.path_open(1), 8);
  assert.equal(wasi.exports.sched_yield(), 0);
  assert.equal(wasi.exports.poll_oneoff(), 0);
  assert.throws(() => wasi.exports.proc_exit(9), error => error.message === 'WASI proc_exit' && error.exitCode === 9);
});

test('EventSource parses named events, dispatches listeners and handles close/errors', async () => {
  const seen = [];
  const source = createEventSource('https://events.test/stream', {
    fetch: async (url, init) => {
      assert.equal(url, 'https://events.test/stream');
      assert.equal(init.headers.Accept, 'text/event-stream');
      return { text: async () => 'data: first\ndata: second\nid: 9\n\nevent: update\ndata: changed\n\n: comment\n\n' };
    }
  });
  source.onopen = () => seen.push('open');
  source.onmessage = event => seen.push([event.data, event.lastEventId]);
  source.addEventListener('update', event => seen.push(['update', event.data]));
  await tick();
  assert.equal(source.readyState, 2);
  assert.deepEqual(seen, ['open', ['first\nsecond', '9'], ['update', 'changed']]);
  const removed = () => seen.push('removed');
  source.addEventListener('message', removed);
  source.removeEventListener('message', removed);
  const closed = createEventSource('https://events.test/closed', {
    fetch: async () => ({ text: async () => 'data: ignored\n\n' })
  });
  closed.close();
  await tick();
  assert.equal(closed.readyState, 2);
  const failed = createEventSource('/failure', { fetch: async () => { throw new Error('network down'); } });
  let error;
  failed.onerror = value => { error = value; };
  await tick();
  assert.equal(failed.readyState, 2);
  assert.match(error.message, /network down/);
  const target = {};
  assert.deepEqual(installEventSource(target).installed, ['EventSource']);
  assert.deepEqual(installEventSource(target).installed, []);
  assert.equal(typeof target.EventSource, 'function');
  assert.deepEqual(installEventSource({ EventSource: function EventSource(){} }).installed, []);
});
