// Exercises pure-JS fallbacks that native hosts such as Node 22 and 24 normally bypass.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as base64 from '../../src/web/base64.js';
import * as encoding from '../../src/web/encoding.js';
import * as events from '../../src/web/events.js';
import * as headers from '../../src/web/headers.js';
import * as idb from '../../src/web/indexeddb.js';
import * as dom from '../../src/web/dom-traversal.js';
import * as storage from '../../src/web/storage-persist.js';
import * as clone from '../../src/web/structured-clone.js';
import * as webgpu from '../../src/web/webgpu.js';
import * as websocket from '../../src/web/websocket.js';
import { installAnimationFrame } from '../../src/web/request-animation-frame.js';

const require = createRequire(import.meta.url);

function withoutGlobals(names, fn) {
  const saved = names.map(n => [n, Object.getOwnPropertyDescriptor(globalThis, n)]);
  try {
    for (const n of names) Object.defineProperty(globalThis, n, { value: undefined, configurable: true, writable: true });
    return fn();
  } finally {
    for (const [n, d] of saved) d ? Object.defineProperty(globalThis, n, d) : delete globalThis[n];
  }
}

test('base64 fallback round-trips ASCII at every padding length', () => {
  const samples = ['', 'a', 'ab', 'abc', 'abcd', 'hello world'];
  const expected = samples.map(s => Buffer.from(s).toString('base64'));
  withoutGlobals(['btoa', 'atob'], () => {
    samples.forEach((s, i) => {
      assert.equal(base64.btoaPolyfill(s), expected[i]);
      assert.equal(base64.atobPolyfill(expected[i]), s);
    });
  });
  const target = {};
  assert.deepEqual(base64.installBase64(target).installed, ['btoa', 'atob']);
  assert.deepEqual(base64.installBase64(target).installed, []);
});

test('UTF-8 fallback matches the native encoder and decoder on valid input', () => {
  const text = 'a é € 😀';
  const bytes = new TextEncoder().encode(text);
  withoutGlobals(['TextEncoder', 'TextDecoder'], () => {
    const target = {};
    encoding.installEncoding(target);
    const encoder = new target.TextEncoder();
    const decoder = new target.TextDecoder();
    assert.equal(encoder.encoding, 'utf-8');
    assert.equal(decoder.encoding, 'utf-8');
    assert.deepEqual(encoder.encode(text), bytes);
    assert.equal(decoder.decode(bytes), text);
    assert.equal(decoder.decode(bytes.buffer), text);
    assert.equal(decoder.decode(), '');
    assert.equal(decoder.decode(new Uint8Array([0xef, 0xbb, 0xbf, 0x61])), 'a');
    assert.equal(decoder.decode(new Uint8Array([0xff])), '\ufffd');
    assert.throws(() => new target.TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array([0xff])), TypeError);
    const out = new Uint8Array(8);
    assert.equal(encoder.encodeInto('ab', out).written, 2);
  });
});

test('EventTarget, Event and CustomEvent fallbacks dispatch and cancel', () => {
  const target = {};
  assert.deepEqual(events.installEventTarget(target).installed, ['EventTarget', 'Event', 'CustomEvent']);
  assert.deepEqual(events.installEventTarget(target).installed, []);
  const bus = new target.EventTarget();
  const seen = [];
  const listener = e => { seen.push(e.detail); e.preventDefault(); };
  events.setErrorHandler(() => {});
  try {
    bus.addEventListener('x', listener);
    bus.addEventListener('x', () => { throw new Error('isolated'); });
    assert.throws(() => bus.addEventListener('x', 'not a function'), TypeError);
    bus.addEventListener('y', () => seen.push('once'), { once: true });
    assert.equal(bus.dispatchEvent(new target.CustomEvent('x', { detail: 1, cancelable: true })), false);
    assert.equal(bus.dispatchEvent(new target.Event('y')), true);
    bus.dispatchEvent(new target.Event('y'));
    bus.removeEventListener('x', listener);
    bus.dispatchEvent(new target.CustomEvent('x', { detail: 2 }));
    assert.deepEqual(seen, [1, 'once']);
    assert.throws(() => bus.dispatchEvent({}), TypeError);
    assert.equal(events.eventTargetSupport({}).Event, false);
  } finally {
    events.setErrorHandler(undefined);
  }
});

