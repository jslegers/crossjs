import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createCrypto, createWorkerClient, transfer, compress, decompress, createSandbox } from '../../runtime.mjs';

// Minimal in-process Worker: replies according to the request type.
function fakeWorker({ events = true } = {}) {
  const listeners = {};
  const worker = {
    terminated: false,
    postMessage({ id, type, payload }) {
      if (type === 'unsendable') throw new Error('cannot clone');
      if (type === 'silent') return;
      const data = type === 'fail' ? { id, error: { name: 'RangeError', message: 'no' } } : { id, result: payload };
      queueMicrotask(() => (events ? listeners.message : worker.onmessage)({ data }));
    },
    terminate() { this.terminated = true; },
    crash() { (events ? listeners.error : worker.onerror)({ message: 'crashed' }); }
  };
  if (events) worker.addEventListener = (name, fn) => { listeners[name] = fn; };
  return worker;
}

describe('worker client', () => {
  for (const events of [true, false]) it(`request/reply (${events ? 'addEventListener' : 'onmessage'})`, async () => {
    const client = createWorkerClient(fakeWorker({ events }));
    assert.equal(await client.request('echo', 5), 5);
    await assert.rejects(client.request('fail'), { name: 'RangeError', message: 'no' });
    await assert.rejects(client.request('unsendable'), /cannot clone/);
    assert.equal(client.pending, 0);
  });
  it('rejects pending requests on crash and terminate', async () => {
    const worker = fakeWorker(), client = createWorkerClient(worker);
    const crashed = client.request('silent'); worker.crash();
    await assert.rejects(crashed, /crashed/);
    const stopped = client.request('silent'); client.terminate(); client.terminate();
    await assert.rejects(stopped, /terminated/);
    await assert.rejects(client.request('echo'), /closed/);
    assert.ok(worker.terminated);
  });
  it('validates input and transfers values', () => {
    assert.throws(() => createWorkerClient(null), TypeError);
    assert.deepEqual(transfer({ a: 1 }), { a: 1 });
  });
});

const real = globalThis.crypto ?? (await import('node:crypto')).webcrypto;
describe('crypto adapter', () => {
  it('wraps a provider and validates arrays', () => {
    const c = createCrypto(real);
    assert.equal(c.getRandomValues(new Uint8Array(4)).length, 4);
    assert.throws(() => c.getRandomValues([]), TypeError);
    assert.match(c.randomUUID(), /^[0-9a-f-]{36}$/);
  });
  it('builds a v4 UUID without native randomUUID', () => {
    const c = createCrypto({ subtle: {}, getRandomValues: a => real.getRandomValues(a) });
    assert.match(c.randomUUID(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    assert.throws(() => createCrypto({}), /unavailable/);
  });
});

describe('compression adapter', () => {
  it('round-trips gzip', { skip: typeof CompressionStream !== 'function' }, async () => {
    const input = new Uint8Array(10000).fill(7);
    const packed = await compress(input, 'gzip');
    assert.ok(packed.length < input.length);
    assert.deepEqual(await decompress(packed, 'gzip'), input);
  });
  it('reports an unsupported runtime', async () => {
    await assert.rejects(compress(new Uint8Array(1), 'gzip', { global: {} }), /not supported/);
  });
});

describe('sandbox guards', () => {
  it('requires a URL and a browser document', () => {
    assert.throws(() => createSandbox(), TypeError);
    assert.throws(() => createSandbox({ url: 'https://sandbox.example/' }), /browser document/);
  });
});
