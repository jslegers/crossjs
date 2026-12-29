import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../src/web/edge/worker.mjs';

test('edge worker entry responds with CrossJS runtime capability smoke result', async () => {
  const response = await worker.fetch();
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.version, '1.0.0-rc.21');
  assert.equal(body.runtime, 'worker-or-edge');
  assert.equal(body.fetch, 'function');
});
