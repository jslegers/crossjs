'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');
const { buildReport, checkReport, findVendorRuntimeReferences } = require('../../scripts/dependencies/audit-provenance.cjs');
const { verifyPackageBoundary } = require('../../scripts/dependencies/verify-package-boundary.cjs');

const root = path.resolve(__dirname, '../..');

test('npm pack excludes top-level vendor staging and installs as a CommonJS/ESM consumer', {
  skip: process.env.GITHUB_JOB !== 'vendor-provenance',
  timeout: 600000
}, () => {
  const evidence = verifyPackageBoundary(root);
  const recordedEvidence = require('../../conformance/package-boundary-evidence.json');
  process.stdout.write('Fresh npm package boundary evidence before comparison:\\n' +
    JSON.stringify(evidence, null, 2) + '\\n');
  assert.equal(evidence.verified, true);
  assert.equal(evidence.packageVersion, recordedEvidence.packageVersion);
  assert.equal(evidence.tarball, recordedEvidence.tarball);
  assert.equal(evidence.tarballSize, recordedEvidence.tarballSize);
  assert.equal(evidence.tarballSha256, recordedEvidence.tarballSha256);
  assert.equal(evidence.fileCount, recordedEvidence.fileCount);
  assert.equal(evidence.packageName, 'crossjs');
  assert.equal(evidence.topLevelVendorIncluded, false);
  assert.equal(evidence.topLevelVendorFileCount, 0);
  assert.equal(evidence.internalizedRealDomIncluded, true);
  assert.equal(evidence.consumerInstall.succeeded, true);
  assert.equal(evidence.consumerInstall.cjsRoot, true);
  assert.equal(evidence.consumerInstall.cjsUtilSubpath, true);
  assert.equal(evidence.consumerInstall.esmRoot, true);
  assert.equal(evidence.consumerInstall.esmUtilSubpath, true);
});

test('dependency provenance audit confirms top-level vendor staging is excluded from publication', () => {
  const report = buildReport(root);
  assert.equal(report.schemaVersion, 1);
  assert.equal(report.generatedBy, 'scripts/dependencies/audit-provenance.cjs');
  assert.ok(report.summary.vendorManifestRecords > 0);
  assert.equal(report.publication.vendorIncludedByPackageAllowlist, false);
  assert.equal(report.publication.tarballInclusionVerified, true);
  assert.equal(report.publication.policyCompliant, true);
  assert.equal(report.evidence.tarballEvidence.verified, true);
  assert.equal(report.evidence.tarballEvidence.packageVersion, require('../../package.json').version);
  assert.equal(report.evidence.tarballEvidence.topLevelVendorIncluded, false);
  assert.equal(report.evidence.tarballEvidence.internalizedRealDomIncluded, true);
  assert.equal(report.evidence.tarballEvidence.consumerInstall.succeeded, true);
  assert.equal(report.publication.policyStatus, 'vendor-staging-excluded-by-package-allowlist');
  assert.match(report.evidence.tarballEvidenceRequired, /npm pack/);
  assert.ok(report.runtime.limitations.length >= 3);
});

test('Undici has no production runtime loader or external peer dependency', () => {
  const report = buildReport(root);
  assert.equal(report.undici.manifestStatus, 'not-used; external-runtime-fallback-removed');
  assert.equal(report.undici.declaredInVendorPackage, false);
  assert.equal(report.undici.presentInVendorLock, false);
  assert.equal(report.undici.trackedEntryExists, false);
  assert.equal(report.undici.optionalPeerDeclared, false);
  assert.deepEqual(report.undici.fallbackCallSites, []);
  assert.equal(report.summary.undiciManifestMismatch, false);
  assert.equal(report.summary.undiciLoaderTargetMissing, false);
  assert.equal(report.summary.undiciOptionalPeerUndeclared, false);
  assert.equal(report.summary.undiciFallbackRemoved, true);
});

