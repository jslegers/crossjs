import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const inventoryPath = fileURLToPath(new URL('../../conformance/interoperability-ecosystems.json', import.meta.url));
const inventory = JSON.parse(readFileSync(inventoryPath, 'utf8'));

test('interoperability architecture defines the four shared layers', () => {
  assert.deepEqual(inventory.architecture.layers.map(layer => layer.id), [
    'data', 'numerical-compute', 'ml-interoperability', 'domain-adapters'
  ]);
  for (const layer of inventory.architecture.layers) {
    assert.ok(layer.responsibilities.length > 0, layer.id);
  }
  assert.equal(inventory.architecture.cleanRoom, true);
  assert.deepEqual(inventory.architecture.mandatoryExternalRuntimeDependencies, []);
});

test('requested numerical, dataframe and ML ecosystems are first-class matrix entries', () => {
  const targets = new Map(inventory.ecosystems.map(target => [target.id, target]));
  for (const id of [
    'transformers-js', 'pytorch', 'numpy', 'pandas', 'scipy',
    'scikit-learn', 'polars', 'apache-arrow', 'onnx-runtime', 'webgpu'
  ]) {
    assert.ok(targets.has(id), 'missing interoperability target: ' + id);
  }
  assert.ok(targets.has('tensorflow-js'));
  assert.ok(targets.has('geospatial-ecosystems'));
});

test('interoperability matrix distinguishes adapter kinds from maturity', () => {
  const validKinds = new Set([
    'native-crossjs', 'api-compatible-subset', 'data-format-memory-interoperability',
    'optional-external-runtime-adapter'
  ]);
  const validMaturity = new Set(['implemented', 'partial', 'experimental', 'planned', 'candidate']);
  const rapids = inventory.ecosystems.find(target => target.id === 'rapidsai-node');
  assert.equal(rapids.maturity, 'candidate');
  for (const target of inventory.ecosystems) {
    assert.ok(target.reference.startsWith('http') || target.reference.startsWith('../'));
    assert.ok(validMaturity.has(target.maturity), target.id);
    assert.ok(target.interoperability.length > 0, target.id);
    for (const kind of target.interoperability) assert.ok(validKinds.has(kind), target.id + ':' + kind);
    assert.ok(target.criticalBoundaries.length > 0, target.id);
    assert.ok(target.runtimePolicy.length > 0, target.id);
  }
});

test('external frameworks are adapters, not mandatory reimplementations or dependencies', () => {
  const transformers = inventory.ecosystems.find(item => item.id === 'transformers-js');
  assert.equal(transformers.maturity, 'partial');
  assert.match(transformers.runtimePolicy, /optional|Optional|do not reimplement|do not make|do not claim/i);
  for (const id of ['pytorch', 'onnx-runtime', 'tensorflow-js']) {
    const target = inventory.ecosystems.find(item => item.id === id);
    assert.equal(target.maturity, 'planned');
    assert.match(target.runtimePolicy, /optional|Optional|do not reimplement|do not make|do not claim/i);
  }
  assert.match(inventory.architecture.principle, /not wholesale reimplementations/);
  assert.match(inventory.architecture.zeroCopyPolicy, /ownership and lifetime/);
  const arrow = inventory.ecosystems.find(item => item.id === 'apache-arrow');
  assert.equal(arrow.maturity, 'partial');
  assert.ok(arrow.implementedSurface.some(item => /primitive buffer-table/.test(item)));
  assert.match(arrow.runtimePolicy, /not Arrow IPC/);
  assert.ok(arrow.validation.includes('test/util/storage-column.test.mjs'));
  assert.ok(arrow.validation.includes('test/util/arrow-apache-arrow-runtime.test.mjs'));
});

test('shared contracts preserve dataframe and numerical semantics', () => {
  assert.ok(inventory.crossEcosystemContracts.some(rule => /null, NaN, missing, masked/.test(rule)));
  assert.ok(inventory.crossEcosystemContracts.some(rule => /schema, labels\/indexes/.test(rule)));
  assert.ok(inventory.crossEcosystemContracts.some(rule => /Device memory is opaque/.test(rule)));
  assert.ok(inventory.implementationOrder.some(step => /Arrow-compatible/.test(step)));
  assert.ok(inventory.implementationOrder.some(step => /PyTorch and Transformers\.js/.test(step)));
});

test('NumPy and PyTorch tensor layout claims are backed by independent reference fixtures', () => {
  for (const id of ['numpy', 'pytorch']) {
    const target = inventory.ecosystems.find(item => item.id === id);
    assert.equal(target.maturity, 'planned');
    assert.match(target.validation, /reference-fixtures\.json/);
    assert.ok(target.testedSurface.some(item => /strides/.test(item)));
  }
  const numpy = inventory.ecosystems.find(item => item.id === 'numpy');
  assert.ok(numpy.knownDifferences.some(item => /negative-stride/.test(item)));
  const transformers = inventory.ecosystems.find(item => item.id === 'transformers-js');
  assert.match(transformers.validation, /ml-transformersjs-runtime\.test\.mjs/);
  assert.ok(transformers.testedSurface.some(item => /CPU Tensor import\/export/.test(item)));
  assert.ok(transformers.criticalBoundaries.some(item => /CPU versus WebGPU device residency/.test(item)));
});
