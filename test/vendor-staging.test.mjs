import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const readJSON = (path) => JSON.parse(readFileSync(new URL(path, `file://${root.replace(/\\\\/g, '/')}/`), 'utf8'));
const packageJSON = JSON.parse(readFileSync(root + 'package.json', 'utf8'));
const vendorJSON = JSON.parse(readFileSync(root + 'vendor/package.json', 'utf8'));
const lockJSON = JSON.parse(readFileSync(root + 'vendor/package-lock.json', 'utf8'));

test('CrossJS runtime has no required third-party dependencies', () => {
    assert.deepEqual(packageJSON.dependencies || {}, {});
    assert.match(packageJSON.engines?.node || '', />=\\s*18/);
});

test('vendor dependencies remain isolated in a private staging package', () => {
    assert.equal(vendorJSON.private, true);
    assert.equal(vendorJSON.name, 'crossjs-vendor');
    assert.equal(vendorJSON.dependencies.crossjs, 'file:..');
});

test('vendor package manifest and lockfile have matching direct dependencies', () => {
    assert.equal(lockJSON.lockfileVersion, 2);
    const lockedRoot = lockJSON.packages?.[''];
    assert.ok(lockedRoot, 'lockfile must contain its root package entry');
    assert.deepEqual(
        Object.keys(lockedRoot.dependencies || {}).sort(),
        Object.keys(vendorJSON.dependencies || {}).sort()
    );

    for (const name of Object.keys(vendorJSON.dependencies || {})) {
        if (name === 'crossjs') {
            assert.equal(lockJSON.packages['node_modules/crossjs']?.link, true);
            continue;
        }
        assert.ok(
            lockJSON.packages[`node_modules/${name}`],
            `missing locked package entry for ${name}`
        );
    }
});
