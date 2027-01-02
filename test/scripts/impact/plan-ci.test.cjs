'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  JOBS,
  normalizePath,
  collectExportTargets,
  matchExportTargets,
  generatedRelationsFor,
  resolveTestImpact,
  classifyPath,
  buildPlan,
  loadDependencyGraph,
  areasFromGraphDependants
} = require('../../../scripts/impact/plan-ci.cjs');

const catalog = {
  audits: [
    {
      id: 'arrow-conformance',
      scriptFile: 'scripts/verify-arrow-fixtures.cjs',
      testFiles: ['test/util/arrow-apache-arrow-runtime.test.mjs'],
      ciJobs: ['apache-arrow-runtime', 'pyarrow-runtime', 'node']
    },
    {
      id: 'public-api',
      scriptFile: 'scripts/audit-public-api.cjs',
      testFiles: ['test/scripts/audit-public-api.test.cjs'],
      ciJobs: ['documentation', 'node']
    }
  ]
};

test('normalizes Git path separators without accepting parent traversal', () => {
  assert.equal(normalizePath('.\\docs\\guide.md'), 'docs/guide.md');
  assert.equal(classifyPath('../outside.js', catalog).tier, 'T3');
});

test('documentation-only changes retain documentation and ledger jobs only', () => {
  const plan = buildPlan(['docs/README.md', 'CONTRIBUTING.md'], { catalog });
  assert.equal(plan.tier, 'T0');
  assert.deepEqual(plan.selectedJobs, ['documentation', 'test-ledger']);
  assert.deepEqual(plan.omittedJobs, JOBS.filter(job => !plan.selectedJobs.includes(job)));
  assert.equal(plan.fallback, false);
});

test('declaration changes select the TypeScript gate without the full runtime matrix', () => {
  const plan = buildPlan(['types/util.d.ts', 'conformance/typescript-contracts/util.mts'], { catalog });
  assert.equal(plan.tier, 'T2');
  assert.deepEqual(plan.selectedJobs, ['documentation', 'test-ledger']);
});

test('shared storage and table source selects platform and Arrow interoperability jobs', () => {
  const plan = buildPlan(['src/util/storage.cjs', 'src/util/table.mjs'], { catalog });
  assert.deepEqual(plan.selectedJobs, [
    'documentation',
    'apache-arrow-runtime',
    'pyarrow-runtime',
    'node',
    'browsers',
    'runtimes',
    'cloudflare-worker',
    'report',
    'test-ledger'
  ]);
  assert.equal(plan.tier, 'T3');
});

test('ML source selects Transformers.js interoperability', () => {
  const plan = buildPlan(['src/util/ml/tensor.cjs'], { catalog });
  assert.ok(plan.selectedJobs.includes('transformersjs-runtime'));
  assert.ok(plan.selectedJobs.includes('node'));
  assert.ok(plan.selectedJobs.includes('browsers'));
});

test('audit catalog maps a changed fixture to its declared CI jobs', () => {
  const decision = classifyPath('test/util/arrow-apache-arrow-runtime.test.mjs', catalog);
  assert.match(decision.reason, /arrow-conformance/);
  assert.deepEqual(decision.jobs, ['apache-arrow-runtime', 'pyarrow-runtime', 'node']);
});

test('unknown paths fail closed to the full CI matrix', () => {
  const plan = buildPlan(['mystery/new-runtime-adapter.js'], { catalog });
  assert.equal(plan.fallback, true);
  assert.deepEqual(plan.selectedJobs, JOBS);
  assert.deepEqual(plan.omittedJobs, []);
});

test('workflow, package and planner changes require full validation', () => {
  for (const file of ['.github/workflows/ci.yml', 'package.json', 'scripts/impact/plan-ci.cjs']) {
    assert.deepEqual(classifyPath(file, catalog).jobs, JOBS);
  }
});

test('unclassified script-test paths fail closed rather than being silently omitted', () => {
  const plan = buildPlan(['test/scripts/new-check.test.cjs'], { catalog });
  assert.equal(plan.fallback, true);
  assert.deepEqual(plan.selectedJobs, JOBS);
});

test('audit catalog entries are used for their exact script and test paths', () => {
  const decision = classifyPath('scripts/verify-arrow-fixtures.cjs', catalog);
  assert.deepEqual(decision.jobs, ['apache-arrow-runtime', 'pyarrow-runtime', 'node']);
});

