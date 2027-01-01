import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { createMemoryStoragePersist, createFileStorage, installStorage } from '../../src/web/storage-persist.js';
import { createSerialWriteQueue } from '../../src/web/internal/storage-write-queue.js';
import { createBlob, createFile, createFileReader, installBlob } from '../../src/web/blob.js';
import { getFetch, createFetchAdapter, resolveFetch, resolveFetchWithHeaders } from '../../src/web/fetch.js';
import { wasmSupport, getWebAssembly, compileWasm, instantiateWasm, instantiateStreaming, createWasiContext } from '../../src/web/wasm.js';
import { createEventSource, installEventSource } from '../../src/web/eventsource.js';
import { installMinimalStreams, ReadableStream as FallbackReadableStream, WritableStream as FallbackWritableStream, TransformStream as FallbackTransformStream, CountQueuingStrategy, ByteLengthQueuingStrategy } from '../../src/web/streams-min.js';

const tick = () => new Promise(resolve => setTimeout(resolve, 10));
const readPersistedJson = async file => JSON.parse(await fs.readFile(file, 'utf8'));

const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
};

test('serial persistence queue isolates flush barriers and preserves write order', async () => {
  const first = deferred();
  const second = deferred();
  const firstStarted = deferred();
  const secondStarted = deferred();
  const started = [];
  const queue = createSerialWriteQueue(async snapshot => {
    started.push(snapshot);
    if (snapshot === 'first') {
      firstStarted.resolve();
      await first.promise;
      return;
    }
    secondStarted.resolve();
    await second.promise;
  });

  queue.enqueue('first');
  const firstFlush = queue.flush();
  await firstStarted.promise;

  queue.enqueue('second');
  const secondFlush = queue.flush();

  first.resolve();
  await secondStarted.promise;
  second.reject(new Error('later write failed'));

  // The first barrier must not observe a failure from the later write.
  await firstFlush;
  await assert.rejects(secondFlush, /later write failed/);
  assert.deepEqual(started, ['first', 'second']);
  await queue.flush();
});

test('concurrent flush barriers independently observe the writes they captured', async () => {
  const failure = deferred();
  const started = deferred();
  const queue = createSerialWriteQueue(async () => {
    started.resolve();
    await failure.promise;
  });

  queue.enqueue('will-fail');
  const firstFlush = queue.flush();
  const secondFlush = queue.flush();
  await started.promise;
  failure.reject(new Error('persistence failed'));

  await assert.rejects(firstFlush, /persistence failed/);
  await assert.rejects(secondFlush, /persistence failed/);
  await queue.flush();
});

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
  await memory.flush();

  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'crossjs-storage-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'storage.json');
  const storage = await createFileStorage(file);
  assert.equal(storage.getItem('missing'), null);
  storage.setItem('number', 42);
  await storage.flush();
  assert.deepEqual(await readPersistedJson(file), { number: '42' });
  storage.setItem('second', 'value');
  storage.removeItem('number');
  await storage.flush();
  assert.equal(storage.key(0), 'second');
  assert.deepEqual(await readPersistedJson(file), { second: 'value' });
  storage.clear();
  await storage.flush();
  assert.deepEqual(await readPersistedJson(file), {});

  await fs.writeFile(file, '{invalid json');
  const recovered = await createFileStorage(file);
  assert.equal(recovered.length, 0);
  recovered.setItem('recovered', 'yes');
  await recovered.flush();
  assert.deepEqual(await readPersistedJson(file), { recovered: 'yes' });

  const failedPath = path.join(dir, 'missing', 'storage.json');
  const failed = await createFileStorage(failedPath);
  failed.setItem('pending', 'yes');
  await assert.rejects(failed.flush(), error => error?.code === 'ENOENT');
  await fs.mkdir(path.dirname(failedPath), { recursive: true });
  failed.setItem('recovered', 'yes');
  await failed.flush();
  assert.deepEqual(await readPersistedJson(failedPath), { pending: 'yes', recovered: 'yes' });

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
  assert.equal(await blob.text(), 'AABDE7');
  assert.equal(blob.size, 6);
  assert.equal(blob.type, 'text/plain');
  assert.equal((await blob.arrayBuffer()).byteLength, 6);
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
    reconnect: false,
    fetch: async (url, init) => {
      assert.equal(url, 'https://events.test/stream');
      assert.equal(init.headers.Accept, 'text/event-stream');
      return { text: async () => 'data: first\ndata: second\nid: 9\n\nevent: update\ndata: changed\n\n: comment\n\n' };
    }
  });
  source.onopen = () => seen.push('open');
  source.onmessage = event => seen.push([event.data, event.lastEventId]);
  const updateComplete = new Promise(resolve => source.addEventListener('update', event => { seen.push(['update', event.data]); resolve(); }));
  await updateComplete;
  assert.equal(source.readyState, 2);
  assert.deepEqual(seen, ['open', ['first\nsecond', '9'], ['update', 'changed']]);
  const removed = () => seen.push('removed');
  source.addEventListener('message', removed);
  source.removeEventListener('message', removed);
  const closed = createEventSource('https://events.test/closed', {
    reconnect: false,
    fetch: async () => ({ text: async () => 'data: ignored\n\n' })
  });
  closed.close();
  await tick();
  assert.equal(closed.readyState, 2);
  const failed = createEventSource('/failure', { reconnect: false, fetch: async () => { throw new Error('network down'); } });
  const errorEvent = new Promise(resolve => { failed.onerror = resolve; });
  const error = await errorEvent;
  assert.equal(failed.readyState, 2);
  assert.match(error.message, /network down/);
  const target = {};
  assert.deepEqual(installEventSource(target).installed, ['EventSource']);
  assert.deepEqual(installEventSource(target).installed, []);
  assert.equal(typeof target.EventSource, 'function');
  assert.deepEqual(installEventSource({ EventSource: function EventSource(){} }).installed, []);
});

