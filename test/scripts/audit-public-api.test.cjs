'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..', '..');
const pkg = require(path.join(root, 'package.json'));
const report = require(path.join(root, 'reports', 'public-api-audit.json'));
const luciad = require(path.join(root, 'conformance', 'luciad-api-inventory.json'));

test('public API audit covers every declared package export', () => {
  assert.equal(report.packageExportCount, Object.keys(pkg.exports).length);
  assert.equal(report.entries.length, Object.keys(pkg.exports).length);
  assert.equal(report.missingTargetCount, 0);
  assert.equal(new Set(report.entries.map(entry => entry.export)).size, report.entries.length);
  for (const entry of report.entries) {
    assert.ok(Array.isArray(entry.implementationFiles));
    assert.ok(Array.isArray(entry.typeFiles));
    assert.ok(Array.isArray(entry.runtimeRequirements));
    assert.ok(Array.isArray(entry.testFiles));
    assert.ok(Array.isArray(entry.documentedSymbols));
    assert.ok(Array.isArray(entry.placeholderSignals));
  }
});

test('shared numerical, spatial and I/O entrypoints have focused test associations', () => {
  const byExport = new Map(report.entries.map(entry => [entry.export, entry]));
  for (const name of ['./util/ml', './util/nd-array', './util/geodesy', './util/quadtree', './util/rtree', './util/packed-rtree', './util/io/gltf']) {
    const entry = byExport.get(name);
    assert.ok(entry, name + ' is present in the package export audit');
    assert.ok(entry.testFiles.length > 0, name + ' has mapped test evidence');
  }
  assert.ok(byExport.get('./util/ml').implementationFiles.some(file => file.endsWith('/util/ml/index.cjs')));
});

test('optional acceleration and host integrations remain explicitly experimental', () => {
  const byExport = new Map(report.entries.map(entry => [entry.export, entry]));
  for (const name of ['./util/gpu', './util/webgpu', './web/webgpu', './web/webgl', './web/webrtc']) {
    assert.equal(byExport.get(name).status, 'experimental', name + ' is not promoted to implemented');
    assert.ok(byExport.get(name).runtimeRequirements.length > 0);
  }
});

test('LuciadRIA is tracked as a full planned target without claiming implementation', () => {
  assert.equal(luciad.product, 'LuciadRIA');
  assert.equal(luciad.implementationStatus, 'planned');
  assert.equal(luciad.inventoryStatus, 'domain-inventory-only');
  assert.equal(luciad.symbolInventoryStatus, 'not-yet-enumerated');
  assert.ok(luciad.capabilities.length >= 20);
  assert.ok(luciad.capabilities.every(capability =>
    capability.status === 'planned' &&
    capability.implementation.length === 0 &&
    capability.tests.length === 0
  ));
  assert.equal(report.luciad.implementationStatus, 'planned');
  assert.equal(report.luciad.capabilityCount, luciad.capabilities.length);
});

test('placeholder findings are traceable to real source lines', () => {
  for (const entry of report.entries) {
    for (const signal of entry.placeholderSignals) {
      const file = path.join(root, signal.file);
      assert.ok(fs.existsSync(file), signal.file + ' exists');
      assert.ok(Number.isInteger(signal.line) && signal.line > 0);
      assert.ok(signal.signal);
    }
  }
});
