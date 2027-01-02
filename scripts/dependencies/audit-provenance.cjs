'use strict';

const fs = require('node:fs');
const path = require('node:path');

const SOURCE_EXTENSIONS = new Set(['.cjs', '.cts', '.js', '.mjs', '.mts', '.ts']);
const REPORT_PATH = 'conformance/dependency-provenance.json';

function walk(directory, root, output = []) {
  if (!fs.existsSync(directory)) return output;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(absolute, root, output);
    else if (entry.isFile() && SOURCE_EXTENSIONS.has(path.extname(entry.name))) {
      output.push({ absolute, relative: path.relative(root, absolute).split(path.sep).join('/') });
    }
  }
  return output;
}

function findVendorRuntimeReferences(root) {
  const references = [];
  for (const file of walk(path.join(root, 'src'), root)) {
    const lines = fs.readFileSync(file.absolute, 'utf8').split(/\r?\n/);
    lines.forEach((line, index) => {
      if (!line.includes('vendor/node_modules')) return;
      const quoted = line.match(/["'][^"']*["']/g) || [];
      const specifier = quoted.map(value => value.slice(1, -1))
        .find(value => value.includes('vendor/node_modules')) || null;
      const absoluteTarget = specifier ? path.resolve(path.dirname(file.absolute), specifier) : null;
      references.push({
        path: file.relative,
        line: index + 1,
        specifier,
        targetPath: absoluteTarget ? path.relative(root, absoluteTarget).split(path.sep).join('/') : null,
        targetExists: absoluteTarget ? fs.existsSync(absoluteTarget) : null,
        excerpt: line.trim().slice(0, 240)
      });
    });
  }
  return references;
}


