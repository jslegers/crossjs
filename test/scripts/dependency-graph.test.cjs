'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  trackedJavaScriptFiles, platformOf, isVendor, generatedMarker,
  resolveRelative, tokenizeForDynamicLoads, reExportSpecifiers, computedLoadSites,
  stronglyConnectedComponents, classifySpecifier, buildGraph, renderMarkdown
} = require('../../scripts/ci/generate-dependency-graph.cjs');

test('tracked JavaScript inventory is sorted and includes the graph tool', () => {
  const files = trackedJavaScriptFiles();
  assert.ok(files.length > 0);
  assert.deepEqual(files, [...files].sort());
  assert.ok(files.includes('scripts/ci/generate-dependency-graph.cjs'));
});

test('platform and vendor classification preserve repository boundaries', () => {
  assert.equal(platformOf('src/es/array-at.cjs'), 'ecmascript');
  assert.equal(platformOf('src/node/buffer.cjs'), 'node');
  assert.equal(platformOf('src/web/fetch.js'), 'web');
  assert.equal(platformOf('src/web/indexeddb/factory.js'), 'node');
  assert.equal(platformOf('src/web/platform.js'), 'platform-adapter');
  assert.equal(platformOf('src/util/destructible.mjs'), 'node');
  assert.equal(platformOf('src/util/random.mjs'), 'node');
  assert.equal(platformOf('src/util/random-browser.mjs'), 'web');
  assert.equal(platformOf('src/util/runtime/feature-loaders.mjs'), 'platform-adapter');
  assert.equal(platformOf('src/util/gpu.mjs'), 'platform-adapter');
  assert.equal(platformOf('src/web/cjs/worker-node.cjs'), 'node');
  assert.equal(platformOf('src/web/node-adapters.js'), 'platform-adapter');
  assert.equal(platformOf('src/util/storage.cjs'), 'shared');
  assert.equal(platformOf('scripts/ci/check.cjs'), 'tooling');
  assert.equal(isVendor('src/util/vendor/library/index.js'), true);
  assert.equal(isVendor('src/util/bigeasy/packages/errno/errno.js'), true);
  assert.equal(isVendor('src/util/protobufjs/upstream/src/type.js'), true);
  assert.equal(isVendor('src/web/canvas/node/index.js'), true);
  assert.equal(isVendor('src/util/library/index.js'), false);
  assert.equal(generatedMarker('// GENERATED from source. Do not edit.\nconst x = 1;'), true);
  assert.equal(generatedMarker("'use strict';\nconst x = 1;"), false);
});

test('relative resolver handles extensionless indexes and known generated outputs', () => {
  const files = new Set(['src/a.cjs', 'src/dep/index.mjs']);
  assert.deepEqual(resolveRelative('src/a.cjs', './dep', files),
    { target: 'src/dep/index.mjs', status: 'resolved' });
  assert.equal(resolveRelative('src/util/io/bridge.cjs', './gltf/index.cjs', files).status, 'generated-target');
  assert.equal(resolveRelative('src/a.cjs', './missing', files).status, 'unresolved-relative');
  const packageFiles = new Set(['src/pkg/consumer.cjs', 'src/pkg/dep/package.json', 'src/pkg/dep/main.js']);
  const packageMetadata = new Map([['src/pkg/dep/package.json', { main: 'main' }]]);
  assert.equal(resolveRelative('src/pkg/consumer.cjs', './dep', packageFiles, packageMetadata).target, 'src/pkg/dep/main.js');
  assert.equal(resolveRelative('src/a.cjs', './**/*.cjs', files).status, 'glob-pattern');
});

test('ESM re-export scanner distinguishes re-exports from ordinary imports', () => {
  const specifiers = reExportSpecifiers("export { value } from './value.mjs';\nexport * from './all.mjs';\nimport item from './ordinary.mjs';");
  assert.deepEqual([...specifiers].sort(), ['./all.mjs', './value.mjs']);
});

test('computed loader scan ignores comments, strings and regular expressions', () => {
  const source = [
    "const text = 'require(fake)';",
    '// require(commented)',
    '/* import(commented) */',
    'const pattern = /require(fake)/;',
    'const a = require(moduleName);',
    'const b = import(modulePath);',
    'const c = module.require(loaderName);',
    'const d = require.resolve(targetName);'
  ].join('\n');
  const sites = computedLoadSites(source, 'src/example.cjs');
  assert.deepEqual(sites.map(site => site.kind).sort(),
    ['computed-dynamic-import', 'computed-module-require', 'computed-require', 'computed-require-resolve'].sort());
  assert.ok(sites.every(site => site.from === 'src/example.cjs' && site.line >= 1));
  assert.equal(tokenizeForDynamicLoads(source).filter(token => token.type === 'string').length, 1);
  assert.deepEqual(computedLoadSites('const raw = `require(fake) ${value}`;', 'src/raw.cjs'), []);
  assert.equal(computedLoadSites('const value = `${require(name)}`;', 'src/template.cjs')[0].kind, 'template-expression-review');
});

