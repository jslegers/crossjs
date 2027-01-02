'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const { deriveRelease, updateReadme, updateVersionSource, packageReleaseMetadata, buildReleaseStatusReport } = require('../../scripts/update-release-status.cjs');

function roadmap(items) {
  return { status_values: ['available', 'claimed', 'blocked', 'done'],
    work_items: items.map((item, index) => ({ id: item.id || 'M-' + index,
      priority: item.priority || 'P1', status: item.status || 'done' })) };
}
function policy(overrides = {}) {
  return { base_version: '0.1.0', prerelease_number: 0,
    maturity_gates: {
      experimental: { requires_all_priorities_done: ['P0', 'P1'] },
      alpha: { requires_all_priorities_done: ['P0', 'P1', 'P2'] },
      beta: { requires_all_priorities_done: ['P0', 'P1', 'P2', 'P3'] },
      'release-candidate': { maintainer_approved: false, required_work_items: [] },
      stable: { maintainer_approved: false, required_work_items: [] }
    }, ...overrides };
}

test('unfinished P0/P1 roadmap work keeps the project experimental', () => {
  const result = deriveRelease(policy(), roadmap([
    { id: 'CORE-1', priority: 'P1', status: 'claimed' },
    { id: 'RESEARCH-1', priority: 'P3', status: 'done' }
  ]));
  assert.equal(result.status, 'experimental');
  assert.equal(result.version, '0.1.0-0.dev.0');
  assert.deepEqual(result.blockingWorkItems, ['CORE-1']);
});

test('unprioritized incomplete roadmap work blocks promotion conservatively', () => {
  const result = deriveRelease(policy(), roadmap([{ id: 'UNPRIORITIZED', status: 'available' }]));
  assert.equal(result.status, 'experimental');
  assert.deepEqual(result.blockingWorkItems, ['UNPRIORITIZED']);
});

test('completing P0/P1 but not P2 promotes only to alpha', () => {
  const result = deriveRelease(policy(), roadmap([
    { id: 'CORE-1', priority: 'P1', status: 'done' },
    { id: 'FEATURE-1', priority: 'P2', status: 'available' }
  ]));
  assert.equal(result.status, 'alpha');
  assert.equal(result.version, '0.1.0-alpha.0');
  assert.deepEqual(result.blockingWorkItems, ['FEATURE-1']);
});

test('completing P0/P1/P2 promotes to beta without implying stable readiness', () => {
  const result = deriveRelease(policy(), roadmap([
    { id: 'CORE-1', priority: 'P1', status: 'done' },
    { id: 'RESEARCH-1', priority: 'P3', status: 'available' }
  ]));
  assert.equal(result.status, 'beta');
  assert.equal(result.version, '0.1.0-beta.0');
});

test('release candidate requires explicit approval and every scoped milestone done', () => {
  const items = roadmap([{ id: 'CORE-1', priority: 'P1', status: 'done' }]);
  assert.equal(deriveRelease(policy(), items).status, 'beta');
  const approvedPolicy = policy({ maturity_gates: {
    ...policy().maturity_gates,
    'release-candidate': { maintainer_approved: true, required_work_items: ['CORE-1'] }
  } });
  const approved = deriveRelease(approvedPolicy, items);
  assert.equal(approved.status, 'release-candidate');
  assert.equal(approved.version, '0.1.0-rc.0');
});

test('approved release candidate remains blocked until its declared scope is complete', () => {
  const result = deriveRelease(policy({ maturity_gates: {
    ...policy().maturity_gates,
    'release-candidate': { maintainer_approved: true, required_work_items: ['CORE-1'] }
  } }), roadmap([{ id: 'CORE-1', priority: 'P1', status: 'claimed' }]));
  assert.equal(result.status, 'experimental');
});

test('stable requires explicit stable approval after the release-candidate gate', () => {
  const items = roadmap([{ id: 'CORE-1', priority: 'P1', status: 'done' }]);
  const result = deriveRelease(policy({ maturity_gates: {
    ...policy().maturity_gates,
    'release-candidate': { maintainer_approved: true, required_work_items: ['CORE-1'] },
    stable: { maintainer_approved: true, required_work_items: ['CORE-1'] }
  } }), items);
  assert.equal(result.status, 'stable');
  assert.equal(result.version, '0.1.0');
});

test('stable approval without a non-empty completed scope cannot promote release status', () => {
  const result = deriveRelease(policy({ maturity_gates: {
    ...policy().maturity_gates,
    'release-candidate': { maintainer_approved: true, required_work_items: ['CORE-1'] },
    stable: { maintainer_approved: true, required_work_items: [] }
  } }), roadmap([{ id: 'CORE-1', priority: 'P1', status: 'done' }]));
  assert.equal(result.status, 'release-candidate');
});

test('README status replacement requires exactly one marker pair', () => {
  const readme = '# Project\n\n<!-- crossjs:release-status:start -->\nold status\n<!-- crossjs:release-status:end -->\n\nMore text\n';
  const output = updateReadme(readme, { status: 'experimental', version: '0.1.0-0.dev.0' });
  assert.match(output, /Experimental/);
  assert.ok(output.includes('0.1.0-0.dev.0'));
  assert.match(output, /\n\nMore text/);
  assert.throws(() => updateReadme('# Missing markers', { status: 'experimental', version: '0.1.0-0.dev.0' }), /marker pair/);
});

test('unknown roadmap statuses and duplicate milestone IDs are rejected', () => {
  assert.throws(() => deriveRelease(policy(), roadmap([{ id: 'X', status: 'pending' }])), /Invalid roadmap/);
  assert.throws(() => deriveRelease(policy(), roadmap([{ id: 'X' }, { id: 'X' }])), /unique/);
});

test('release status keeps CommonJS and ESM package entry versions synchronized', () => {
  assert.equal(updateVersionSource("var version = '1.0.0-rc.21';", '0.1.0-0.dev.0', 'cjs'),
    "var version = '0.1.0-0.dev.0';");
  assert.equal(updateVersionSource("export const version = '1.0.0-rc.21';", '0.1.0-0.dev.0', 'esm'),
    "export const version = '0.1.0-0.dev.0';");
  assert.throws(() => updateVersionSource("var version = 'old'; var version = 'older';", '0.1.0', 'cjs'),
    /exactly one/);
});

test('volatile roadmap metrics stay outside stable package release metadata', () => {
  const claimed = deriveRelease(policy(), roadmap([
    { id: 'BLOCKER', priority: 'P1', status: 'available' },
    { id: 'TRANSITION', priority: 'P1', status: 'claimed' }
  ]));
  const completed = deriveRelease(policy(), roadmap([
    { id: 'BLOCKER', priority: 'P1', status: 'available' },
    { id: 'TRANSITION', priority: 'P1', status: 'done' }
  ]));
  assert.equal(claimed.status, 'experimental');
  assert.equal(completed.status, 'experimental');
  assert.deepEqual(packageReleaseMetadata(claimed), packageReleaseMetadata(completed));
  assert.deepEqual(Object.keys(packageReleaseMetadata(claimed)), ['version', 'status', 'roadmap', 'policy']);
  assert.notDeepEqual(buildReleaseStatusReport(claimed), buildReleaseStatusReport(completed));
  assert.deepEqual(buildReleaseStatusReport(claimed).counts, claimed.counts);
  assert.deepEqual(buildReleaseStatusReport(claimed).blockingWorkItems, claimed.blockingWorkItems);
});