function readVendorPackage(root, packageName) {
  const packagePath = path.join(root, 'vendor/node_modules', packageName, 'package.json');
  if (!fs.existsSync(packagePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  } catch {
    return null;
  }
}

function dependencyClosureFor(root, packageName, manifestPackages, vendorLock) {
  const closure = [];
  const visited = new Set();
  const visit = name => {
    if (visited.has(name)) return;
    visited.add(name);
    const lockRecord = vendorLock.packages?.['node_modules/' + name] || null;
    const packageManifest = readVendorPackage(root, name);
    const manifestRecord = manifestPackages.find(item =>
      item.name === name || item.packageName === name
    );
    closure.push({
      name,
      version: lockRecord?.version || packageManifest?.version || null,
      license: packageManifest?.license || lockRecord?.license || null,
      repository: packageManifest?.repository?.url || null,
      lockIntegrity: lockRecord?.integrity || null,
      manifestRecordPresent: Boolean(manifestRecord),
      manifestStatus: manifestRecord?.status || null
    });
    const dependencies = Object.keys(lockRecord?.dependencies || packageManifest?.dependencies || {}).sort();
    for (const dependency of dependencies) visit(dependency);
  };
  if (packageName) visit(packageName);
  return closure;
}


function findUndiciFallbackCallSites(root) {
  const paths = new Set();
  for (const file of walk(path.join(root, 'src'), root)) {
    if (file.relative === 'src/web/http-adapters.js' || file.relative === 'src/web/undici-vendor.js') continue;
    const source = fs.readFileSync(file.absolute, 'utf8');
    if (source.includes('getExternalUndiciFetch') || source.includes('getExternalUndiciWebSocket')) {
      paths.add(file.relative);
    }
  }
  return [...paths].sort();
}


function readJson(root, relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
}

function buildNativeProviderInventory(root, vendorPackages) {
  const webrtc = readJson(root, 'binaries/webrtc/manifest.json');
  const dawn = readJson(root, 'binaries/webgpu/manifest.json');
  const canvasReadme = fs.readFileSync(path.join(root, 'src/node/canvas/README.md'), 'utf8');
  const canvasLicense = fs.readFileSync(path.join(root, 'src/node/canvas/LICENSE'), 'utf8');
  const canvasBinding = fs.readFileSync(path.join(root, 'src/node/canvas/binding.gyp'), 'utf8');
  const webrtcRecord = vendorPackages.find(item => item.name === '@webrtc-node/webrtc');
  const dawnRecord = vendorPackages.find(item => item.name === 'webgpu');
  const canvasRecord = vendorPackages.find(item => item.name === 'node-canvas');
  const canvasProvider = canvasRecord?.nativeProvider || {};
  const canvasVersion = canvasReadme.match(/node-canvas\][^\n]*\n([0-9]+\.[0-9]+\.[0-9]+)/)?.[1] || null;
  const canvasCommit = canvasLicense.match(/commit ([0-9a-f]{40})/i)?.[1] || null;
  const declaredBuild = canvasProvider.declaredBuildConditions || {};
  const canvasSystemLibraries = [...new Set([
    ...(declaredBuild.nonWindowsRequiredLibraries || []),
    ...(declaredBuild.optionalLibraries || [])
  ])];
  return [
    {
      id: 'webrtc-node',
      category: 'impossible-in-js-host-capability',
      optional: true,
      selection: 'Browser-native WebRTC first; bundled Node provider only on Node.js 20+.',
      unavailableBehavior: 'resolveWebRTC returns null when no provider is available; createPeerConnection throws an explicit unavailable error.',
      fallback: 'Browser-native WebRTC where present; otherwise explicit unavailability. No pure-JavaScript Node WebRTC backend is claimed.',
      source: ['src/web/webrtc.js', 'src/web/webrtc/upstream/', 'src/web/webrtc/upstream/LICENSE'],
      manifest: 'binaries/webrtc/manifest.json',
      upstream: webrtc.upstream || 'https://github.com/webrtc-node/webrtc',
      version: webrtc.version,
      upstreamCommit: webrtc.upstreamCommit || null,
      license: webrtc.license || webrtcRecord?.license || null,
      abi: webrtc.abi || 'Node-API v8 (encoded in each asset filename)',
      targets: webrtc.assets.map(asset => asset.target),
      assets: webrtc.assets.map(asset => ({ target: asset.target, filename: asset.filename, size: asset.size, sha256: asset.sha256 })),
      runtimeRequirements: webrtc.runtimeRequirements || null,
      metadataGaps: [
        ...(!webrtc.upstreamCommit ? ['upstreamCommit'] : []),
        ...(!webrtcRecord?.license ? ['license'] : []),
        'platform minimum OS versions and transitive shared-library closure remain unqualified or unaudited'
      ],
      integrity: 'Compressed release archive size/SHA-256 verified before extracting the native addon.'
    },
    {
      id: 'webgpu-dawn',
      category: 'impossible-in-js-host-capability',
      optional: true,
      selection: 'Browser navigator.gpu first; local Dawn addon is an optional Node provider.',
      unavailableBehavior: 'tryLoadDawn returns an unavailable result; installDawnGpu returns installed=false; resolveWebGpu reports WebGPU unavailable.',
      fallback: 'Browser-native WebGPU where present; no pure-JavaScript WebGPU polyfill is claimed.',
      source: ['src/web/webgpu.js', 'src/web/webgpu/node.mjs', 'src/util/webgpu.mjs'],
      manifest: 'binaries/webgpu/manifest.json',
      upstream: dawn.upstream || dawnRecord?.upstream || null,
      version: dawn.version,
      upstreamCommit: dawn.upstreamCommit || dawnRecord?.upstreamCommit || null,
      license: dawnRecord?.license || null,
      packageLicense: dawnRecord?.packageLicense || null,
      binaryLicense: dawnRecord?.binaryLicense || null,
      licenseNote: dawnRecord?.licenseNote || null,
      abi: dawn.abi || null,
      targets: dawn.assets.map(asset => asset.target),
      assets: dawn.assets.map(asset => ({ target: asset.target, filename: asset.filename, size: asset.size, sha256: asset.sha256 })),
      runtimeRequirements: dawn.runtimeRequirements || null,
      metadataGaps: [
        ...(!dawn.upstreamCommit && !dawnRecord?.upstreamCommit ? ['upstreamCommit'] : []),
        ...(!dawnRecord?.license ? ['license'] : []),
        ...(!dawn.abi ? ['abi'] : []),
        ...(dawnRecord?.licenseNote ? ['node-webgpu MIT package metadata has no standalone upstream LICENSE file; Dawn BSD notice is retained separately'] : []),
        'platform minimum OS/driver versions and shared-library closure remain unqualified or unaudited'
      ],
      integrity: 'Native binary size/SHA-256 verified before atomic placement.'
    },
    {
      id: 'node-canvas',
      category: 'performance-accelerator',
      optional: true,
      selection: 'Explicit native build; JavaScript adapter loads addon when present.',
      unavailableBehavior: 'Native addon absence leaves the software Canvas fallback available.',
      fallback: 'Software Canvas implementation under src/web/canvas.',
      source: ['src/node/canvas/src/', 'src/node/canvas/binding.gyp', 'src/node/canvas/README.md'],
      manifest: 'vendor/manifest.json#node-canvas.nativeProvider',
      upstream: canvasRecord?.upstream || 'https://github.com/Automattic/node-canvas',
      version: canvasRecord?.version || canvasVersion,
      upstreamCommit: canvasRecord?.upstreamCommit || canvasCommit,
      license: canvasRecord?.license || (/MIT License/.test(canvasLicense) ? 'MIT' : null),
      abi: canvasProvider.abi || 'node-addon-api; exact N-API target is not declared',
      targets: canvasProvider.qualifiedPlatforms || [],
      assets: canvasProvider.binaryAssets || [],
      systemLibraries: canvasSystemLibraries,
      buildCommand: canvasProvider.buildCommand || null,
      runtimeAdapter: canvasProvider.runtimeAdapter || 'src/web/canvas.js',
      unavailableBehavior: canvasProvider.unavailableBehavior || 'Native addon is optional; software fallback remains available.',
      fallback: canvasProvider.fallback || 'Software Canvas implementation under src/web/canvas.',
      qualificationStatus: canvasProvider.qualificationStatus || 'unqualified',
      qualificationEvidence: canvasProvider.qualificationEvidence || null,
      observedSystemLibraryVersions: canvasProvider.observedSystemLibraryVersions || {},
      metadataGaps: [
        ...(!canvasRecord ? ['node-canvas source provenance record is missing'] : []),
        ...(!canvasProvider.declaredBuildConditions ? ['declared build conditions are missing'] : []),
        ...(!canvasProvider.qualifiedPlatforms?.length ? ['no host platform has been qualified'] : (
          canvasProvider.qualifiedPlatforms.length < 2
            ? ['qualification is limited to ' + canvasProvider.qualifiedPlatforms.join(', ') + ' on the recorded CI host; other platforms remain unqualified']
            : []
        )),
        ...(!canvasProvider.qualificationEvidence?.workflowRun ? ['native build and conformance evidence is not linked'] : []),
        'system-library minimum versions and runtime linkage closure are not structured',
        'exact Node-API/N-API target remains undeclared'
      ],
      integrity: 'Source revision and license are retained; native binary is built against host system libraries rather than fetched from a release manifest.'
    }
  ];
}

