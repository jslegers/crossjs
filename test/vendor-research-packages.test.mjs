import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const readJson = (relativePath) => JSON.parse(readFileSync(
    fileURLToPath(new URL(relativePath, import.meta.url)),
    'utf8'
));

const candidates = [
    ['d3-array', '3.2.4', 'ISC'],
    ['ml-matrix', '6.15.1', 'MIT'],
    ['robust-predicates', '3.0.3', 'Unlicense'],
    ['d3-geo', '3.1.2', 'ISC'],
    ['rbush', '4.0.1', 'MIT'],
    ['flatbush', '4.10.0', 'ISC'],
    ['martinez-polygon-clipping', '0.9.1', 'MIT'],
    ['geographiclib-geodesic', '2.2.0', 'MIT'],
];

test('utility research packages are pinned, licensed and isolated from runtime dependencies', () => {
    const vendor = readJson('../vendor/package.json');
    const lock = readJson('../vendor/package-lock.json');
    const manifest = readJson('../vendor/manifest.json');
    const root = readJson('../package.json');
    const lockedRootDependencies = lock.packages?.['']?.dependencies ?? {};

    assert.equal(lock.lockfileVersion, 2, 'vendor lockfile format should remain compatible with the repository toolchain');

    for (const [name, version, license] of candidates) {
        const packageRecord = manifest.packages.find((entry) => entry.name === name);
        const lockedPackage = lock.packages?.[`node_modules/${name}`];

        assert.equal(vendor.dependencies[name], version, `${name} must be pinned in vendor/package.json`);
        assert.equal(lockedRootDependencies[name], version, `${name} must be pinned in the vendor lockfile root`);
        assert.equal(lockedPackage?.version, version, `${name} must have an exact lockfile entry`);
        assert.ok(lockedPackage?.integrity, `${name} must have an integrity hash`);
        assert.equal(lockedPackage?.license, license, `${name} lockfile licence must match the reviewed licence`);
        assert.equal(packageRecord?.version, version, `${name} manifest version must match`);
        assert.equal(packageRecord?.license, license, `${name} manifest licence must match`);
        assert.equal(packageRecord?.status, 'vendored-npm-staged', `${name} must remain a staging-only package`);

        for (const field of ['dependencies', 'optionalDependencies', 'peerDependencies']) {
            assert.equal(root[field]?.[name], undefined, `${name} must not leak into root ${field}`);
        }
    }
});
