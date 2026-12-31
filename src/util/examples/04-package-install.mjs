import { VirtualFS, PackageInstaller } from '../runtime/index.mjs';

const fs = new VirtualFS();
const installer = new PackageInstaller(fs, {
  maxTarballBytes: 32 * 1024 * 1024,
  maxUnpackedBytes: 128 * 1024 * 1024,
  maxTotalUnpackedBytes: 512 * 1024 * 1024,
  maxPackages: 100
});

// Uses global fetch and the public npm registry unless overridden.
const result = await installer.install('is-number', '^7.0.0');
console.log({
  name: result.name,
  version: result.version,
  files: result.files,
  integrity: result.integrity,
  lockfile: result.lockfile,
  dependencies: Object.keys(result.resolvedDependencies || {})
});
console.log('Manifest:', fs.readFileSync(result.path + '/package.json', 'utf8'));
