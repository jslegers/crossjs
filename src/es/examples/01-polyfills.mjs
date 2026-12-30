// Exercise the standalone ECMAScript fallback implementations without patching globals.
import assert from 'node:assert/strict';
import { at } from '../array-at.mjs';
import { hasOwn } from '../object-has-own.mjs';
import { replaceAll } from '../string-replace-all.mjs';

assert.equal(at.call(['red', 'green', 'blue'], -1), 'blue');
assert.equal(hasOwn({ feature: true }, 'feature'), true);
assert.equal(hasOwn(Object.create({ inherited: true }), 'inherited'), false);
assert.equal(replaceAll.call('a-b-a', 'a', 'x'), 'x-b-x');

console.log('Array.at:', at.call([10, 20, 30], -1));
console.log('Object.hasOwn:', hasOwn({ crossjs: true }, 'crossjs'));
console.log('String.replaceAll:', replaceAll.call('es-es', 'es', 'crossjs'));