function buildReport(root = path.resolve(__dirname, '../..')) {
  const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const packageBoundaryEvidence = JSON.parse(fs.readFileSync(
    path.join(root, 'conformance/package-boundary-evidence.json'), 'utf8'
  ));
  const packageBoundaryVerified = Boolean(
    packageBoundaryEvidence.verified === true &&
    packageBoundaryEvidence.packageName === packageJson.name &&
    packageBoundaryEvidence.packageVersion === packageJson.version &&
    packageBoundaryEvidence.topLevelVendorIncluded === false &&
    packageBoundaryEvidence.topLevelVendorFileCount === 0 &&
    packageBoundaryEvidence.internalizedRealDomIncluded === true &&
    packageBoundaryEvidence.consumerInstall?.succeeded === true &&
    packageBoundaryEvidence.consumerInstall?.cjsRoot === true &&
    packageBoundaryEvidence.consumerInstall?.cjsUtilSubpath === true &&
    packageBoundaryEvidence.consumerInstall?.esmRoot === true &&
    packageBoundaryEvidence.consumerInstall?.esmUtilSubpath === true
  );
  const vendorManifest = JSON.parse(fs.readFileSync(path.join(root, 'vendor/manifest.json'), 'utf8'));
  const vendorPackage = JSON.parse(fs.readFileSync(path.join(root, 'vendor/package.json'), 'utf8'));
  const vendorLock = JSON.parse(fs.readFileSync(path.join(root, 'vendor/package-lock.json'), 'utf8'));
  const packages = vendorManifest.packages || [];
  const undiciRecord = packages.find(item => item.name === 'undici');
  const undici = {
    manifestStatus: undiciRecord?.status || 'not-recorded',
    declaredInVendorPackage: Object.hasOwn(vendorPackage.dependencies || {}, 'undici'),
    presentInVendorLock: Boolean(vendorLock.packages?.['node_modules/undici']),
    trackedEntryExists: fs.existsSync(path.join(root, 'vendor/node_modules/undici/index.js')),
    optionalPeerDeclared: Object.hasOwn(packageJson.peerDependencies || {}, 'undici') &&
      packageJson.peerDependenciesMeta?.undici?.optional === true,
    fallbackCallSites: findUndiciFallbackCallSites(root)
  };
  const peerDependencies = packageJson.peerDependencies || {};
  const peerCandidates = Object.entries(peerDependencies).map(([name, range]) => {
    const record = packages.find(item => item.name === name || item.packageName === name);
    return {
      name,
      range,
      manifestStatus: record?.status || 'not-recorded',
      internalizedCandidate: Boolean(record && /internalized/i.test(record.status || '')),
      disposition: record && /internalized/i.test(record.status || '')
        ? 'review-for-obsolete-peer-declaration'
        : 'retain-pending-contract-review'
    };
  });

  const runtimeReferences = findVendorRuntimeReferences(root).map(reference => {
    const packageMatch = reference.targetPath?.match(/^vendor\/node_modules\/((?:@[^/]+\/)?[^/]+)/);
    const packageName = packageMatch?.[1] || null;
    const manifestRecord = packages.find(item => item.name === packageName || item.packageName === packageName);
    const packageManifestPath = packageName
      ? path.join(root, 'vendor/node_modules', packageName, 'package.json')
      : null;
    let installedPackage = null;
    if (packageManifestPath && fs.existsSync(packageManifestPath)) {
      try {
        installedPackage = JSON.parse(fs.readFileSync(packageManifestPath, 'utf8'));
      } catch {
        installedPackage = null;
      }
    }
    const lockRecord = packageName ? vendorLock.packages?.[`node_modules/${packageName}`] : null;
    return {
      ...reference,
      packageName,
      manifestRecordPresent: Boolean(manifestRecord),
      manifestStatus: manifestRecord?.status || null,
      installedPackageVersion: installedPackage?.version || null,
      packageLicense: installedPackage?.license || null,
      packageRepository: installedPackage?.repository?.url || null,
      lockVersion: lockRecord?.version || null,
      dependencyClosure: dependencyClosureFor(root, packageName, packages, vendorLock),
      provenanceComplete: Boolean(manifestRecord) && dependencyClosureFor(root, packageName, packages, vendorLock).every(record =>
        record.manifestRecordPresent && Boolean(record.version) && Boolean(record.license) && Boolean(record.lockIntegrity)
      ),
      policyStatus: reference.targetExists === false
        ? 'unresolved-loader-target'
        : 'production-policy-violation-vendor-staging-runtime-reference'
    };
  });
  const nativeProviders = buildNativeProviderInventory(root, packages);
  const optionalExternalProviderCandidates = [
    {
      id: 'headless-gl',
      packageNames: ['gl'],
      source: 'src/web/webgl.js',
      loader: 'loadHeadlessGL',
      activation: 'resolveWebGL after a host-native canvas context is unavailable and backend is not native',
      requiredByDefault: false,
      bundled: false,
      rootDependencyDeclared: ['dependencies', 'optionalDependencies', 'peerDependencies']
        .some(section => Boolean(packageJson[section]?.gl)),
      absenceBehavior: 'loadHeadlessGL returns null for module-not-found; resolveWebGL then reports WebGL unavailable if no host context exists.',
      loadFailureBehavior: 'module-not-found errors are soft; other import or native ABI/load errors are rethrown.',
      licenseClaim: 'BSD-2-Clause',
      licenseEvidenceStatus: 'version and license are recorded in the dependency-internalization plan; upstream immutable source revision and full license text are not recorded',
      version: '8.1.6',
      upstreamCommit: null,
      platformQualification: 'not-established',
      disposition: 'consumer-provided optional native provider; not required by the default CrossJS package path'
    },
    {
      id: 'wasmtime-node-bindings',
      packageNames: ['wasmtime', '@bytecodealliance/wasmtime'],
      source: 'src/web/wasmtime-bridge.js',
      loader: 'tryLoadWasmtime',
      activation: 'explicit call to tryLoadWasmtime; runWasiModule uses host WebAssembly and CrossJS WASI imports without this provider',
      requiredByDefault: false,
      bundled: false,
      rootDependencyDeclared: ['dependencies', 'optionalDependencies', 'peerDependencies']
        .some(section => ['wasmtime', '@bytecodealliance/wasmtime']
          .some(name => Boolean(packageJson[section]?.[name]))),
      absenceBehavior: 'tryLoadWasmtime returns module=null and an explanatory error when neither external binding is available.',
      loadFailureBehavior: 'import errors for both candidates are swallowed; missing-package and ABI/load failures are not distinguished.',
      licenseClaim: null,
      licenseEvidenceStatus: 'not-established',
      version: null,
      upstreamCommit: null,
      platformQualification: 'not-established',
      disposition: 'consumer-provided optional native provider; Wasmtime is not embedded and is not required by the default CrossJS package path'
    }
  ];
  const unregisteredVendorReferences = runtimeReferences.filter(reference =>
    reference.packageName && !reference.manifestRecordPresent
  );
  const unregisteredVendorPackages = [...new Map(runtimeReferences
    .flatMap(reference => reference.dependencyClosure)
    .filter(record => !record.manifestRecordPresent)
    .map(record => [record.name, record])).values()]
    .sort((a, b) => a.name.localeCompare(b.name));
  const vendorAllowlisted = (packageJson.files || []).some(entry => entry === 'vendor' || entry === 'vendor/');
  const structuralErrors = [];
  for (const [manifestPath, manifest, providerId] of [
    ['binaries/webrtc/manifest.json', readJson(root, 'binaries/webrtc/manifest.json'), 'webrtc-node'],
    ['binaries/webgpu/manifest.json', readJson(root, 'binaries/webgpu/manifest.json'), 'webgpu-dawn']
  ]) {
    const requirements = manifest.runtimeRequirements;
    if (!requirements || typeof requirements !== 'object' || Array.isArray(requirements)) {
      structuralErrors.push(manifestPath + ' runtimeRequirements must be an object');
      continue;
    }
    if (!Array.isArray(requirements.platforms) ||
        requirements.platforms.length !== manifest.assets.length ||
        requirements.platforms.some((item, index) => item.target !== manifest.assets[index].target)) {
      structuralErrors.push(manifestPath + ' runtimeRequirements.platforms must map one-to-one to asset targets');
    }
    if (!requirements.sharedLibraryClosure ||
        !['not-audited', 'audited'].includes(requirements.sharedLibraryClosure.status) ||
        !Array.isArray(requirements.sharedLibraryClosure.evidence)) {
      structuralErrors.push(manifestPath + ' sharedLibraryClosure must have an explicit audit status and evidence array');
    }
    const provider = nativeProviders.find(item => item.id === providerId);
    if (!provider || JSON.stringify(provider.runtimeRequirements) !== JSON.stringify(requirements)) {
      structuralErrors.push(manifestPath + ' runtime requirements were not propagated into the provider inventory');
    }
  }
  for (const [index, record] of packages.entries()) {
    for (const field of ['name', 'version', 'license', 'upstream', 'status', 'notes']) {
      if (typeof record[field] !== 'string' || record[field].trim() === '') {
        structuralErrors.push('vendor/manifest.json packages[' + index + '] is missing ' + field);
      }
    }
    if (!Array.isArray(record.usedBy) && !(record.packageName && /vendored-npm/i.test(record.status || ''))) {
      structuralErrors.push('vendor/manifest.json packages[' + index + '].usedBy must be an array');
    }
    if (record.upstreamCommit !== undefined && !/^[0-9a-f]{40}$/i.test(record.upstreamCommit)) {
      structuralErrors.push('vendor/manifest.json packages[' + index + '].upstreamCommit must be a full Git commit SHA');
    }
    if (record.name === 'node-canvas') {
      const provider = record.nativeProvider;
      if (!provider || typeof provider !== 'object' || Array.isArray(provider)) {
        structuralErrors.push('vendor/manifest.json node-canvas.nativeProvider must be an object');
      } else {
        for (const field of ['kind', 'buildCommand', 'runtimeAdapter', 'unavailableBehavior', 'fallback', 'abi', 'qualificationStatus']) {
          if (typeof provider[field] !== 'string' || provider[field].trim() === '') {
            structuralErrors.push('vendor/manifest.json node-canvas.nativeProvider.' + field + ' is required');
          }
        }
        if (provider.optional !== true) structuralErrors.push('node-canvas native provider must remain optional');
        if (!Array.isArray(provider.qualifiedPlatforms)) structuralErrors.push('node-canvas qualifiedPlatforms must be an array');
        if (!Array.isArray(provider.binaryAssets)) structuralErrors.push('node-canvas binaryAssets must be an array');
        if (!provider.declaredBuildConditions || typeof provider.declaredBuildConditions !== 'object') {
          structuralErrors.push('node-canvas declaredBuildConditions must be an object');
        }
      }
    }
  }

  return {
    schemaVersion: 1,
    generatedBy: 'scripts/dependencies/audit-provenance.cjs',
    sourceInputs: [
      'package.json',
      'conformance/package-boundary-evidence.json',
      'vendor/manifest.json',
      'vendor/package.json',
      'vendor/package-lock.json',
      'binaries/webrtc/manifest.json',
      'binaries/webgpu/manifest.json',
      'src/node/canvas/{binding.gyp,README.md,LICENSE}',
      'src/web/webrtc.js',
      'src/web/webgpu.js',
      'src/web/webgpu/node.mjs',
      'src/util/webgpu.mjs',
      'src/web/webgpu/LICENSE.dawn',
      'src/util/gpu/UPSTREAM.json',
      'src/util/licenses/gpujs-MIT.txt',
      'src/**/*.{js,mjs,cjs,ts,mts,cts}'
    ],
    evidence: {
      packageManifest: 'package.json',
      provenanceManifest: 'vendor/manifest.json',
      vendorPackageManifest: 'vendor/package.json',
      vendorPackageLock: 'vendor/package-lock.json',
      sourceScanRoot: 'src/',
      sourceFileExtensions: [...SOURCE_EXTENSIONS].sort(),
      tarballEvidence: packageBoundaryEvidence,
      tarballEvidenceRequired: 'npm pack --json with normal prepack lifecycle scripts, followed by clean consumer-install smoke tests'
    },
    summary: {
      vendorManifestRecords: packages.length,
      nativeProviderCount: nativeProviders.length,
      nativeProvidersWithStructuredBinaryIntegrity: nativeProviders.filter(provider => provider.assets.length > 0 && provider.assets.every(asset => asset.size > 0 && /^[0-9a-f]{64}$/i.test(asset.sha256 || ''))).length,
      nativeProviderMetadataGaps: nativeProviders.reduce((count, provider) => count + provider.metadataGaps.length, 0),
      optionalExternalProviderCandidateCount: optionalExternalProviderCandidates.length,
      vendorRuntimeReferences: runtimeReferences.length,
      unregisteredVendorRuntimeReferences: unregisteredVendorReferences.length,
      unregisteredVendorDependencyClosurePackages: unregisteredVendorPackages.length,
      brokenVendorLoaderTargets: runtimeReferences.filter(item => item.targetExists === false).length,
      vendorRuntimePolicyFindings: runtimeReferences.length,
      provenanceCompleteVendorRuntimeReferences: runtimeReferences.filter(item => item.provenanceComplete).length,
      undiciManifestMismatch: undici.manifestStatus === 'vendored-and-loaded' &&
        !undici.declaredInVendorPackage && !undici.presentInVendorLock && !undici.trackedEntryExists,
      undiciLoaderTargetMissing: undici.fallbackCallSites.length > 0 &&
        !undici.trackedEntryExists && !undici.optionalPeerDeclared,
      undiciOptionalPeerUndeclared: undici.fallbackCallSites.length > 0 && !undici.optionalPeerDeclared,
      undiciFallbackRemoved: undici.fallbackCallSites.length === 0 && !undici.optionalPeerDeclared,
      externalPeerDependencies: Object.keys(peerDependencies).length,
      internalizedPeerCandidates: peerCandidates.filter(item => item.internalizedCandidate).length,
      vendorIncludedByPackageAllowlist: vendorAllowlisted,
      structuralErrors: structuralErrors.length
    },
    publication: {
      vendorIncludedByPackageAllowlist: vendorAllowlisted,
      tarballInclusionVerified: packageBoundaryVerified,
      policyCompliant: !vendorAllowlisted,
      policyStatus: vendorAllowlisted ? 'vendor-staging-included-by-package-allowlist' : 'vendor-staging-excluded-by-package-allowlist',
      note: packageBoundaryVerified
        ? 'Verified with npm pack --json, top-level vendor exclusion, source-internalized RealDOM inclusion, and CommonJS/ESM consumer installation.'
        : 'The files allowlist is not tarball evidence. The package-boundary evidence is missing, stale or incomplete.'
    },
    runtime: {
      vendorNodeModulesReferences: runtimeReferences,
      unregisteredVendorReferences,
      unregisteredVendorPackages,
      status: runtimeReferences.some(item => item.targetExists === false)
        ? 'unresolved-loader-targets-present'
        : runtimeReferences.length ? 'loader-targets-present-needs-reachability-review' : 'no-static-text-matches',
      limitations: [
        'The scan finds literal vendor/node_modules text in JavaScript and TypeScript source; it does not prove runtime reachability.',
        'Computed loaders without a literal path require separate dependency-graph or manual evidence.',
        'A clean scan is not proof that no external JavaScript runtime dependency exists.'
      ]
    },
    undici,
    peerDependencies: peerCandidates,
    nativeProviders,
    optionalExternalProviderCandidates,
    vendorPackages: packages.map(record => ({
      name: record.name,
      packageName: record.packageName || null,
      version: record.version,
      license: record.license,
      upstream: record.upstream,
      upstreamCommit: record.upstreamCommit || null,
      status: record.status,
      usedBy: record.usedBy || [],
      notes: record.notes
    })),
    structuralErrors
  };
}