test('Headers fallback normalizes, combines, iterates and validates', () => {
  const target = {};
  headers.installHeaders(target);
  const h = new target.Headers([['A', ' 1 '], ['a', '2']]);
  h.set('B', '3');
  h.append('Set-Cookie', 'k=v');
  assert.equal(h.get('a'), '1, 2');
  assert.equal(h.has('b'), true);
  assert.deepEqual(h.getSetCookie(), ['k=v']);
  assert.deepEqual([...h.keys()], ['a', 'b', 'set-cookie']);
  assert.deepEqual([...h.values()], ['1, 2', '3', 'k=v']);
  assert.deepEqual([...h], [...h.entries()]);
  const copy = new target.Headers(h);
  copy.delete('a');
  assert.equal(copy.get('a'), null);
  const names = [];
  copy.forEach((value, name) => names.push(name));
  assert.deepEqual(names, ['b', 'set-cookie']);
  assert.equal(new target.Headers({ c: 'd' }).get('C'), 'd');
  assert.throws(() => h.set('bad name', 'x'), TypeError);
  assert.throws(() => h.set('x', 'a\nb'), TypeError);
  assert.throws(() => new target.Headers([['only-one']]), TypeError);
});

test('IndexedDB helpers settle on request, transaction and open events', async () => {
  const later = (obj, event, fields = {}) => { queueMicrotask(() => { Object.assign(obj, fields); obj[event]({ oldVersion: 0, newVersion: 1 }); }); return obj; };
  const request = result => later({}, 'onsuccess', { result });
  const db = {
    transaction() {
      const tx = { objectStore: () => ({ get: k => request('got ' + k), put: (v, k) => request(k), delete: () => request() }) };
      setImmediate(() => tx.oncomplete && tx.oncomplete());
      return tx;
    }
  };
  assert.equal(await idb.getRecord(db, 's', 'k'), 'got k');
  assert.equal(await idb.putRecord(db, 's', 1, 'k'), 'k');
  await idb.deleteRecord(db, 's', 'k');
  await assert.rejects(idb.requestToPromise(later({}, 'onerror')), /request failed/);
  await assert.rejects(idb.transactionToPromise(later({}, 'onabort')), /transaction failed/);
  const upgrades = [];
  const open = () => { const r = { result: db }; queueMicrotask(() => { r.onupgradeneeded({ oldVersion: 0, newVersion: 1 }); r.onsuccess(); }); return r; };
  assert.equal(await idb.openDatabase({ open }, 'n', 1, (...a) => upgrades.push(a)), db);
  assert.deepEqual(upgrades, [[db, 0, 1]]);
  await assert.rejects(idb.openDatabase({ open: () => later({}, 'onerror') }, 'n', 1), /Unable to open/);
  await assert.rejects(idb.openDatabase({ open: () => later({}, 'onblocked') }, 'n', 1), /blocked/);
  await assert.rejects(idb.openDatabase(undefined, 'n', 1), /unavailable/);
});

test('DOM traversal helpers fill in matches and closest', () => {
  class Element {
    constructor(name, parent = null) { this.name = name; this.parentElement = parent; this.nodeType = 1; }
    webkitMatchesSelector(s) { return s === this.name; }
  }
  assert.equal(dom.installDOMTraversal({ Element }).installed.length, 2);
  assert.deepEqual(dom.installDOMTraversal({ Element }).installed, []);
  assert.deepEqual(dom.installDOMTraversal({}).skipped, ['Element']);
  const parent = new Element('section');
  const child = new Element('a', parent);
  assert.equal(child.matches('a'), true);
  assert.equal(child.closest('section'), parent);
  assert.equal(child.closest('nav'), null);
  const bare = { nodeType: 1, parentNode: parent, matches: () => false };
  assert.equal(dom.closest(bare, 'section'), parent);
  assert.deepEqual(dom.querySelectorAll({ querySelectorAll: () => ({ 0: 'x', length: 1 }) }, 'p'), ['x']);
  assert.throws(() => dom.matches(null, 'a'), TypeError);
  assert.throws(() => dom.matches({}, 'a'), /unavailable/);
  assert.throws(() => dom.querySelectorAll({}, 'a'), TypeError);
});

