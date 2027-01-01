'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const { buildReport } = require('../../scripts/dependencies/audit-provenance.cjs');

const root = path.resolve(__dirname, '../..');

test('dependency provenance audit distinguishes staging, runtime and publication evidence', () => {
  const report = buildReport(root);
  assert.equal(report.schemaVersion, 1);
  assert.ok(report.summary.vendorManifestRecords > 0);
  assert.equal(report.publication.vendorIncludedByPackageAllowlist, true);
  assert.equal(report.publication.tarballInclusionVerified, false);
  assert.match(report.evidence.tarballEvidenceRequired, /npm pack/);
});

test('confirmed Undici loader remains a visible production-boundary finding', () => {
  const report = buildReport(root);
  assert.ok(report.runtime.vendorNodeModulesReferences.some(reference =>
    reference.path === 'src/web/http-adapters.js'
  ));
  assert.equal(report.runtime.status, 'unresolved-loader-targets-present');
  const undici = report.runtime.vendorNodeModulesReferences.find(reference => reference.path === 'src/web/http-adapters.js');
  assert.equal(undici.specifier, '../../vendor/node_modules/undici/index.js');
  assert.equal(undici.targetPath, 'vendor/node_modules/undici/index.js');
  assert.equal(undici.targetExists, false);
  assert.equal(report.undici.manifestStatus, 'vendored-and-loaded');
  assert.equal(report.undici.declaredInVendorPackage, false);
  assert.equal(report.undici.presentInVendorLock, false);
  assert.equal(report.undici.trackedEntryExists, false);
  assert.equal(report.summary.undiciManifestMismatch, true);
});

test('already-internalized peer declarations are flagged for review, not silently removed', () => {
  const report = buildReport(root);
  const candidates = report.peerDependencies.filter(item => item.internalizedCandidate);
  assert.deepEqual(candidates.map(item => item.name).sort(), ['gpu.js', 'indexeddb']);
  assert.ok(candidates.every(item => item.disposition === 'review-for-obsolete-peer-declaration'));
});

test('vendor provenance records have the minimum auditable fields', () => {
  const report = buildReport(root);
  assert.deepEqual(report.structuralErrors, []);
  assert.ok(report.vendorPackages.every(record =>
    record.name && record.version && record.license && record.upstream && record.status && Array.isArray(record.usedBy)
  ));
});