function reportText(root) {
  return JSON.stringify(buildReport(root), null, 2) + '\n';
}

function writeReport(root = path.resolve(__dirname, '../..')) {
  const output = path.join(root, REPORT_PATH);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, reportText(root));
  return output;
}

function checkReport(root = path.resolve(__dirname, '../..')) {
  const output = path.join(root, REPORT_PATH);
  if (!fs.existsSync(output)) return { valid: false, reason: 'missing' };
  const actual = fs.readFileSync(output, 'utf8');
  const expected = reportText(root);
  if (actual === expected) return { valid: true };
  let firstDifference = 0;
  while (firstDifference < actual.length && firstDifference < expected.length && actual[firstDifference] === expected[firstDifference]) firstDifference += 1;
  return {
    valid: false,
    reason: 'stale',
    firstDifference,
    actualLength: actual.length,
    expectedLength: expected.length,
    actualExcerpt: actual.slice(Math.max(0, firstDifference - 80), firstDifference + 160),
    expectedExcerpt: expected.slice(Math.max(0, firstDifference - 80), firstDifference + 160)
  };
}

if (require.main === module) {
  const root = path.resolve(__dirname, '../..');
  const report = buildReport(root);
  if (process.argv.includes('--write')) {
    writeReport(root);
    process.stdout.write('Wrote ' + REPORT_PATH + '\n');
    if (report.structuralErrors.length) process.exitCode = 1;
  } else if (process.argv.includes('--check')) {
    const result = checkReport(root);
    if (!result.valid) {
      process.stderr.write('Generated dependency provenance report is ' + result.reason + ': ' + REPORT_PATH + '\n');
      if (result.firstDifference !== undefined) process.stderr.write(JSON.stringify(result, null, 2) + '\n');
      process.exitCode = 1;
    } else if (report.structuralErrors.length) {
      process.stderr.write(report.structuralErrors.join('\n') + '\n');
      process.exitCode = 1;
    } else {
      process.stdout.write('Generated dependency provenance report is current: ' + REPORT_PATH + '\n');
    }
  } else if (process.argv.includes('--strict') && report.structuralErrors.length) {
    process.stderr.write(report.structuralErrors.join('\n') + '\n');
    process.exitCode = 1;
  } else {
    process.stdout.write(reportText(root));
  }
}

module.exports = { buildReport, checkReport, findVendorRuntimeReferences, writeReport };