test('plans are stable regardless of changed-path input order', () => {
  const a = buildPlan(['src/util/table.cjs', 'docs/README.md'], { catalog });
  const b = buildPlan(['docs/README.md', 'src/util/table.cjs'], { catalog });
  assert.deepEqual(a.selectedJobs, b.selectedJobs);
  assert.deepEqual(a.changedFiles, b.changedFiles);
});

test('package export targets are collected across conditional branches and wildcards', () => {
  const exportsMap = {
    '.': { types: './types/index.d.ts', import: './index.mjs', require: './index.cjs' },
    './util/*': { types: './types/util/*.d.ts', import: './src/util/*.mjs', require: './src/util/*.cjs' }
  };
  const targets = collectExportTargets(exportsMap);
  assert.ok(targets.some(item => item.exportKey === '.' && item.target === 'index.mjs'));
  assert.ok(matchExportTargets('src/util/table.cjs', exportsMap).some(item => item.exportKey === './util/*'));
  assert.ok(matchExportTargets('types/util/table.d.ts', exportsMap).some(item => item.condition === 'types'));
});

test('generated GLTF inputs and outputs resolve to the same impact relationship', () => {
  assert.deepEqual(generatedRelationsFor('src/util/io/gltf/upstream/index.js').map(item => item.id), ['gltf-generated-runtime-entries']);
  assert.deepEqual(generatedRelationsFor('src/util/io/gltf/index.mjs').map(item => item.id), ['gltf-generated-runtime-entries']);
});

const impactMetadata = {
  apiTestMap: {
    'util.storage': ['test/util/storage-column.test.mjs', 'test/util/foundation.test.mjs'],
    'util.nd-array': ['test/util/nd-array.test.mjs'],
    'util.column': ['test/util/storage-column.test.mjs'],
    'util.table': ['test/util/foundation.test.mjs', 'test/util/storage-column.test.mjs'],
    'util.tensor': ['test/util/tensor.test.mjs', 'test/util/ml-tensor.test.mjs'],
    'util.ml': ['test/util/ml.test.mjs', 'test/util/ml-compute.test.mjs', 'test/util/ml-tensor.test.mjs'],
    'util.series': ['test/util/series.test.mjs', 'conformance/typescript-contracts/util.mts'],
    'es.array.at': ['test/web/ecmascript-conformance.test.mjs'],
    'util.io.gltf': ['test/io/gltf-core.test.mjs', 'test/io/gltf-compat.test.mjs']
  },
  publicApiOverrides: {
    exportTestAreas: {
      './util/storage': ['util.storage'],
      './util/column': ['util.column']
    }
  },
  compatibility: {
    features: [{ id: 'es.array.at', module: 'src/es/array-at.cjs' }]
  },
  packageJson: {
    exports: {
      './util/storage': {
        types: './types/util.d.ts',
        require: './src/util/storage.cjs',
        import: './src/util/storage.mjs'
      }
    }
  }
};

test('source changes resolve focused tests and transitive foundation dependants', () => {
  const plan = buildPlan(['src/util/storage.cjs'], {
    catalog,
    ...impactMetadata
  });
  assert.ok(plan.affectedAreas.includes('util.storage'));
  assert.ok(plan.affectedAreas.includes('util.nd-array'));
  assert.ok(plan.affectedAreas.includes('util.table'));
  assert.ok(plan.affectedAreas.includes('util.tensor'));
  assert.ok(plan.focusedTests.includes('test/util/storage-column.test.mjs'));
  assert.ok(plan.focusedTests.includes('test/util/nd-array.test.mjs'));
  assert.ok(plan.focusedTests.includes('test/util/series.test.mjs'));
  assert.ok(plan.focusedTests.includes('test/util/ml-compute.test.mjs'));
  assert.ok(plan.contractFixtures.includes('conformance/typescript-contracts/util.mts'));
  assert.ok(plan.selectedJobs.includes('transformersjs-runtime'), 'storage reaches Tensor/ML through verified dependencies');
  assert.ok(plan.dependencyRules.includes('numeric-storage-dependants'));
});

test('compatibility feature modules resolve their API test-map associations across CJS and ESM', () => {
  const esm = resolveTestImpact('src/es/array-at.mjs', [], impactMetadata);
  assert.ok(esm.affectedAreas.includes('es.array.at'));
  assert.ok(esm.focusedTests.includes('test/web/ecmascript-conformance.test.mjs'));
});