test('RealDOM runtime closure is source-internalized with upstream licenses and integrity records', () => {
  const report = buildReport(root);
  const loader = fs.readFileSync(path.join(root, 'src/web/dom-realtime.js'), 'utf8');
  assert.match(loader, /\.\/vendor\/@webqit\/realdom\/src\/index\.js/);
  assert.doesNotMatch(loader, /vendor\/node_modules/);
  assert.equal(report.runtime.vendorNodeModulesReferences.length, 0);
  assert.equal(report.summary.vendorRuntimePolicyFindings, 0);
  for (const name of ['realdom', 'observer', 'util']) {
    const base = path.join(root, 'src/web/vendor/@webqit', name);
    const metadata = JSON.parse(fs.readFileSync(path.join(base, 'UPSTREAM.json'), 'utf8'));
    assert.equal(metadata.license, 'MIT');
    assert.ok(metadata.version);
    assert.ok(metadata.integrity.startsWith('sha512-'));
    assert.ok(fs.existsSync(path.join(base, 'LICENSE')));
  }
  assert.ok(fs.existsSync(path.join(root, 'src/web/vendor/@webqit/realdom/CROSSJS-PATCHES.md')));
  assert.equal(report.vendorPackages.find(record => record.name === 'realdom').status,
    'source-internalized; dev-staging-copy-excluded-from-package');
  assert.equal(report.vendorPackages.find(record => record.name === 'delta-api').status,
    'source-internalized-runtime-closure; dev-staging-copy-excluded-from-package');
  assert.equal(report.vendorPackages.find(record => record.name === 'util').status,
    'source-internalized-runtime-closure; dev-staging-copy-excluded-from-package');
});

test('internalized RealDOM dependency closure is retained as source, not a production vendor loader', () => {
  const report = buildReport(root);
  assert.deepEqual(report.runtime.vendorNodeModulesReferences, []);
  const sourceFiles = [
    'src/web/vendor/@webqit/realdom/src/index.js',
    'src/web/vendor/@webqit/realdom/src/realtime/DOMLiveResult.js',
    'src/web/vendor/@webqit/observer/src/index.js',
    'src/web/vendor/@webqit/util/js/index.js',
    'src/web/vendor/@webqit/util/obj/index.js',
    'src/web/vendor/@webqit/util/arr/index.js'
  ];
  assert.ok(sourceFiles.every(file => fs.existsSync(path.join(root, file))));
  assert.equal(report.summary.unregisteredVendorRuntimeReferences, 0);
  assert.equal(report.summary.unregisteredVendorDependencyClosurePackages, 0);
});

