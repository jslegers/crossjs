import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const pkg = require('../../package.json');
const url = p => new URL('../../' + p.slice(2), import.meta.url);
const versionGatedBuiltins = new Set(['./node/inspector/promises', './node/sqlite', './node/sea']);
function nativeBuiltinUnavailable(exportName) {
  if (!versionGatedBuiltins.has(exportName)) return false;
  try {
    require('node:' + exportName.slice('./node/'.length));
    return false;
  } catch (error) {
    if (error.code === 'ERR_UNKNOWN_BUILTIN_MODULE' || error.code === 'ERR_MODULE_NOT_FOUND') return true;
    throw error;
  }
}

// RC2 shipped four ESM entry points that threw on import; load every published one.
for (const [name, entry] of Object.entries(pkg.exports)) {
  // Export patterns are templates, not importable specifiers; test concrete subpaths separately.
  if (name.includes('*') || typeof entry === 'string') continue;
  const skip = nativeBuiltinUnavailable(name) ? 'Native builtin is not available in this Node version' : false;
  if (entry.import) test(`import ${name}`, { skip }, async () => { assert.ok(await import(url(entry.import))); });
  if (entry.require) test(`require ${name}`, { skip }, () => { assert.ok(require('../../' + entry.require.slice(2))); });
}

test('CommonJS root reports the same package version as ESM', () => {
  const cjs = require('../../index.cjs');
  assert.equal(cjs.version, pkg.version);
  assert.equal(cjs.capabilities().version, pkg.version);
});

test('browser util declarations match browser root named exports', async () => {
  const declaration = readFileSync(new URL('../../types/util-browser.d.ts', import.meta.url), 'utf8');
  const match = declaration.match(/export\\s*\\{([\\s\\S]*?)\\}\\s*from\\s*['"]\\.\\/util['"]/);
  assert.ok(match, 'browser utility declaration must re-export an explicit symbol list');
  const declared = match[1].split(',').map(name => name.trim()).filter(Boolean).sort();
  const browser = await import(url('./src/util/index-browser.mjs'));
  const runtime = Object.keys(browser).filter(name => name !== 'default').sort();
  assert.deepEqual(declared, runtime, 'browser utility declaration names must match browser runtime named exports');
  assert.equal(pkg.exports['./util'].browser.types, './types/util-browser.d.ts');
});
