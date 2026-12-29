import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../src/web/edge/worker.mjs';

test('edge worker entry responds with CrossJS runtime capability smoke result', async () => {
  const response = await worker.fetch();
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.runtime, 'worker-or-edge');
  assert.equal(body.fetch, 'function');
  assert.equal(body.textEncoder, 'function');
  assert.equal(body.abortController, 'function');
  assert.equal(Number.isInteger(body.installed), true);
});
