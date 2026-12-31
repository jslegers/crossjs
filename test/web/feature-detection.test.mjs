import test from 'node:test';
import assert from 'node:assert/strict';
import cjs from '../../src/index.cjs';
import * as esm from '../../index.mjs';

test('CommonJS and ESM expose identical feature detection keys and results', () => {
  const empty = Object.create(null);
  assert.deepEqual(Object.keys(cjs.detect(empty)).sort(), Object.keys(esm.detect(empty)).sort());
  assert.deepEqual(cjs.detect(empty), esm.detect(empty));
  assert.ok(Object.values(esm.detect(empty)).every(value => value === false));
});

test('Node feature detection follows the supplied target runtime, not the ambient process', () => {
  const browserRealm = { Array, Object, String, Promise, Function, Number, Math };
  const nodeRealm = { ...browserRealm, process: { versions: { node: '24.0.0' } } };
  const browser = esm.detect(browserRealm);
  const node = esm.detect(nodeRealm);
  for (const id of Object.keys(esm.polyfills).filter(key => key.startsWith('node.'))) {
    assert.equal(browser[id], false, id);
    assert.equal(node[id], true, id);
  }
  assert.equal(esm.capabilities(browserRealm).environment, 'unknown');
  assert.equal(esm.capabilities(nodeRealm).environment, 'node');
});

test('Web aggregate detection never claims support without the required native APIs', () => {
  const empty = esm.detect({});
  assert.equal(empty['web.all'], false);
  assert.equal(empty['web.core'], false);
  assert.equal(empty['web.dom'], false);
  assert.equal(empty['web.headers'], false);
  assert.equal(empty['web.broadcastChannel'], false);

  const native = {
    AbortController, AbortSignal, TextEncoder, TextDecoder, URL, URLSearchParams,
    fetch() {}, Headers, Request, Response, ReadableStream, WritableStream,
    TransformStream, Blob, File: class NativeFile extends Blob {}, FormData
  };
  const detected = esm.detect(native);
  assert.equal(detected['web.core'], true);
  assert.equal(detected['web.all'], true);
  assert.equal(detected['web.dom'], false);
  assert.equal(detected['web.headers'], true);
  assert.equal(detected['web.broadcastChannel'], false);
  assert.deepEqual(cjs.detect(native), detected);
  assert.deepEqual(Object.keys(cjs.capabilities(native).native).sort(), Object.keys(esm.capabilities(native).native).sort());
  assert.equal(esm.capabilities(native).native.filesystem, false);
});

test('feature detection reports partial native Web API availability accurately', () => {
  const target = { TextEncoder, TextDecoder, AbortController };
  const result = esm.detect(target);
  assert.equal(result['web.text-encoding'], true);
  assert.equal(result['web.abort-controller'], false);
  assert.equal(result['web.all'], false);
});
