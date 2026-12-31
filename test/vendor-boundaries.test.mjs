import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const vendorManifest = JSON.parse(readFileSync(new URL('../vendor/package.json', import.meta.url), 'utf8'));
const linkedQlPackage = new URL('../vendor/node_modules/@linked-db/linked-ql/', import.meta.url);

test('LinkedQL and its SQL drivers are excluded from the staged vendor dependencies', () => {
    assert.equal(
        Object.hasOwn(vendorManifest.dependencies || {}, '@linked-db/linked-ql'),
        false,
        'LinkedQL must not be a direct staged vendor dependency'
    );
    assert.equal(
        existsSync(linkedQlPackage),
        false,
        'the removed LinkedQL package must not remain in the checked-in vendor installation'
    );
});

test('PostgreSQL runtime dependencies remain isolated from the root package', () => {
    const packageJSON = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    assert.deepEqual(packageJSON.dependencies || {}, {});
    assert.deepEqual(packageJSON.optionalDependencies || {}, {});
});
