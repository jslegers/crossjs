import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import random from '../../src/util/random.mjs';
import randomBrowser from '../../src/util/random-browser.mjs';
import sharedRandom from '../../src/shared/random.mjs';

const require = createRequire(import.meta.url);
const randomCjs = require('../../src/util/random.cjs');
const sharedRandomCjs = require('../../src/shared/random.cjs');

test('customRandom is deterministic with an injected byte source and rejects out-of-range samples', () => {
  const requests = [];
  const makeId = random.customRandom((length) => {
    requests.push(length);
    return Uint8Array.from([0, 1, 2, 3, 4, 5, 6, 7]);
  }, 'abc', 5);

  assert.equal(makeId(), 'abcab');
  assert.equal(requests.length, 1);
  assert.ok(requests[0] >= 5);

  const rejectionSampled = random.customRandom(
    () => Uint8Array.from([5, 7, 0, 4, 3, 6, 1, 2, 4]),
    'abcde',
    4
  );
  assert.equal(rejectionSampled(), 'aedb');
});

test('customRandom validates its provider, alphabet and output size', () => {
  assert.throws(() => random.customRandom(null), TypeError);
  assert.throws(() => random.customRandom(() => new Uint8Array(1), 'a'), RangeError);
  assert.throws(() => random.customRandom(() => new Uint8Array(1), 'aab'), RangeError);
  assert.throws(() => random.customRandom(() => new Uint8Array(1), 'ab', 0), RangeError);
  assert.throws(() => random.customRandom(() => null, 'ab', 1)(), TypeError);
});

test('secureBytes returns the requested number of bytes from a secure host provider', () => {
  const bytes = random.secureBytes(32);
  assert.ok(bytes instanceof Uint8Array);
  assert.equal(bytes.byteLength, 32);
  for (const byte of bytes) assert.ok(Number.isInteger(byte) && byte >= 0 && byte <= 255);
});

test('customAlphabet and nanoid return identifiers within their declared alphabets and sizes', () => {
  const alphabet = 'abcXYZ012';
  const custom = random.customAlphabet(alphabet, 24)();
  assert.equal(custom.length, 24);
  assert.ok([...custom].every(character => alphabet.includes(character)));

  const id = random.nanoid(21);
  assert.equal(id.length, 21);
  assert.ok([...id].every(character => random.DEFAULT_ALPHABET.includes(character)));
});

test('CommonJS and ESM random utility surfaces agree for deterministic generation', () => {
  assert.equal(random.DEFAULT_ALPHABET, randomCjs.DEFAULT_ALPHABET);
  const bytes = () => Uint8Array.from([0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(
    random.customRandom(bytes, 'abc', 5)(),
    randomCjs.customRandom(bytes, 'abc', 5)()
  );
});

test('shared and browser random facades use the same host-neutral identifier algorithm', () => {
  const bytes = () => Uint8Array.from([0, 1, 2, 3, 4, 5, 6, 7]);
  const expected = sharedRandom.customRandom(bytes, 'abc', 5)();
  assert.equal(sharedRandomCjs.customRandom(bytes, 'abc', 5)(), expected);
  assert.equal(random.customRandom(bytes, 'abc', 5)(), expected);
  assert.equal(randomBrowser.customRandom(bytes, 'abc', 5)(), expected);
  assert.equal(random.DEFAULT_ALPHABET, sharedRandom.DEFAULT_ALPHABET);
  assert.equal(randomBrowser.DEFAULT_ALPHABET, sharedRandom.DEFAULT_ALPHABET);
  assert.equal(typeof randomBrowser.secureBytes, 'function');
});

test('shared random primitives remain host-neutral and browser facade excludes Node crypto', () => {
  const sharedSource = readFileSync(new URL('../../src/shared/random.cjs', import.meta.url), 'utf8');
  const browserSource = readFileSync(new URL('../../src/util/random-browser.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(sharedSource, /\b(?:require|import)\s*\(/);
  assert.doesNotMatch(browserSource, /node:crypto|from\s+['"]node:/);
});