test('internalized GPU.js and IndexedDB implementations do not remain external peer dependencies', () => {
  const report = buildReport(root);
  const packageJSON = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const gpu = fs.readFileSync(path.join(root, 'src/util/gpu.cjs'), 'utf8');
  const indexeddb = fs.readFileSync(path.join(root, 'src/web/indexeddb.js'), 'utf8');
  assert.deepEqual(packageJSON.peerDependencies || {}, {});
  assert.deepEqual(packageJSON.peerDependenciesMeta || {}, {});
  assert.deepEqual(report.peerDependencies, []);
  assert.equal(report.summary.externalPeerDependencies, 0);
  assert.equal(report.summary.internalizedPeerCandidates, 0);
  assert.match(gpu, /import\(['"]\.\/gpu\/vendor\.js['"]\)/);
  assert.doesNotMatch(gpu, /(?:import|require)\s*\(\s*['"]gpu\.js['"]\s*\)/);
  assert.match(indexeddb, /const indexedDBPackage = ['"]\.\/indexeddb\/indexeddb\.js['"]/);
  assert.doesNotMatch(indexeddb, /(?:importer|import|require)\s*\(\s*['"]indexeddb['"]\s*\)/);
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
  const gpu = report.vendorPackages.find(record => record.name === 'gpu.js');
  assert.equal(gpu.upstreamCommit, 'f432419abe138b0900aad3631e1a59a89092adce');
  assert.match(gpu.notes, /gpujs-MIT\.txt/);
  assert.ok(fs.existsSync(path.join(root, 'src/util/licenses/gpujs-MIT.txt')));
  assert.ok(fs.existsSync(path.join(root, 'src/util/gpu/UPSTREAM.json')));
});


test('native providers have explicit optionality, capability selection, fallback and provenance evidence', () => {
  const report = buildReport(root);
  assert.equal(report.summary.nativeProviderCount, 3);
  assert.equal(report.summary.nativeProvidersWithStructuredBinaryIntegrity, 2);
  const webrtc = report.nativeProviders.find(provider => provider.id === 'webrtc-node');
  const dawn = report.nativeProviders.find(provider => provider.id === 'webgpu-dawn');
  const canvas = report.nativeProviders.find(provider => provider.id === 'node-canvas');
  assert.ok(webrtc && dawn && canvas);
  assert.equal(webrtc.optional, true);
  assert.equal(webrtc.category, 'impossible-in-js-host-capability');
  assert.equal(webrtc.version, '1.1.0');
  assert.equal(webrtc.upstreamCommit, 'ddb7a263b5e480dcc7f86f2aacb2689f0c37c535');
  assert.equal(webrtc.license, 'MPL-2.0');
  assert.equal(webrtc.abi, 'Node-API v8');
  assert.ok(webrtc.metadataGaps.includes('platform minimum OS versions and transitive shared-library closure remain unqualified or unaudited'));
  assert.equal(webrtc.runtimeRequirements.node.minimumVersion, '20.0.0');
  assert.deepEqual(webrtc.runtimeRequirements.nativeAbi, {
    kind: 'Node-API', version: 8,
    evidence: 'upstream CMakeLists.txt sets WEBRTC_NODE_NAPI_VERSION to 8 unless explicitly overridden; release asset names also encode napi-v8.'
  });
  assert.equal(webrtc.runtimeRequirements.platforms.length, 8);
  assert.equal(webrtc.runtimeRequirements.sharedLibraryClosure.status, 'not-audited');
  assert.equal(webrtc.runtimeRequirements.nativeBuildDependencies.find(item => item.name === 'libdatachannel').commit,
    '724d78c5a4675294880025a10e18363c0fb23957');
  assert.equal(webrtc.assets.length, 8);
  assert.ok(webrtc.assets.every(asset => asset.size > 0 && /^[0-9a-f]{64}$/.test(asset.sha256)));
  assert.match(webrtc.unavailableBehavior, /returns null/);
  assert.equal(dawn.optional, true);
  assert.equal(dawn.category, 'impossible-in-js-host-capability');
  assert.equal(dawn.version, '0.6.2');
  assert.equal(dawn.license, 'MIT (node-webgpu package metadata); BSD-3-Clause (Dawn native component)');
  assert.equal(dawn.packageLicense, 'MIT');
  assert.equal(dawn.binaryLicense, 'BSD-3-Clause');
  assert.match(dawn.licenseNote, /no standalone (?:MIT )?LICENSE file/);
  assert.equal(dawn.upstreamCommit, '9e52a4b5eefbc08188fe4b7f9d96d2dd7040e513');
  assert.equal(dawn.assets.length, 5);
  assert.ok(!dawn.metadataGaps.includes('upstreamCommit'));
  assert.ok(!dawn.metadataGaps.includes('license'));
  assert.ok(dawn.metadataGaps.includes('abi'));
  assert.equal(dawn.runtimeRequirements.gpuDriver.required, true);
  assert.equal(dawn.runtimeRequirements.gpuDriver.bundled, false);
  assert.equal(dawn.runtimeRequirements.nativeAbi.status, 'not-declared-by-upstream-release-manifest');
  assert.equal(dawn.runtimeRequirements.platforms.length, 5);
  assert.equal(dawn.runtimeRequirements.sharedLibraryClosure.status, 'not-audited');
  assert.ok(dawn.metadataGaps.includes('platform minimum OS/driver versions and shared-library closure remain unqualified or unaudited'));
  assert.equal(canvas.optional, true);
  assert.equal(canvas.category, 'performance-accelerator');
  assert.equal(canvas.version, '3.2.5');
  assert.equal(canvas.upstreamCommit, '6a78c3b3b21393cb3c03e9e2350138908a12424b');
  assert.equal(canvas.license, 'MIT');
  assert.match(canvas.fallback, /SoftwareCanvas/);
  assert.ok(canvas.systemLibraries.includes('cairo'));
  assert.ok(canvas.metadataGaps.length > 0);
  assert.equal(canvas.manifest, 'vendor/manifest.json#node-canvas.nativeProvider');
  assert.equal(canvas.upstreamCommit, '6a78c3b3b21393cb3c03e9e2350138908a12424b');
  assert.equal(canvas.buildCommand, 'npm run build:canvas');
  assert.equal(canvas.runtimeAdapter, 'src/web/canvas.js');
  assert.equal(canvas.qualificationStatus, 'qualified-linux-x64-glibc-ubuntu-24.04-node-22.23.5');
  assert.deepEqual(canvas.targets, ['linux-x64-glibc']);
  assert.deepEqual(canvas.assets, []);
  assert.equal(canvas.qualificationEvidence.workflowRun, 53233713380);
  assert.equal(canvas.qualificationEvidence.jobId, 164852678585);
  assert.equal(canvas.qualificationEvidence.head, '052063fe17ba70b19a975e1c279ee8a8b785278a');
  assert.equal(canvas.qualificationEvidence.conformancePassed, 12);
  assert.equal(canvas.qualificationEvidence.conformanceFailed, 0);
  assert.equal(canvas.observedSystemLibraryVersions.cairo, '1.18.0-3build1');
  assert.ok(canvas.metadataGaps.some(gap => gap.includes('other platforms remain unqualified')));
  assert.ok(canvas.metadataGaps.some(gap => gap.includes('system-library minimum versions')));
  assert.ok(canvas.metadataGaps.some(gap => gap.includes('exact Node-API/N-API target')));
  assert.ok(!canvas.metadataGaps.some(gap => gap.includes('no prebuilt binary assets')));
  const canvasRecord = JSON.parse(fs.readFileSync(path.join(root, 'vendor/manifest.json'), 'utf8'))
    .packages.find(record => record.name === 'node-canvas');
  assert.equal(canvasRecord.nativeProvider.optional, true);
  assert.deepEqual(canvasRecord.nativeProvider.qualifiedPlatforms, ['linux-x64-glibc']);
  assert.equal(canvasRecord.nativeProvider.qualificationEvidence.workflowRun, 53233713380);
  assert.deepEqual(canvasRecord.nativeProvider.declaredBuildConditions.nonWindowsRequiredLibraries,
    ['pixman-1', 'cairo', 'libpng', 'pangocairo', 'freetype2']);
});

test('optional WebGL and Wasmtime loaders are classified as consumer-provided providers', () => {
  const report = buildReport(root);
  assert.equal(report.summary.optionalExternalProviderCandidateCount, 2);
  const gl = report.optionalExternalProviderCandidates.find(provider => provider.id === 'headless-gl');
  const wasmtime = report.optionalExternalProviderCandidates.find(provider => provider.id === 'wasmtime-node-bindings');
  assert.ok(gl && wasmtime);
  assert.deepEqual(gl.packageNames, ['gl']);
  assert.equal(gl.source, 'src/web/webgl.js');
  assert.equal(gl.requiredByDefault, false);
  assert.equal(gl.bundled, false);
  assert.equal(gl.rootDependencyDeclared, false);
  assert.match(gl.absenceBehavior, /returns null/);
  assert.match(gl.loadFailureBehavior, /other import or native ABI\/load errors are rethrown/);
  assert.equal(gl.licenseClaim, 'BSD-2-Clause');
  assert.equal(gl.version, '8.1.6');
  assert.equal(gl.licenseEvidenceStatus, 'version and license are recorded in the dependency-internalization plan; upstream immutable source revision and full license text are not recorded');
  assert.equal(gl.platformQualification, 'not-established');
  assert.deepEqual(wasmtime.packageNames, ['wasmtime', '@bytecodealliance/wasmtime']);
  assert.equal(wasmtime.source, 'src/web/wasmtime-bridge.js');
  assert.equal(wasmtime.requiredByDefault, false);
  assert.equal(wasmtime.bundled, false);
  assert.equal(wasmtime.rootDependencyDeclared, false);
  assert.match(wasmtime.activation, /explicit call to tryLoadWasmtime/);
  assert.match(wasmtime.absenceBehavior, /returns module=null/);
  assert.match(wasmtime.loadFailureBehavior, /ABI\/load failures are not distinguished/);
  assert.equal(wasmtime.licenseEvidenceStatus, 'not-established');
  assert.equal(wasmtime.platformQualification, 'not-established');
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


test('a clean disposable vendor install materializes all 47 locked direct dependencies', { timeout: 180000 }, () => {
  const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-vendor-install-'));
  const vendorDir = path.join(temporaryRoot, 'vendor');
  try {
    fs.mkdirSync(vendorDir, { recursive: true });
    const rootPackage = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    fs.writeFileSync(path.join(temporaryRoot, 'package.json'), JSON.stringify({
      name: rootPackage.name, version: rootPackage.version, private: true
    }));
    fs.copyFileSync(path.join(root, 'vendor/package.json'), path.join(vendorDir, 'package.json'));
    fs.copyFileSync(path.join(root, 'vendor/package-lock.json'), path.join(vendorDir, 'package-lock.json'));
    const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const install = spawnSync(npm, ['ci', '--prefix', vendorDir, '--ignore-scripts', '--no-audit', '--no-fund'],
      { cwd: temporaryRoot, encoding: 'utf8', timeout: 150000 });
    assert.equal(install.status, 0, install.stderr || install.stdout || 'npm ci failed');
    const staging = JSON.parse(fs.readFileSync(path.join(root, 'vendor/package.json'), 'utf8'));
    const lock = JSON.parse(fs.readFileSync(path.join(root, 'vendor/package-lock.json'), 'utf8'));
    const direct = Object.keys(staging.dependencies).filter(name => name !== 'crossjs');
    assert.equal(direct.length, 47);
    for (const name of direct) {
      const installedPath = path.join(vendorDir, 'node_modules', name, 'package.json');
      assert.ok(fs.existsSync(installedPath), name + ' was not installed');
      const installed = JSON.parse(fs.readFileSync(installedPath, 'utf8'));
      assert.equal(installed.version, lock.packages[`node_modules/${name}`].version, name);
    }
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