test('SCC detection reports cycles and omits acyclic nodes', () => {
  const cycles = stronglyConnectedComponents(['a', 'b', 'c', 'd'], [
    { from: 'a', to: 'b' }, { from: 'b', to: 'a' }, { from: 'b', to: 'c' }, { from: 'c', to: 'c' }
  ]);
  assert.deepEqual(cycles, [['a', 'b'], ['c']]);
});

test('specifier classification distinguishes optional packages, builtins and package imports', () => {
  const pkg = { dependencies: { required: '1' }, optionalDependencies: { optional: '1' } };
  const files = new Set();
  assert.equal(classifySpecifier('src/a.cjs', 'node:fs', files, pkg).status, 'builtin');
  assert.equal(classifySpecifier('src/a.cjs', 'optional/subpath', files, pkg).status, 'optional-package');
  assert.equal(classifySpecifier('src/a.cjs', 'required', files, pkg).status, 'dependency');
  assert.equal(classifySpecifier('src/a.cjs', '#internal', files, pkg).status, 'package-import-map');
  assert.equal(classifySpecifier('src/a.cjs', 'unknown-package', files, pkg).status, 'undeclared-or-unclassified-package');
  assert.equal(classifySpecifier('src/a.cjs', '/browser.mjs', files, pkg).status, 'root-relative-url');
  assert.equal(classifySpecifier('src/a.cjs', './**/*.mjs', files, pkg).status, 'glob-pattern');
});

test('graph records generated, vendor, platform and computed boundaries', () => {
  const files = [
    'src/web/a.js', 'src/node/b.cjs', 'src/util/bridge.cjs',
    'src/util/vendor/v.cjs', 'src/util/io/bridge.cjs', 'src/web/adapter.js', 'src/util/gpu.mjs'
  ];
  const sources = new Map([
    ['src/web/a.js', "require('../node/b.cjs'); export { adapter } from './adapter.js';"],
    ['src/node/b.cjs', "require('../web/a.js');"],
    ['src/util/bridge.cjs', "require('./vendor/v.cjs'); require('../web/a.js');"],
    ['src/util/vendor/v.cjs', '// GENERATED from vendor source\nmodule.exports = {};'],
    ['src/util/io/bridge.cjs', "require('./gltf/index.cjs'); require(loaderName);"],
    ['src/web/adapter.js', 'export const adapter = true;'],
    ['src/util/gpu.mjs', "import('../web/adapter.js');"]
  ]);
  const metafile = { inputs: {
    'src/web/a.js': { imports: [{ path: '../node/b.cjs', kind: 'require-call' }, { path: './adapter.js', kind: 'import-statement' }, { path: '/browser.mjs', kind: 'dynamic-import' }, { path: './**/*.cjs', kind: 'require-call' }] },
    'src/node/b.cjs': { imports: [{ path: '../web/a.js', kind: 'require-call' }] },
    'src/util/bridge.cjs': { imports: [{ path: './vendor/v.cjs', kind: 'require-call' }, { path: '../web/a.js', kind: 'require-call' }] },
    'src/util/io/bridge.cjs': { imports: [{ path: './gltf/index.cjs', kind: 'require-call' }] },
    'src/util/gpu.mjs': { imports: [{ path: '../web/adapter.js', kind: 'dynamic-import' }] }
  } };
  const graph = buildGraph({ files, metafile, sources,
    packageJson: { dependencies: {}, devDependencies: {}, optionalDependencies: {}, peerDependencies: {} } });
  assert.equal(graph.summary.files, 8);
  assert.equal(graph.cycles.length, 1);
  assert.equal(graph.platformBoundaryCandidates.length, 2);
  assert.equal(graph.summary.reExports, 1);
  assert.ok(graph.edges.some(edge => edge.from === 'src/web/a.js' && edge.kind === 're-export'));
  assert.equal(graph.platformAdapterEdges.length, 1);
  assert.equal(graph.platformBoundaryCandidates.some(edge => edge.from === 'src/web/a.js' && edge.to === 'src/web/adapter.js'), false);
  assert.equal(graph.summary.globPatterns, 1);
  assert.equal(graph.summary.rootRelativeUrls, 1);
  assert.equal(graph.unresolved.some(site => site.specifier === '/browser.mjs' || site.specifier === './**/*.cjs'), false);
  assert.ok(graph.edges.some(edge => edge.status === 'generated-target' && edge.generatedBoundary));
  assert.ok(graph.edges.some(edge => edge.vendorBoundary));
  assert.ok(graph.unresolved.some(site => site.kind === 'computed-require'));
  assert.equal(graph.files.find(file => file.path === 'src/util/vendor/v.cjs').generated, true);
  assert.match(renderMarkdown(graph), /Interpretation limits/);
});