test('generated artifact inputs resolve the generated public API area and focused tests', () => {
  const plan = buildPlan(['src/util/io/gltf/upstream/index.js'], {
    catalog,
    ...impactMetadata
  });
  assert.ok(plan.affectedAreas.includes('util.io.gltf'));
  assert.ok(plan.focusedTests.includes('test/io/gltf-core.test.mjs'));
  assert.ok(plan.focusedTests.includes('test/io/gltf-compat.test.mjs'));
});

test('a directly changed test file is included in the focused test list', () => {
  const impact = resolveTestImpact('test/util/series.test.mjs', [], impactMetadata);
  assert.deepEqual(impact.focusedTests, ['test/util/series.test.mjs']);
});

test('dtype and NDArray foundation changes select Tensor/ML interoperability through dependency areas', () => {
  for (const file of ['src/util/dtype.cjs', 'src/util/nd-array.cjs']) {
    const plan = buildPlan([file], { catalog, ...impactMetadata });
    assert.ok(plan.selectedJobs.includes('transformersjs-runtime'), file + ' must select Transformers.js through Tensor/ML dependants');
  }
});

test('unmapped utility source paths fail closed until dependency graph coverage exists', () => {
  const plan = buildPlan(['src/util/geodesy.cjs'], { catalog, ...impactMetadata });
  assert.equal(plan.fallback, true);
  assert.deepEqual(plan.selectedJobs, JOBS);
});

test('documentation-only changes execute only documentation and ledger jobs', () => {
  const plan = buildPlan(['docs/quality.md'], { catalog });
  assert.equal(plan.mode, 'selective-docs-types');
  assert.equal(plan.safeToNarrow, true);
  assert.deepEqual(plan.executionJobs, ['documentation', 'test-ledger']);
  const rootDocs = buildPlan(['README.md', 'CONTRIBUTING.md'], { catalog });
  assert.equal(rootDocs.mode, 'selective-docs-types');
  assert.deepEqual(rootDocs.executionJobs, ['documentation', 'test-ledger']);
});

test('declaration and TypeScript fixture changes execute the documentation type gate only', () => {
  const plan = buildPlan(['types/util.d.ts', 'conformance/typescript-contracts/util.mts'], { catalog });
  assert.equal(plan.mode, 'selective-docs-types');
  assert.deepEqual(plan.executionJobs, ['documentation', 'test-ledger']);
});

test('mixed or runtime source changes retain the full CI matrix', () => {
  const plan = buildPlan(['docs/quality.md', 'src/util/geodesy.cjs'], { catalog, ...impactMetadata });
  assert.equal(plan.mode, 'full-matrix');
  assert.equal(plan.safeToNarrow, false);
  assert.deepEqual(plan.executionJobs, JOBS);
});

test('isolated utility test changes replace the full Node suite with the focused Node matrix', () => {
  const plan = buildPlan(['test/util/series.test.mjs'], { catalog, ...impactMetadata });
  assert.equal(plan.mode, 'selective-focused-node-tests');
  assert.equal(plan.safeToNarrow, true);
  assert.equal(plan.safeToRunFocusedNodeTests, true);
  assert.deepEqual(plan.focusedNodeTests, ['test/util/series.test.mjs']);
  assert.ok(plan.selectedJobs.includes('node'), 'impact inventory still identifies the Node test domain');
  assert.ok(plan.executionJobs.includes('focused-node'));
  assert.ok(!plan.executionJobs.includes('node'), 'the full Node suite is replaced, not silently dropped');
  assert.ok(plan.executionJobs.includes('runtimes'), 'alternate runtime validation remains selected for utility tests');
  assert.deepEqual(plan.replacedJobs.map(item => [item.job, item.replacement]), [['node', 'focused-node']]);
});

test('nested utility test paths retain the full matrix because the utility runner accepts flat files only', () => {
  const plan = buildPlan(['test/util/nested/example.test.mjs'], { catalog, ...impactMetadata });
  assert.equal(plan.mode, 'full-matrix');
  assert.equal(plan.safeToRunFocusedNodeTests, false);
  assert.ok(plan.executionJobs.includes('node'));
  assert.ok(!plan.executionJobs.includes('focused-node'));
});

