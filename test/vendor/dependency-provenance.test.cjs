'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');
const { buildReport, checkReport, findVendorRuntimeReferences } = require('../../scripts/dependencies/audit-provenance.cjs');

const root = path.resolve(__dirname, '../..');

test('dependency provenance audit distinguishes staging, runtime and publication evidence', () => {
  const report = buildReport(root);
  assert.equal(report.schemaVersion, 1);
  assert.equal(report.generatedBy, 'scripts/dependencies/audit-provenance.cjs');
  assert.ok(report.summary.vendorManifestRecords > 0);
  assert.equal(report.publication.vendorIncludedByPackageAllowlist, true);
  assert.equal(report.publication.tarballInclusionVerified, false);
  assert.equal(report.publication.policyCompliant, false);
  assert.equal(report.publication.policyStatus, 'vendor-staging-included-by-package-allowlist');
  assert.match(report.evidence.tarballEvidenceRequired, /npm pack/);
  assert.ok(report.runtime.limitations.length >= 3);
});

test('confirmed Undici loader remains a visible production-boundary finding', () => {
  const report = buildReport(root);
  const undici = report.runtime.vendorNodeModulesReferences.find(reference => reference.path === 'src/web/http-adapters.js');
  assert.ok(undici);
  assert.equal(report.runtime.status, 'unresolved-loader-targets-present');
  assert.equal(undici.specifier, '../../vendor/node_modules/undici/index.js');
  assert.equal(undici.targetPath, 'vendor/node_modules/undici/index.js');
  assert.equal(undici.targetExists, false);
  assert.equal(report.undici.manifestStatus, 'unresolved-loader-target');
  assert.equal(report.undici.declaredInVendorPackage, false);
  assert.equal(report.undici.presentInVendorLock, false);
  assert.equal(report.undici.trackedEntryExists, false);
  assert.equal(report.undici.optionalPeerDeclared, false);
  assert.deepEqual(report.undici.fallbackCallSites, ['src/web/fetch-http.js', 'src/web/websocket.js']);
  assert.equal(report.runtime.vendorNodeModulesReferences.find(reference => reference.path === 'src/web/undici-vendor.js'), undefined);
  assert.equal(report.summary.undiciManifestMismatch, false);
  assert.equal(report.summary.undiciLoaderTargetMissing, true);
  assert.equal(report.summary.undiciOptionalPeerUndeclared, true);
});

test('RealDOM vendor loader is tracked as a runtime dependency with provenance', () => {
  const report = buildReport(root);
  const realdom = report.runtime.vendorNodeModulesReferences.find(reference =>
    reference.path === 'src/web/dom-realtime.js'
  );
  assert.ok(realdom);
  assert.equal(realdom.targetExists, true);
  assert.equal(realdom.packageName, '@webqit/realdom');
  assert.equal(realdom.manifestRecordPresent, true);
  assert.equal(realdom.manifestStatus, 'vendored-and-loaded');
  assert.equal(realdom.installedPackageVersion, '2.1.40');
  assert.equal(realdom.lockVersion, '2.1.40');
  assert.equal(realdom.packageLicense, 'MIT');
  assert.equal(realdom.provenanceComplete, true);
  assert.equal(realdom.policyStatus, 'production-policy-violation-vendor-staging-runtime-reference');
  assert.equal(report.summary.unregisteredVendorRuntimeReferences, 0);
  assert.equal(report.summary.vendorRuntimePolicyFindings, 2);
  assert.equal(report.summary.provenanceCompleteVendorRuntimeReferences, 1);
  assert.deepEqual(report.runtime.unregisteredVendorReferences, []);
});

test('RealDOM transitive runtime closure is reconciled against the vendor provenance manifest', () => {
  const report = buildReport(root);
  const realdom = report.runtime.vendorNodeModulesReferences.find(reference =>
    reference.packageName === '@webqit/realdom'
  );
  assert.ok(realdom);
  assert.deepEqual(realdom.dependencyClosure.map(record => record.name), [
    '@webqit/realdom',
    '@webqit/observer',
    '@webqit/util'
  ]);
  assert.equal(realdom.dependencyClosure.find(record => record.name === '@webqit/observer').manifestRecordPresent, true);
  assert.equal(realdom.dependencyClosure.find(record => record.name === '@webqit/util').manifestRecordPresent, true);
  assert.deepEqual(report.runtime.unregisteredVendorPackages, []);
  assert.equal(report.summary.unregisteredVendorDependencyClosurePackages, 0);
});

test('already-internalized peer declarations are flagged for review, not silently removed', () => {
  const report = buildReport(root);
  const candidates = report.peerDependencies.filter(item => item.internalizedCandidate);
  assert.deepEqual(candidates.map(item => item.name).sort(), ['gpu.js', 'indexeddb']);
  assert.ok(candidates.every(item => item.disposition === 'review-for-obsolete-peer-declaration'));
});

test('vendor provenance records retain source revisions and auditable metadata', () => {
  const report = buildReport(root);
  assert.deepEqual(report.structuralErrors, []);
  assert.ok(report.vendorPackages.every(record =>
    record.name && record.version && record.license && record.upstream && record.status &&
    record.notes && Array.isArray(record.usedBy)
  ));
  assert.equal(report.vendorPackages.find(record => record.name === 'delta-api').upstreamCommit,
    'c06c3fad1c46606b88decb6412ffdb54330a97e0');
});

test('TypeScript source files are included in literal vendor-loader scans', () => {
  const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-provenance-'));
  try {
    const source = path.join(temporaryRoot, 'src', 'adapter');
    fs.mkdirSync(source, { recursive: true });
    fs.writeFileSync(path.join(source, 'loader.ts'),
      'const specifier = "../../vendor/node_modules/example/index.js";\n');
    const references = findVendorRuntimeReferences(temporaryRoot);
    assert.equal(references.length, 1);
    assert.equal(references[0].path, 'src/adapter/loader.ts');
    assert.equal(references[0].targetExists, false);
  } finally {
    fs.rmSync(temporaryRoot, { recursive: true, force: true });
  }
});

test('generated provenance snapshot is current and the CLI check succeeds', () => {
  const expected = JSON.stringify(buildReport(root), null, 2) + '\n';
  const actual = fs.readFileSync(path.join(root, 'conformance/dependency-provenance.json'), 'utf8');
  let offset = 0;
  while (offset < expected.length && offset < actual.length && expected[offset] === actual[offset]) offset += 1;
  assert.equal(actual, expected, 'snapshot differs at offset ' + offset + ': expected=' + JSON.stringify(expected.slice(Math.max(0, offset - 80), offset + 160)) + '; actual=' + JSON.stringify(actual.slice(Math.max(0, offset - 80), offset + 160)));
  assert.deepEqual(checkReport(root), { valid: true });
  const result = spawnSync(process.execPath, [
    path.join(root, 'scripts/dependencies/audit-provenance.cjs'),
    '--check'
  ], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
