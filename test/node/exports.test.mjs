import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const pkg = require('../../package.json');
const url = p => new URL('../../' + p.slice(2), import.meta.url);
// RC2 shipped four ESM entry points that threw on import; load every published one.
for (const [name, entry] of Object.entries(pkg.exports)) {
  // Export patterns are templates, not importable specifiers; test concrete subpaths separately.
  if (name.includes('*') || typeof entry === 'string') continue;
  if (entry.import) test(`import ${name}`, async () => { assert.ok(await import(url(entry.import))); });
  if (entry.require) test(`require ${name}`, () => { assert.ok(require('../../' + entry.require.slice(2))); });
}

test('CommonJS root reports the same package version as ESM', () => {
  const cjs = require('../../index.cjs');
  assert.equal(cjs.version, pkg.version);
  assert.equal(cjs.capabilities().version, pkg.version);
});
