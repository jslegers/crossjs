import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const linkedQlSource = fileURLToPath(new URL('../vendor/node_modules/@linked-db/linked-ql/src/', import.meta.url));
const postgresDependencies = new Set(["pg","pg-cursor","pg-logical-replication","pg-cloudflare","pg-connection-string","pg-pool","pg-protocol","pg-types","pgpass","eventemitter2","pg-int8","postgres-array","postgres-bytea","postgres-date","postgres-interval","split2","xtend"]);

function collectJavaScriptFiles(directory) {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const path = join(directory, entry.name);
        return entry.isDirectory()
            ? collectJavaScriptFiles(path)
            : entry.isFile() && /\.m?js$/.test(entry.name) ? [path] : [];
    });
}

function collectBareImports(source) {
    const imports = [];
    const pattern = /(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)['"]([^'"]+)['"]/g;
    for (const match of source.matchAll(pattern)) {
        const specifier = match[1];
        const packageName = specifier.startsWith('@')
            ? specifier.split('/').slice(0, 2).join('/')
            : specifier.split('/')[0];
        if (postgresDependencies.has(packageName)) imports.push(packageName);
    }
    return imports;
}

test('LinkedQL PostgreSQL driver dependencies stay inside the PostgreSQL implementation', () => {
    const files = collectJavaScriptFiles(linkedQlSource);
    const found = new Set();

    for (const file of files) {
        const imports = collectBareImports(readFileSync(file, 'utf8'));
        if (!imports.length) continue;

        const relativePath = relative(linkedQlSource, file).split(sep).join('/');
        assert.ok(
            relativePath.startsWith('clients/postgres/'),
            `PostgreSQL dependency imported outside the PostgreSQL boundary: ${relativePath} (${imports.join(', ')})`
        );
        for (const dependency of imports) found.add(dependency);
    }

    assert.deepEqual(
        [...found].sort(), [], 'LinkedQL must use the CrossJS PostgreSQL runtime adapter.'
    );
});
