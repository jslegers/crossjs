import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import * as SharedBytes from '../../src/shared/bytes.mjs';
import * as SharedObject from '../../src/shared/object.mjs';
import * as LegacyBytes from '../../src/util/bytes.mjs';
import * as LegacyObject from '../../src/util/object.mjs';
const require = createRequire(import.meta.url);
const sharedBytesCjs = require('../../src/shared/bytes.cjs');
const legacyBytesCjs = require('../../src/util/bytes.cjs');
const sharedObjectCjs = require('../../src/shared/object.cjs');
const legacyObjectCjs = require('../../src/util/object.cjs');

test('shared byte and object implementations back unchanged public utility facades', () => {
  for (const name of ['toUint8Array', 'concatUint8Arrays', 'encodeBase64', 'decodeBase64']) {
    assert.equal(LegacyBytes[name], SharedBytes[name]);
    assert.equal(legacyBytesCjs[name], sharedBytesCjs[name]);
  }
  for (const name of ['get', 'has', 'set', 'pick', 'omit', 'mapValues', 'mapKeys', 'mapEntries', 'invert', 'isPlainObject', 'shallowClone', 'prop', 'matches']) {
    assert.equal(LegacyObject[name], SharedObject[name]);
    assert.equal(legacyObjectCjs[name], sharedObjectCjs[name]);
  }
});

test('shared modules have no imports and do not export private implementation helpers', () => {
  for (const path of ['src/shared/bytes.cjs', 'src/shared/object.cjs']) {
    const source = readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /\brequire\s*\(|\bimport\s/);
  }
  assert.deepEqual(Object.keys(sharedBytesCjs).sort(), ['concatUint8Arrays', 'decodeBase64', 'encodeBase64', 'toUint8Array']);
  assert.deepEqual(Object.keys(sharedObjectCjs).sort(), ['get', 'has', 'invert', 'isPlainObject', 'mapEntries', 'mapKeys', 'mapValues', 'matches', 'omit', 'pick', 'prop', 'set', 'shallowClone']);
  assert.equal(Object.hasOwn(sharedObjectCjs, 'pathOf'), false);
  assert.equal(Object.hasOwn(sharedObjectCjs, 'defineOwn'), false);
});

test('shared byte primitives preserve view boundaries and round-trip Base64', () => {
  const backing = new Uint8Array([9, 251, 255, 8]);
  const view = new Uint8Array(backing.buffer, 1, 2);
  const bytes = SharedBytes.toUint8Array(view);
  assert.equal(bytes.buffer, backing.buffer);
  assert.equal(bytes.byteOffset, view.byteOffset);
  assert.equal(bytes.byteLength, 2);
  assert.deepEqual([...SharedBytes.concatUint8Arrays([view, new Uint8Array([1])])], [251, 255, 1]);
  assert.equal(SharedBytes.encodeBase64(view), '+/8=');
  assert.equal(SharedBytes.encodeBase64(view, { urlSafe: true, padding: false }), '-_8');
  assert.deepEqual([...SharedBytes.decodeBase64('-_8', { urlSafe: true })], [251, 255]);
  assert.throws(() => SharedBytes.toUint8Array('no'), TypeError);
});

test('shared object primitives preserve own-property and immutable-update semantics', () => {
  const source = { nested: { rows: [{ value: 2 }] }, own: undefined };
  assert.equal(SharedObject.get(source, 'nested.rows[0].value'), 2);
  assert.equal(SharedObject.get(source, 'nested.missing', 'fallback'), 'fallback');
  assert.equal(SharedObject.has(source, 'own'), true);
  assert.equal(SharedObject.has(source, 'toString'), false);
  const changed = SharedObject.set(source, 'nested.rows[0].value', 3);
  assert.notEqual(changed, source);
  assert.equal(source.nested.rows[0].value, 2);
  assert.equal(changed.nested.rows[0].value, 3);
  assert.deepEqual(SharedObject.pick(source.nested, ['rows']), { rows: source.nested.rows });
  assert.deepEqual(SharedObject.omit({ a: 1, b: 2 }, ['a']), { b: 2 });
  assert.deepEqual(SharedObject.mapValues({ a: 1, b: 2 }, value => value * 2), { a: 2, b: 4 });
  assert.deepEqual(SharedObject.mapKeys({ a: 1 }, (_value, key) => key.toUpperCase()), { A: 1 });
  assert.deepEqual(SharedObject.mapEntries({ a: 1 }, ([key, value]) => [key.toUpperCase(), value + 1]), { A: 2 });
  assert.deepEqual(SharedObject.invert({ a: 'x' }), { x: 'a' });
  assert.equal(SharedObject.isPlainObject(Object.create(null)), true);
  assert.equal(SharedObject.isPlainObject(new Date()), false);
  const map = new Map([['x', 1]]);
  assert.notEqual(SharedObject.shallowClone(map), map);
  assert.equal(SharedObject.prop('nested.rows[0].value')(source), 2);
  assert.equal(SharedObject.matches({ a: 1 }, { a: 1 }), true);
  assert.equal(SharedObject.matches({ a: 2 }, { a: 1 }), false);
});

test('shared object set treats prototype-sensitive path segments as own data properties', () => {
  const payload = { polluted: true };
  const changed = SharedObject.set({}, '__proto__', payload);
  assert.equal(Object.getPrototypeOf(changed), Object.prototype);
  assert.equal(Object.hasOwn(changed, '__proto__'), true);
  assert.equal(changed.__proto__, payload);
  assert.equal({}.polluted, undefined);

  const nested = SharedObject.set({}, '__proto__.polluted', true);
  assert.equal(Object.getPrototypeOf(nested), Object.prototype);
  assert.equal(Object.hasOwn(nested, '__proto__'), true);
  assert.equal(nested.__proto__.polluted, true);
  assert.equal({}.polluted, undefined);
});
