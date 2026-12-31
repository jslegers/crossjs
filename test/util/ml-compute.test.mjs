import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { ComputeRegistry } from '../../src/util/ml/compute.mjs';
const require = createRequire(import.meta.url);
const { ComputeRegistry: CjsComputeRegistry } = require('../../src/util/ml/compute.cjs');

for (const [label, Registry] of [['ESM', ComputeRegistry], ['CJS', CjsComputeRegistry]]) {
  test(label + ': selects only compatible backends deterministically', () => {
    const registry = new Registry();
    registry.register({ name: 'js', kind: 'javascript', priority: 1, capabilities: { operations: ['add'], dtypes: ['float32', 'float64'], memoryDomains: ['cpu'] }, operations: { add: ([a, b]) => a + b } });
    registry.register({ name: 'gpu', kind: 'webgpu', priority: 10, capabilities: { operations: ['add'], dtypes: ['float32'], memoryDomains: ['webgpu'] }, operations: { add: ([a, b]) => a + b + 100 } });
    assert.equal(registry.select('add').name, 'js');
    assert.equal(registry.select('add', { dtype: 'float32', memoryDomain: 'webgpu' }).name, 'gpu');
    assert.equal(registry.select('add', { dtype: 'int32' }).name, 'js'); // empty dtype list means unrestricted
    assert.equal(registry.select('multiply'), null);
    assert.equal(registry.select('add', { exclude: ['js'] }), null);
    assert.equal(registry.select('add', { preference: ['js', 'gpu'], memoryDomain: 'webgpu' }).name, 'gpu');
  });
  test(label + ': executes selected handlers and propagates errors without hidden fallback', async () => {
    const registry = new Registry();
    registry.register({ name: 'fast', priority: 2, capabilities: { operations: ['scale'], dtypes: ['float32'], memoryDomains: ['cpu'] }, operations: { scale: ([value], context) => value * context.options.factor } });
    const result = await registry.execute('scale', [4], { dtype: 'float32', kernelOptions: { factor: 3 } });
    assert.deepEqual(result, { backend: 'fast', result: 12 });
    registry.register({ name: 'broken', priority: 5, capabilities: { operations: ['fail'], memoryDomains: ['cpu'] }, operations: { fail: () => { throw new Error('device lost'); } } });
    await assert.rejects(registry.execute('fail', []), /device lost/);
    await assert.rejects(registry.execute('missing', []), /no compute backend supports/);
  });
  test(label + ': validates registrations and supports removal', () => {
    const registry = new Registry();
    assert.throws(() => registry.register({ name: 'bad', capabilities: { operations: [], memoryDomains: ['cpu'] }, execute() {} }), /non-empty array/);
    registry.register({ name: 'cpu', operations: { run: () => 1 }, capabilities: { operations: ['run'], memoryDomains: ['cpu'] } });
    assert.throws(() => registry.register({ name: 'cpu', operations: { run() {} }, capabilities: { operations: ['run'], memoryDomains: ['cpu'] } }), /already registered/);
    assert.equal(registry.has('cpu'), true);
    assert.equal(registry.unregister('cpu'), true);
    assert.equal(registry.unregister('cpu'), false);
    assert.deepEqual(registry.list(), []);
  });
}
