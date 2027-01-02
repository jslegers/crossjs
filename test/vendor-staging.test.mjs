import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, cpSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const packageJSON = JSON.parse(readFileSync(root + 'package.json', 'utf8'));
const vendorJSON = JSON.parse(readFileSync(root + 'vendor/package.json', 'utf8'));
const lockJSON = JSON.parse(readFileSync(root + 'vendor/package-lock.json', 'utf8'));

test('CrossJS runtime has no required third-party dependencies', () => {
    assert.deepEqual(packageJSON.dependencies || {}, {});
    assert.match(packageJSON.engines?.node || '', />=\s*18/);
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


test('vendor manifest records exact provenance for every direct staging dependency', () => {
    const manifest = JSON.parse(readFileSync(root + 'vendor/manifest.json', 'utf8'));
    const inventory = manifest.stagingDependencyInventory;
    assert.equal(inventory.length, 47);
    assert.equal(new Set(inventory.map((entry) => entry.packageName)).size, 47);
    for (const entry of inventory) {
        assert.equal(entry.requestedRange, vendorJSON.dependencies[entry.packageName]);
        const locked = lockJSON.packages[`node_modules/${entry.packageName}`];
        assert.ok(locked, `missing lock entry for ${entry.packageName}`);
        assert.equal(entry.resolvedVersion, locked.version);
        assert.equal(entry.resolvedTarball, locked.resolved);
        assert.equal(entry.integrity, locked.integrity);
        assert.ok(entry.license, `missing license for ${entry.packageName}`);
        assert.ok(entry.licenseSource, `missing license evidence for ${entry.packageName}`);
        assert.ok(entry.licenseStatus, `missing license review status for ${entry.packageName}`);
    }
});

test('tracked vendor installation is excluded and js-pytorch provenance is immutable', () => {
    const manifest = JSON.parse(readFileSync(root + 'vendor/manifest.json', 'utf8'));
    const gitignore = readFileSync(root + '.gitignore', 'utf8');
    const pytorch = JSON.parse(readFileSync(root + 'vendor/js-pytorch/manifest.json', 'utf8'));
    const note = readFileSync(root + 'vendor/js-pytorch/README.md', 'utf8');
    assert.equal(manifest.stagingMaterialization.status, 'excluded-from-repository');
    assert.match(gitignore, /^\/vendor\/node_modules\/$/m);
    assert.equal(existsSync(root + 'vendor/node_modules'), false);
    assert.match(pytorch.sourceRevision, /7a3212f17eebb9eac6ccaa42a7cb7b88c4538ac0/);
    assert.equal(pytorch.readme.kind, 'curated-local-staging-note');
    assert.equal(pytorch.readme.upstreamReadmeIncluded, false);
    assert.match(note, /curated CrossJS staging note/);
    assert.equal(vendorJSON.dependencies['@eduardoleao052/gpu'], undefined);
    const ycssmin = manifest.stagingDependencyInventory.find((entry) => entry.packageName === 'ycssmin');
    assert.match(ycssmin.licenseStatus, /review-required/);
});


test('clean disposable vendor install materializes every locked direct dependency', { timeout: 180000 }, () => {
    const temp = mkdtempSync(join(tmpdir(), 'crossjs-vendor-install-'));
    const vendorDir = join(temp, 'vendor');
    try {
        mkdirSync(vendorDir, { recursive: true });
        writeFileSync(join(temp, 'package.json'), JSON.stringify({ name: 'crossjs', version: '0.0.0', private: true }));
        cpSync(root + 'vendor/package.json', join(vendorDir, 'package.json'));
        cpSync(root + 'vendor/package-lock.json', join(vendorDir, 'package-lock.json'));
        const result = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['ci', '--prefix', vendorDir, '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: temp, encoding: 'utf8', timeout: 150000 });
        assert.equal(result.status, 0, result.stderr || result.stdout || 'npm ci failed');
        for (const [name] of Object.entries(vendorJSON.dependencies)) {
            if (name === 'crossjs') continue;
            const installed = JSON.parse(readFileSync(join(vendorDir, 'node_modules', name, 'package.json'), 'utf8'));
            assert.equal(installed.version, lockJSON.packages[`node_modules/${name}`].version, name);
        }
    } finally {
        rmSync(temp, { recursive: true, force: true });
    }
});

test('SQL clients, drivers and replication packages stay outside vendor staging', () => {
    const manifest = JSON.parse(readFileSync(root + 'vendor/manifest.json', 'utf8'));
    const forbidden = [
        '@linked-db/linked-ql', 'mariadb', 'mysql', 'mysql2',
        'pg', 'pg-cursor', 'pg-logical-replication', 'pg-cloudflare',
        'pg-connection-string', 'pg-pool', 'pg-protocol', 'pg-types',
        'pgpass', 'pg-int8', 'postgres-array', 'postgres-bytea',
        'postgres-date', 'postgres-interval'
    ];
    for (const name of forbidden) {
        assert.equal(vendorJSON.dependencies[name], undefined, `${name} must not be a vendor dependency`);
        assert.equal(lockJSON.packages[`node_modules/${name}`], undefined, `${name} must not be locked in vendor`);
        assert.equal(
            manifest.packages.some((entry) => entry.packageName === name || entry.name === name),
            false,
            `${name} must not be listed as a staged vendor package`
        );
    }
});
