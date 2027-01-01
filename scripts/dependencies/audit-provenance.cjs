'use strict';

const fs = require('node:fs');
const path = require('node:path');

const SOURCE_EXTENSIONS = new Set(['.js', '.mjs', '.cjs']);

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
    trackedEntryExists: fs.existsSync(path.join(root, 'vendor/node_modules/undici/index.js'))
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

  const runtimeReferences = findVendorRuntimeReferences(root);
  const vendorAllowlisted = (packageJson.files || []).some(entry => entry === 'vendor' || entry === 'vendor/');
  const structuralErrors = [];
  for (const [index, record] of packages.entries()) {
    for (const field of ['name', 'version', 'license', 'upstream', 'status']) {
      if (typeof record[field] !== 'string' || record[field].trim() === '') {
        structuralErrors.push(`vendor/manifest.json packages[${index}] is missing ${field}`);
      }
    }
    if (!Array.isArray(record.usedBy) && !(record.packageName && /vendored-npm/i.test(record.status || ''))) {
      structuralErrors.push(`vendor/manifest.json packages[${index}].usedBy must be an array`);
    }
  }

  return {
    schemaVersion: 1,
    evidence: {
      packageManifest: 'package.json',
      provenanceManifest: 'vendor/manifest.json',
      sourceScanRoot: 'src/',
      sourceFileExtensions: [...SOURCE_EXTENSIONS].sort(),
      tarballEvidence: null,
      tarballEvidenceRequired: 'npm pack --dry-run --ignore-scripts --json'
    },
    summary: {
      vendorManifestRecords: packages.length,
      vendorRuntimeReferences: runtimeReferences.length,
      brokenVendorLoaderTargets: runtimeReferences.filter(item => item.targetExists === false).length,
      undiciManifestMismatch: undici.manifestStatus === 'vendored-and-loaded' &&
        !undici.declaredInVendorPackage && !undici.presentInVendorLock && !undici.trackedEntryExists,
      externalPeerDependencies: Object.keys(peerDependencies).length,
      internalizedPeerCandidates: peerCandidates.filter(item => item.internalizedCandidate).length,
      vendorIncludedByPackageAllowlist: vendorAllowlisted,
      structuralErrors: structuralErrors.length
    },
    publication: {
      vendorIncludedByPackageAllowlist: vendorAllowlisted,
      tarballInclusionVerified: false,
      note: 'The files allowlist is not tarball evidence. Verify with npm pack --dry-run and a consumer-install test.'
    },
    runtime: {
      vendorNodeModulesReferences: runtimeReferences,
      status: runtimeReferences.some(item => item.targetExists === false)
        ? 'unresolved-loader-targets-present'
        : runtimeReferences.length ? 'loader-targets-present-needs-reachability-review' : 'no-static-text-matches'
    },
    undici,
    peerDependencies: peerCandidates,
    vendorPackages: packages.map(record => ({
      name: record.name,
      packageName: record.packageName || null,
      version: record.version,
      license: record.license,
      upstream: record.upstream,
      status: record.status,
      usedBy: record.usedBy || []
    })),
    structuralErrors
  };
}

if (require.main === module) {
  const report = buildReport();
  if (process.argv.includes('--strict') && report.structuralErrors.length) {
    process.stderr.write(report.structuralErrors.join('\n') + '\n');
    process.exitCode = 1;
  } else {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  }
}

module.exports = { buildReport, findVendorRuntimeReferences };
