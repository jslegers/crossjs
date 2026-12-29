// Install selected features into a separate target, leaving real globals alone.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const crossjs = createRequire(import.meta.url)('../../../index.cjs'); // in your app: require('crossjs')

const realm = {};
const { installed } = crossjs.install({ global: realm, features: ['node.events', 'node.buffer'] });
assert.deepEqual(installed, ['node.events', 'node.buffer']);
assert.equal(typeof realm.EventEmitter, 'function');
console.log('installed:', installed.join(', '));
console.log('fetch available natively:', crossjs.capabilities().native.fetch);