test('focused utility tests are additive for mixed changes and never narrow the full matrix', () => {
  const mixed = buildPlan(['test/util/series.test.mjs', 'src/util/series.cjs'], { catalog, ...impactMetadata });
  assert.equal(mixed.mode, 'full-matrix');
  assert.equal(mixed.safeToNarrow, false);
  assert.ok(mixed.executionJobs.includes('node'));
  assert.ok(mixed.executionJobs.includes('focused-node'));

  const unsupported = buildPlan(['test/web/dom.test.mjs'], { catalog, ...impactMetadata });
  assert.equal(unsupported.mode, 'full-matrix');
  assert.ok(unsupported.executionJobs.includes('node'));
  assert.ok(unsupported.executionJobs.includes('browsers'));
  assert.ok(!unsupported.executionJobs.includes('focused-node'));

  const mixedTests = buildPlan(['test/util/series.test.mjs', 'test/web/dom.test.mjs'], { catalog, ...impactMetadata });
  assert.equal(mixedTests.mode, 'full-matrix');
  assert.ok(mixedTests.executionJobs.includes('node'));
  assert.ok(mixedTests.executionJobs.includes('browsers'));
  assert.ok(mixedTests.executionJobs.includes('focused-node'));

  const unknown = buildPlan(['test/util/series.test.mjs', 'unknown/change.bin'], { catalog, ...impactMetadata });
  assert.equal(unknown.mode, 'full-matrix');
  assert.equal(unknown.fallback, true);
  assert.ok(unknown.executionJobs.includes('node'));
  assert.ok(unknown.executionJobs.includes('focused-node'));
});

test('source markdown files cannot enter documentation-only mode', () => {
  const plan = buildPlan(['src/util/README.md'], { catalog, ...impactMetadata });
  assert.equal(plan.mode, 'full-matrix');
  assert.equal(plan.safeToNarrow, false);
  assert.ok(plan.executionJobs.includes('node'));
  assert.ok(plan.fallback, 'unclassified source markdown must fail closed');
});

test('root files with non-Markdown extensions cannot enter docs-only mode', () => {
  const plan = buildPlan(['README.cjs'], { catalog, ...impactMetadata });
  assert.equal(plan.mode, 'full-matrix');
  assert.equal(plan.safeToNarrow, false);
  assert.ok(plan.fallback);
});

test('loadDependencyGraph returns null when artifact is absent', () => {
  const graph = loadDependencyGraph('/tmp/nonexistent-crossjs-root-' + Date.now());
  assert.equal(graph, null);
});

test('loadDependencyGraph ignores malformed JSON', () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-graph-'));
  fs.mkdirSync(path.join(dir, 'reports'));
  fs.writeFileSync(path.join(dir, 'reports', 'dependency-graph.json'), '{not-json');
  assert.equal(loadDependencyGraph(dir), null);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('loadDependencyGraph rejects incomplete or inconsistent snapshots', () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-graph-invalid-'));
  fs.mkdirSync(path.join(dir, 'reports'));
  const invalidArtifacts = [
    {
      schemaVersion: 1,
      files: [{ path: 'src/util/storage.cjs' }],
      edges: [{ from: 'src/util/column.cjs', to: 'src/util/storage.cjs' }],
      summary: { files: 1, edges: 1 }
    },
    {
      schemaVersion: 1,
      files: [{ path: 'src/util/storage.cjs' }],
      edges: [],
      summary: { files: 0, edges: 0 }
    }
  ];
  for (const artifact of invalidArtifacts) {
    fs.writeFileSync(path.join(dir, 'reports', 'dependency-graph.json'), JSON.stringify(artifact));
    assert.equal(loadDependencyGraph(dir), null);
  }
  fs.rmSync(dir, { recursive: true, force: true });
});

