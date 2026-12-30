import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const io = require('../../src/util/io/index.cjs');
const traits = require('../../src/util/traits.cjs');
const optional = require('../../src/util/optional-import.cjs');

test('CommonJS IO entry points execute the same public operations', async () => {
  assert.equal(io.decodeText(io.encodeText('cjs')), 'cjs');
  assert.deepEqual(io.decodeJSON(io.encodeJSON({ cjs: true })), { cjs: true });
  assert.deepEqual(io.decodeJSONBytes(io.encodeJSONBytes([1, 2])), [1, 2]);
  assert.equal(io.detectDelimiter('a;b'), ';');
  assert.deepEqual(io.parseCSV('a,b\n1,2'), [{ a: '1', b: '2' }]);
  assert.equal(io.stringifyCSV([{ a: '1' }]), 'a\n1');
  assert.deepEqual(await io.collectBytes(io.streamBytes(new Uint8Array([1, 2]))), new Uint8Array([1, 2]));
  assert.deepEqual(await io.readBytes(new Uint8Array([3, 4])), new Uint8Array([3, 4]));
  assert.equal(await io.readText(new Uint8Array([111, 107])), 'ok');
  assert.deepEqual(await io.loadJSON(new Blob([io.saveJSON({ ok: 1 })])), { ok: 1 });
  assert.deepEqual(await io.loadCSV(new Blob([io.saveCSV([{ x: 1 }])])), [{ x: '1' }]);
  assert.deepEqual([...io.writeBytes(new Uint8Array([5]))], [5]);
  assert.deepEqual([...io.writeText('x')], [120]);
});

test('CommonJS trait entry point validates and applies defaults and symbol members', () => {
  const symbol = Symbol('run');
  const trait = traits.defineTrait('CJS', {
    methods: [symbol, 'read'],
    properties: ['ready'],
    defaults: { read() { return this.value; } }
  });
  const target = { ready: true, value: 7, [symbol]() { return 1; } };
  // Defaults are not present until the trait is implemented.
  assert.equal(traits.isTrait(target, trait), false);
  assert.equal(trait.is(target), false);
  assert.throws(() => trait.assert(target), /read/);
  traits.implementTrait(target, trait);
  assert.equal(traits.isTrait(target, trait), true);
  assert.equal(trait.is(target), true);
  assert.equal(trait.assert(target), target);
  assert.equal(target.read(), 7);
  assert.equal(Object.keys(target).includes('read'), false);
  assert.throws(() => traits.assertTrait({}, trait), /run/);
  assert.equal(traits.isTrait(null, trait), false);
  assert.equal(traits.isTrait({}, null), false);
  assert.throws(() => traits.defineTrait('bad', { methods: [1] }), /keys/);
  assert.throws(() => traits.defineTrait('bad', { properties: [false] }), /keys/);
  assert.throws(() => traits.defineTrait('bad', { defaults: 42 }), /defaults/);
  assert.throws(() => traits.implementTrait({}, null), /trait definition/);
  assert.throws(() => traits.implementTrait({}, trait, null), /implementation/);
  assert.throws(() => traits.assertTrait(null, trait), /expected an object/);
});

test('CommonJS optional loader caches success, transforms values and retries failures', async () => {
  let calls = 0;
  const loader = optional.createOptionalLoader(module => ({ value: module.value }));
  const importer = async () => ({ value: ++calls });
  const first = await loader.load(importer);
  assert.deepEqual(first, { value: 1 });
  assert.equal(await loader.load(importer), first);
  loader.forget(importer);
  assert.deepEqual(await loader.load(importer), { value: 2 });

  let attempts = 0;
  const retry = async () => {
    attempts++;
    if (attempts === 1) throw new Error('temporary');
    throw 'unavailable';
  };
  assert.equal((await loader.load(retry)).error, 'temporary');
  assert.equal((await loader.load(retry)).error, 'unavailable');
  assert.equal(attempts, 2);
  assert.equal((await loader.load(retry)).error, 'unavailable');
  assert.equal(attempts, 3);
});
