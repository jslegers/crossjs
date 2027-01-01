'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { validateAuditCatalog } = require('../../scripts/audit-audit-integrity.cjs');

const root = path.join(__dirname, '..', '..');
const catalog = require('../../conformance/audit-catalog.json');
const pkg = require('../../package.json');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');
const apiMap = require('../../conformance/api-test-map.json');

test('audit catalog references declared commands, real evidence and CI jobs', () => {
  const result = validateAuditCatalog(catalog, pkg, workflow, apiMap);
  assert.equal(result.status, 'passed', result.errors.join('\n'));
  assert.ok(result.auditCount >= 8);
  assert.ok(result.catalogContractFiles >= 2);
  assert.ok(result.mappedApiAreas > 0);
});

test('meta-audit rejects duplicate IDs and missing npm commands', () => {
  const broken = {
    schemaVersion: 1,
    audits: [
      { id: 'same', command: 'missing:command', scriptFile: 'scripts/nope.cjs',
        testFiles: ['test/nope.test.cjs'], contractFiles: ['conformance/nope.contract.mts'], documentation: ['docs/nope.md'],
        ciJobs: ['missing-job'], scope: 'test', doesNotProve: ['nothing'] },
      { id: 'same', command: 'missing:command', scriptFile: 'scripts/nope.cjs',
        testFiles: ['test/nope.test.cjs'], documentation: ['docs/nope.md'],
        ciJobs: ['missing-job'], scope: 'test', doesNotProve: ['nothing'] }
    ]
  };
  const result = validateAuditCatalog(broken, { scripts: {} }, '', {});
  assert.equal(result.status, 'failed');
  assert.ok(result.errors.some(error => error.includes('duplicated')));
  assert.ok(result.errors.some(error => error.includes('not declared')));
  assert.ok(result.errors.some(error => error.includes('evidence file missing')));
  assert.ok(result.errors.some(error => error.includes('conformance/nope.contract.mts')));
  assert.ok(result.errors.some(error => error.includes('CI job does not exist')));
});

test('meta-audit rejects API test-map entries without existing evidence', () => {
  const result = validateAuditCatalog({ schemaVersion: 1, audits: [] }, { scripts: {} }, '', {
    'util.missing': ['test/does-not-exist.test.cjs']
  });
  assert.equal(result.status, 'failed');
  assert.ok(result.errors.some(error => error.includes('mapped test file missing')));
  assert.ok(result.errors.some(error => error.includes('catalog must contain')));
});
