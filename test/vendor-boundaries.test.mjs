import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const vendorManifest = JSON.parse(readFileSync(new URL('../vendor/package.json', import.meta.url), 'utf8'));
const forbiddenPackages = [
    '@linked-db/linked-ql',
    'mariadb',
    'mysql',
    'mysql2',
    'pg',
    'pg-cursor',
    'pg-logical-replication'
];

test('SQL clients and query libraries are excluded from staged vendor dependencies', () => {
    for (const name of forbiddenPackages) {
        assert.equal(
            Object.hasOwn(vendorManifest.dependencies || {}, name),
            false,
            `${name} must not be a staged vendor dependency`
        );
    }
});

test('the repository contains no PostgreSQL runtime, driver tree or build integration', () => {
    assert.equal(existsSync(new URL('../src/web/database/postgress/', import.meta.url)), false);
    assert.equal(existsSync(new URL('../scripts/build-postgres-runtime.mjs', import.meta.url)), false);
    const packageJSON = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    assert.equal(packageJSON.scripts['build:postgres-runtime'], undefined);
    assert.doesNotMatch(packageJSON.scripts['test:vendor'], /postgres/i);
    assert.deepEqual(packageJSON.dependencies || {}, {});
    assert.deepEqual(packageJSON.optionalDependencies || {}, {});
});

test('native node:sqlite compatibility remains part of the Node API surface', () => {
    assert.equal(existsSync(new URL('../src/node/sqlite.cjs', import.meta.url)), true);
    assert.equal(existsSync(new URL('../src/node/sqlite.mjs', import.meta.url)), true);
    assert.equal(existsSync(new URL('../types/node-sqlite.d.ts', import.meta.url)), true);
});
