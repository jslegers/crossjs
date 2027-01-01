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

function buildReport(root = path.resolve(__dirname, '../..')) {
  const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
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
  }

  return {
    schemaVersion: 1,
    generatedBy: 'scripts/dependencies/audit-provenance.cjs',
    sourceInputs: [
      'package.json',
      'vendor/manifest.json',
      'vendor/package.json',
      'vendor/package-lock.json',
      'src/**/*.{js,mjs,cjs,ts,mts,cts}'
    ],
    evidence: {
      packageManifest: 'package.json',
      provenanceManifest: 'vendor/manifest.json',
      vendorPackageManifest: 'vendor/package.json',
      vendorPackageLock: 'vendor/package-lock.json',
      sourceScanRoot: 'src/',
      sourceFileExtensions: [...SOURCE_EXTENSIONS].sort(),
      tarballEvidence: null,
      tarballEvidenceRequired: 'npm pack --dry-run --json with normal lifecycle scripts, followed by consumer-install smoke tests'
    },
    summary: {
      vendorManifestRecords: packages.length,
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
      tarballInclusionVerified: false,
      policyCompliant: !vendorAllowlisted,
      policyStatus: vendorAllowlisted ? 'vendor-staging-included-by-package-allowlist' : 'vendor-staging-excluded-by-package-allowlist',
      note: 'The files allowlist is not tarball evidence. Verify with npm pack --dry-run and a consumer-install test.'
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