test('memory storage follows the Storage method contract', () => {
  const target = {};
  withoutGlobals(['localStorage', 'sessionStorage'], () => storage.installStorage(target));
  const s = target.localStorage;
  s.setItem(1, 2);
  assert.equal(s.getItem('1'), '2');
  assert.equal(s.key(0), '1');
  assert.equal(s.key(9), null);
  assert.equal(s.length, 1);
  s.removeItem(1);
  assert.equal(s.getItem(1), null);
  s.setItem('a', 'b');
  s.clear();
  assert.equal(s.length, 0);
});

test('structuredClone install fallback preserves structured values and rejects transfer lists', () => {
  const target = {};
  assert.deepEqual(clone.installStructuredClone(target).installed, ['structuredClone']);
  assert.deepEqual(clone.installStructuredClone(target).installed, []);
  assert.deepEqual(target.structuredClone({ a: [1] }), { a: [1] });
  assert.equal(target.structuredClone(1n), 1n);
  const date = new Date('2024-01-02T03:04:05.000Z');
  assert.equal(target.structuredClone(date).getTime(), date.getTime());
  assert.throws(() => target.structuredClone({}, { transfer: [{}] }), { name: 'DataCloneError' });
});

test('animation frame fallback runs callbacks and honours cancellation', async () => {
  const target = {};
  installAnimationFrame(target);
  let cancelled = false;
  target.cancelAnimationFrame(target.requestAnimationFrame(() => { cancelled = true; }));
  const time = await new Promise(resolve => target.requestAnimationFrame(resolve));
  assert.equal(typeof time, 'number');
  assert.equal(cancelled, false);
});

test('WebGPU and WebSocket resolution use what the host provides', async () => {
  const adapter = { requestDevice: async d => ({ d }) };
  const gpu = { requestAdapter: async () => adapter };
  assert.equal((await webgpu.resolveWebGpu({ navigator: { gpu } })).adapter, adapter);
  assert.match((await webgpu.resolveWebGpu({ navigator: { gpu: { requestAdapter: async () => null } } })).error, /null/);
  assert.match((await webgpu.resolveWebGpu({}, { tryDawn: false })).error, /unavailable/);
  assert.deepEqual(await webgpu.requestWebGpuDevice(adapter, { a: 1 }), { d: { a: 1 } });
  await assert.rejects(webgpu.requestWebGpuDevice(null), /Invalid/);
  assert.match(webgpu.installWebGpu({ navigator: { gpu } }).note, /Native/);
  assert.match(webgpu.installWebGpu({}).note, /vendored|packaged/i);
  class WebSocket {}
  assert.equal((await websocket.resolveWebSocket({ WebSocket })).source, 'native');
  assert.equal(websocket.getWebSocket({ WebSocket }), WebSocket);
  assert.throws(() => websocket.getWebSocket({}), /missing/);
  assert.deepEqual(websocket.installWebSocket({ WebSocket }).installed, []);
  assert.match(websocket.installWebSocket({}).note, /resolveWebSocket/);
});

test('groupBy fallbacks install on a realm that lacks them', () => {
  const realms = {
    'object-group-by': { Object: { create: Object.create, values: Object.values } },
    'map-group-by': { Map: function FakeMap() { return new Map(); } }
  };
  for (const [file, realm] of Object.entries(realms)) {
    const mod = require(`../../src/es/${file}.cjs`);
    assert.equal(mod.detect(realm), false);
    const groupBy = mod.install(realm);
    assert.equal(mod.detect(realm), true);
    const out = groupBy([1, 2, 3], n => (n % 2 ? 'odd' : 'even'));
    assert.deepEqual(out instanceof Map ? out.get('odd') : out.odd, [1, 3]);
    assert.throws(() => groupBy(null, () => 0), TypeError);
  }
});
