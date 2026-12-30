import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import bigeasy, * as esm from '../../src/util/bigeasy/index.mjs';

const require = createRequire(import.meta.url);
const cjs = require('../../src/util/bigeasy/index.cjs');
const names = [
  'amalgamate', 'ascension', 'avenue', 'bTree', 'constrain', 'designate',
  'dilute', 'eject', 'extant', 'fracture', 'hashFnv', 'homogenize',
  'interrupt', 'journalist', 'keyify', 'magazine', 'memento', 'mvcc',
  'operation', 'perhaps', 'reciprocate', 'rescue', 'riffle', 'satiate',
  'semblance', 'sequester', 'skip', 'splice', 'transcript', 'turnstile',
  'twiddle', 'verbatim', 'vivifyer', 'whittle', 'writeahead'
];

test('bigeasy CommonJS and ESM namespaces expose the same 35 modules', () => {
  assert.equal(cjs, bigeasy);
  for (const name of names) {
    assert.ok(bigeasy[name], name + ' is exposed');
    assert.equal(esm[name], bigeasy[name], name + ' ESM export matches');
  }
  assert.equal(esm.default, bigeasy);
});

test('Destructible and all formerly private licensed helpers are public', async () => {
  assert.equal(bigeasy.destructible, bigeasy.Destructible);
  assert.equal(typeof bigeasy.List, 'function');
  assert.equal(typeof bigeasy.extant.coalesce, 'function');
  assert.equal(typeof bigeasy.interrupt.create, 'function');
  assert.equal(typeof bigeasy.keyify.stringify, 'function');
  assert.equal(typeof bigeasy.nop, 'function');
  assert.equal(typeof bigeasy.perhaps.Future, 'function');
  assert.equal(typeof bigeasy.sprintfJs.sprintf, 'function');
  assert.equal(typeof bigeasy.stacktraceParser.parse, 'function');
  assert.equal(typeof bigeasy.location, 'function');
  assert.equal(typeof bigeasy.identifier, 'string');

  const lifecycle = new bigeasy.Destructible('bigeasy-api-test');
  let cleaned = false;
  lifecycle.destruct(() => { cleaned = true; });
  lifecycle.destroy();
  await lifecycle.promise;
  assert.equal(cleaned, true);
});

test('keyify uses the one canonical vendored implementation', () => {
  const vendored = require('../../vendor/node_modules/keyify');
  assert.equal(bigeasy.keyify, vendored);
  const first = { b: 2, a: 1 };
  const second = { a: 1, b: 2 };
  assert.equal(bigeasy.keyify.stringify(first), bigeasy.keyify.stringify(second));
  assert.deepEqual(bigeasy.keyify.parse(bigeasy.keyify.stringify(first)), first);
});

test('shared helper components use their canonical vendored modules', () => {
  assert.equal(bigeasy.extant, require('../../vendor/node_modules/extant'));
  assert.equal(bigeasy.interrupt, require('../../vendor/node_modules/interrupt'));
  assert.equal(bigeasy.perhaps, require('../../vendor/node_modules/perhaps'));
  assert.equal(bigeasy.nop, require('../../vendor/node_modules/nop'));
  assert.equal(bigeasy.sprintfJs, require('../../vendor/node_modules/sprintf-js'));
  assert.equal(bigeasy.stacktraceParser, require('../../vendor/node_modules/stacktrace-parser'));
  assert.equal(bigeasy.extant.coalesce(null, undefined, 'value'), 'value');
  assert.equal(bigeasy.sprintfJs.sprintf('value: %s', 42), 'value: 42');
});

test('Memento resolves the shared Avenue package instead of a nested duplicate', () => {
  const mementoRequire = createRequire(new URL('../../vendor/node_modules/memento/memento.js', import.meta.url));
  const avenuePath = mementoRequire.resolve('avenue');
  assert.equal(avenuePath, require.resolve('../../vendor/node_modules/avenue/queue.js'));
  assert.equal(mementoRequire('avenue'), bigeasy.avenue);
  assert.ok(bigeasy.memento);
});

test('List remains available as a public Destructible building block', () => {
  const list = new bigeasy.List();
  assert.equal(list.empty, true);
  list.push('first');
  list.push('second');
  assert.deepEqual(list.slice(), ['first', 'second']);
  assert.equal(list.shift(), 'first');
  assert.deepEqual([...list], ['second']);
});
