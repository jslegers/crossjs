'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const cjsAssert = require('../../modules/node/assert.cjs');
const querystring = require('../../modules/node/querystring.cjs');
const { PersistentVirtualFS } = require('../../modules/runtime/persistent-fs.cjs');

test('CommonJS assert adapter covers equality, exception and promise helpers', async () => {
  cjsAssert.ok(true);
  cjsAssert.equal(1, '1');
  cjsAssert.notEqual(1, 2);
  cjsAssert.strictEqual(NaN, NaN);
  cjsAssert.notStrictEqual(1, '1');
  cjsAssert.deepStrictEqual({ nested: [1] }, { nested: [1] });
  cjsAssert.notDeepStrictEqual({ value: 1 }, { value: 2 });
  assert.throws(() => cjsAssert.ok(false), cjsAssert.AssertionError);
  assert.throws(() => cjsAssert.equal(1, 2), cjsAssert.AssertionError);
  assert.throws(() => cjsAssert.notEqual(1, 1), cjsAssert.AssertionError);
  assert.throws(() => cjsAssert.strictEqual(1, 2), cjsAssert.AssertionError);
  assert.throws(() => cjsAssert.notStrictEqual(1, 1), cjsAssert.AssertionError);
  assert.throws(() => cjsAssert.deepStrictEqual({}, { a: 1 }), cjsAssert.AssertionError);
  assert.throws(() => cjsAssert.notDeepStrictEqual({}, {}), cjsAssert.AssertionError);
  assert.match(cjsAssert.throws(() => { throw new TypeError('bad'); }, /bad/).message, /bad/);
  assert.throws(() => cjsAssert.throws(() => {}, /missing/), cjsAssert.AssertionError);
  assert.throws(() => cjsAssert.throws(() => { throw new Error('x'); }, /y/), cjsAssert.AssertionError);
  assert.throws(() => cjsAssert.throws(() => { throw new Error('x'); }, TypeError), cjsAssert.AssertionError);
  assert.equal(cjsAssert.doesNotThrow(() => 7), 7);
  assert.equal(await cjsAssert.rejects(Promise.reject(new Error('async')), /async/).then(e => e.message), 'async');
  await cjsAssert.doesNotReject(Promise.resolve('ok'));
  assert.throws(() => cjsAssert.doesNotThrow(() => { throw Error('sync'); }), cjsAssert.AssertionError);
  await assert.rejects(cjsAssert.doesNotReject(Promise.reject(Error('no'))), cjsAssert.AssertionError);
  await assert.rejects(cjsAssert.rejects(Promise.resolve()), cjsAssert.AssertionError);
  await assert.rejects(cjsAssert.rejects(Promise.reject(Error('x')), /y/), cjsAssert.AssertionError);
  await assert.rejects(cjsAssert.rejects(Promise.reject(Error('x')), TypeError), cjsAssert.AssertionError);
});

test('CommonJS querystring adapter covers custom codecs, separators and malformed input', () => {
  assert.equal(querystring.stringify(null), '');
  assert.equal(querystring.stringify({ a: ['x', null, undefined], b: '!' }), 'a=x&a=&b=%21');
  assert.equal(querystring.stringify({ a: 'b' }, ';', ':', { encodeURIComponent: value => '[' + value + ']' }), '[a]:[b]');
  assert.deepEqual({ ...querystring.parse('a=1&a=2&b=3') }, { a: ['1', '2'], b: '3' });
  assert.deepEqual({ ...querystring.parse('a=1&b=2', '&', '=', { maxKeys: 1 }) }, { a: '1' });
  assert.deepEqual({ ...querystring.parse('a=1&b=2', '&', '=', { maxKeys: 0 }) }, { a: '1', b: '2' });
  assert.deepEqual({ ...querystring.parse('bad=%E0%A4%A') }, { bad: '%E0%A4%A' });
  assert.deepEqual({ ...querystring.parse('a+b=c+d') }, { 'a b': 'c d' });
  assert.equal(querystring.escape("!'()*"), '%21%27%28%29%2A');
  assert.equal(querystring.unescape('%E0%A4%A'), '%E0%A4%A');
  assert.equal(querystring.encode, querystring.stringify);
  assert.equal(querystring.decode, querystring.parse);
});

test('CommonJS PersistentVirtualFS persists, restores and removes snapshots', async () => {
  const name = 'coverage-cjs-' + process.pid;
  const first = await PersistentVirtualFS.open({ name });
  first.mkdirSync('/data');
  first.writeFileSync('/data/a.txt', 'first');
  assert.equal(first.existsSync('/data/a.txt'), true);
  assert.equal(first.statSync('/data/a.txt').size, 5);
  assert.deepEqual(first.readdirSync('/data'), ['a.txt']);
  await first.flush();
  await first.writeFile('/data/b.txt', 'second');
  assert.equal(await first.readFile('/data/b.txt', 'utf8'), 'second');
  first.renameSync('/data/a.txt', '/data/renamed.txt');
  await first.flush();
  first.unlinkSync('/data/b.txt');
  await first.close();

  const restored = await PersistentVirtualFS.open({ name });
  assert.equal(restored.readFileSync('/data/renamed.txt', 'utf8'), 'first');
  assert.equal(restored.existsSync('/data/b.txt'), false);
  await restored.destroy();
  const empty = await PersistentVirtualFS.open({ name });
  assert.equal(empty.existsSync('/data/renamed.txt'), false);
  await empty.destroy();
});