test('minimal Streams fallback covers readable, writable, transform and strategy paths', async () => {
  const target = {};
  assert.deepEqual(installMinimalStreams(target).installed, [
    'ReadableStream', 'WritableStream', 'TransformStream',
    'CountQueuingStrategy', 'ByteLengthQueuingStrategy'
  ]);
  assert.deepEqual(installMinimalStreams(target).installed, []);
  assert.equal(installMinimalStreams(target, { force: true }).installed.length, 5);
  assert.equal(new CountQueuingStrategy({ highWaterMark: 3 }).highWaterMark, 3);
  assert.equal(new CountQueuingStrategy().size('anything'), 1);
  const bytes = new ByteLengthQueuingStrategy();
  assert.equal(bytes.size(new Uint8Array(4)), 4);
  assert.equal(bytes.size('abc'), 3);
  assert.equal(bytes.size(null), 1);

  const started = [];
  const readable = new FallbackReadableStream({
    start(controller) { started.push('start'); controller.enqueue('first'); },
    pull(controller) { controller.enqueue('second'); controller.close(); }
  });
  const reader = readable.getReader();
  assert.deepEqual(await reader.read(), { value: 'first', done: false });
  assert.deepEqual(await reader.read(), { value: 'second', done: false });
  assert.deepEqual(await reader.read(), { value: undefined, done: true });
  assert.deepEqual(started, ['start']);
  reader.releaseLock();
  await assert.rejects(reader.read(), TypeError);

  let cancelled;
  const cancellable = new FallbackReadableStream({
    start(controller) { controller.enqueue('discard'); },
    cancel(reason) { cancelled = reason; }
  });
  const cancelReader = cancellable.getReader();
  await cancelReader.cancel('stop');
  assert.equal(cancelled, 'stop');
  assert.deepEqual(await cancelReader.read(), { value: undefined, done: true });

  const errored = new FallbackReadableStream({ start(controller) { controller.error(new Error('stream failed')); } });
  await assert.rejects(errored.getReader().read(), /stream failed/);
  const pullingError = new FallbackReadableStream({ pull(controller) { controller.error(new Error('pull failed')); } });
  await assert.rejects(pullingError.getReader().read(), /pull failed/);

  const forkSource = new FallbackReadableStream({ start(controller) { controller.enqueue(1); controller.enqueue(2); controller.close(); } });
  const [forkA, forkB] = forkSource.tee();
  assert.deepEqual(await forkA.getReader().read(), { value: 1, done: false });
  assert.deepEqual(await forkB.getReader().read(), { value: 2, done: false });
  await forkSource.cancel('cancelled');

  const writes = [];
  const writable = new FallbackWritableStream({
    start() { writes.push('start'); },
    write(chunk) { writes.push(chunk); },
    close() { writes.push('close'); }
  });
  const writer = writable.getWriter();
  await writer.ready;
  await writer.write('one');
  await writer.close();
  assert.deepEqual(writes, ['start', 'one', 'close']);
  const aborted = [];
  const abortWriter = new FallbackWritableStream({ abort(reason) { aborted.push(reason); } }).getWriter();
  await abortWriter.abort('cancel write');
  assert.deepEqual(aborted, ['cancel write']);
  const emptyWriter = new FallbackWritableStream().getWriter();
  await emptyWriter.write('ignored');
  await emptyWriter.close();
  await emptyWriter.abort();

  const transform = new FallbackTransformStream({
    transform(chunk, controller) { controller.enqueue(chunk.toUpperCase()); },
    flush(controller) { controller.enqueue('END'); }
  });
  const transformWriter = transform.writable.getWriter();
  await transformWriter.write('hello');
  await transformWriter.close();
  const transformReader = transform.readable.getReader();
  assert.deepEqual(await transformReader.read(), { value: 'HELLO', done: false });
  assert.deepEqual(await transformReader.read(), { value: 'END', done: false });
  assert.deepEqual(await transformReader.read(), { value: undefined, done: true });
  const passthrough = new FallbackTransformStream();
  await passthrough.writable.getWriter().write('same');
  assert.equal((await passthrough.readable.getReader().read()).value, 'same');
});
