import test from 'node:test';
import assert from 'node:assert/strict';
import { defineTrait, implementTrait, isTrait, assertTrait } from '../../src/util/traits.mjs';

test('traits validate structural method and property requirements', () => {
  const Drawable = defineTrait('Drawable', { methods: ['draw'], properties: ['visible'] });
  const value = { visible: true, draw() { return 'drawn'; } };
  assert.equal(isTrait(value, Drawable), true);
  assert.equal(Drawable.is({ draw() {} }), false);
  assertTrait(value, Drawable);
  assert.throws(() => assertTrait({ draw() {} }, Drawable), /visible/);
});

test('trait defaults are installed only when an implementation is missing', () => {
  const Describable = defineTrait('Describable', {
    methods: ['describe'],
    defaults: { describe() { return this.name; }, label() { return 'default'; } }
  });
  const value = { name: 'Ada', label() { return 'custom'; } };
  assert.equal(implementTrait(value, Describable), value);
  assert.equal(value.describe(), 'Ada');
  assert.equal(value.label(), 'custom');
  assert.equal(isTrait(value, Describable), true);
});

test('trait implementation can override defaults and target prototypes', () => {
  const Closeable = defineTrait('Closeable', { methods: ['close'], defaults: { close() { return false; } } });
  class Resource {}
  implementTrait(Resource.prototype, Closeable, { close() { return true; } });
  assert.equal(new Resource().close(), true);
});

test('trait definitions validate inputs and report missing methods', () => {
  assert.throws(() => defineTrait(''), /non-empty/);
  assert.throws(() => defineTrait('Bad', { defaults: { run: 1 } }), /must be functions/);
  const Runnable = defineTrait('Runnable', { methods: ['run'] });
  assert.throws(() => implementTrait({}, Runnable), /run\(\)/);
  assert.throws(() => implementTrait(null, Runnable), /target/);
});

test('trait keys may be symbols', () => {
  const read = Symbol('read');
  const Readable = defineTrait('Readable', { methods: [read] });
  const value = { [read]() { return 42; } };
  assert.equal(Readable.is(value), true);
});