test('loadDependencyGraph builds reverse edges from a well-formed artifact', () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-graph-'));
  fs.mkdirSync(path.join(dir, 'reports'));
  const artifact = {
    schemaVersion: 1,
    files: [
      'src/util/column.cjs', 'src/util/table.cjs', 'src/util/storage.cjs',
      'src/util/dtype.cjs', 'scripts/build.cjs', 'src/util/nd-array.cjs'
    ].map(path => ({ path })),
    edges: [
      { from: 'src/util/column.cjs', to: 'src/util/storage.cjs' },
      { from: 'src/util/table.cjs', to: 'src/util/storage.cjs' },
      { from: 'src/util/column.cjs', to: 'src/util/dtype.cjs' },
      { from: 'scripts/build.cjs', to: 'src/util/storage.cjs' },
      { from: 'src/util/nd-array.cjs' }
    ],
    summary: { files: 6, edges: 5 }
  };
  fs.writeFileSync(path.join(dir, 'reports', 'dependency-graph.json'), JSON.stringify(artifact));
  const graph = loadDependencyGraph(dir);
  assert.ok(graph);
  assert.equal(graph.edgeCount, 5);
  assert.ok(graph.reverse.has('src/util/storage.cjs'));
  const deps = graph.reverse.get('src/util/storage.cjs');
  assert.ok(deps.has('src/util/column.cjs'));
  assert.ok(deps.has('src/util/table.cjs'));
  assert.equal(deps.has('scripts/build.cjs'), false);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('resolveTestImpact records graph-reverse-edges when a graph is supplied', () => {
  const graph = {
    reverse: new Map([
      ['src/util/storage.cjs', new Set(['src/util/column.cjs', 'src/util/table.cjs'])]
    ])
  };
  const metadata = {
    apiTestMap: {
      'util.column': ['test/util/column.test.mjs'],
      'util.table': ['test/util/table.test.mjs']
    },
    dependencyGraph: graph
  };
  const impact = resolveTestImpact('src/util/storage.cjs', [], metadata);
  assert.ok(impact.dependencyRules.includes('graph-reverse-edges'));
  assert.ok(impact.dependencyRules.includes('numeric-storage-dependants'));
});

test('graph reverse-edge expansion follows transitive dependants and terminates on cycles', () => {
  const graph = {
    reverse: new Map([
      ['src/util/storage.cjs', new Set(['src/util/column.cjs'])],
      ['src/util/column.cjs', new Set(['src/util/series.cjs'])],
      ['src/util/series.cjs', new Set(['src/util/ml/tensor.cjs'])],
      ['src/util/ml/tensor.cjs', new Set(['src/util/storage.cjs'])]
    ])
  };
  const metadata = {
    apiTestMap: {
      'util.column': ['test/util/column.test.mjs'],
      'util.series': ['test/util/series.test.mjs'],
      'util.ml.tensor': ['test/util/tensor.test.mjs']
    },
    dependencyGraph: graph
  };
  const impact = resolveTestImpact('src/util/storage.cjs', [], metadata);
  assert.deepEqual(impact.dependencyGraphDependants, [
    'src/util/column.cjs',
    'src/util/ml/tensor.cjs',
    'src/util/series.cjs'
  ]);
  assert.ok(impact.dependencyRules.includes('graph-reverse-edges'));
  assert.ok(impact.affectedAreas.includes('util.column'));
  assert.ok(impact.affectedAreas.includes('util.series'));
  assert.ok(impact.affectedAreas.includes('util.ml.tensor'));
  assert.ok(impact.focusedTests.includes('test/util/column.test.mjs'));
  assert.ok(impact.focusedTests.includes('test/util/series.test.mjs'));
  assert.ok(impact.focusedTests.includes('test/util/tensor.test.mjs'));
});

test('generated graph snapshot expands real transitive storage dependants when available', t => {
  const graph = loadDependencyGraph(process.cwd());
  if (!graph) {
    // CI must generate the dependency graph before this test. Only ad-hoc local
    // unit runs may omit the generated report; never let CI silently skip the
    // real graph-to-impact integration check.
    if (process.env.CROSSJS_REQUIRE_DEPENDENCY_GRAPH === '1') {
      assert.fail('The impact-plan preflight must generate reports/dependency-graph.json before planner tests.');
    }
    t.skip('The impact-plan preflight generates the graph; other test contexts may not have it.');
    return;
  }
  assert.ok(graph.edgeCount > 0);
  const impact = resolveTestImpact('src/util/storage.cjs', [], {
    apiTestMap: {
      'util.column': [],
      'util.series': [],
      'util.ml.tensor': []
    },
    dependencyGraph: graph
  });
  assert.ok(impact.dependencyGraphDependants.includes('src/util/column.cjs'));
  assert.ok(impact.dependencyGraphDependants.includes('src/util/series.cjs'));
  assert.ok(impact.dependencyGraphDependants.includes('src/util/ml/tensor.cjs'));
  assert.ok(impact.dependencyRules.includes('graph-reverse-edges'));
});

test('buildPlan remains conservative when graph is absent', () => {
  const plan = buildPlan(['src/util/storage.cjs'], { catalog });
  assert.equal(plan.fallback, false);
  assert.ok(plan.dependencyRules.includes('numeric-storage-dependants'));
  assert.ok(plan.selectedJobs.includes('node'));
});
