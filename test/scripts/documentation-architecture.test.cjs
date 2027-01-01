'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { validate } = require('../../scripts/docs/generate-documentation-architecture.cjs');
const root = path.resolve(__dirname, '../..');
test('documentation registry has unique IDs and one owner per output', () => {
  const errors = validate(root, require('../../conformance/documentation-registry.json'));
  assert.deepEqual(errors, []);
});
test('rejects duplicate output ownership and unknown statuses', () => {
  const data = structuredClone(require('../../conformance/documentation-registry.json'));
  data.entries[1].output_paths.push(data.entries[0].output_paths[0]);
  data.entries[1].status = 'unknown';
  const errors = validate(root, data);
  assert.ok(errors.some(x => x.includes('multiple owners')));
  assert.ok(errors.some(x => x.includes('Unknown documentation status')));
});
test('generated documentation is current', () => {
  const result = spawnSync(process.execPath, ['scripts/docs/generate-documentation-architecture.cjs', '--check'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
