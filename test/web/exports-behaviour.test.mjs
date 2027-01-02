import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const pkg = require('../../package.json');
const url = (p) => new URL('../../' + p.slice(2), import.meta.url);
const versionGatedBuiltins = new Set(['./node/inspector/promises', './node/sqlite', './node/sea']);
function resolveTarget(value) {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object') return null;
  for (const condition of ['default', 'node', 'import', 'require', 'browser']) {
    if (Object.hasOwn(value, condition)) {
      const target = resolveTarget(value[condition]);
      if (target) return target;
    }
  }
  return null;
}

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


// Every published subpath must load in both module systems.
for (const [name, entry] of Object.entries(pkg.exports)) {
  // Export patterns are templates, not importable specifiers; test concrete subpaths separately.
  if (name.includes('*') || typeof entry === 'string') continue;
  const skip = nativeBuiltinUnavailable(name) ? 'Native builtin is not available in this Node version' : false;
  const importTarget = resolveTarget(entry.import);
  const requireTarget = resolveTarget(entry.require);
  test(`loads ${name}`, { skip }, async () => {
    if (importTarget) assert.ok(await import(url(importTarget)));
    if (requireTarget) assert.ok(await require('../../' + requireTarget.slice(2)));
  });
}

// The same behaviour table runs against the CommonJS source and the generated ESM.
const cases = {
  'array-to-reversed': (m) => assert.deepEqual(m.toReversed([1, 2, 3]), [3, 2, 1]),
  'array-to-sorted': (m) => {
    assert.deepEqual(m.toSorted([3, 1, 2]), [1, 2, 3]);
    assert.throws(() => m.toSorted([], 1), TypeError);
  },
  'array-to-spliced': (m) => {
    assert.deepEqual(m.toSpliced([1, 2, 3], -1, 1, 9), [1, 2, 9]);
    assert.deepEqual(m.toSpliced([1, 2, 3], 1), [1]);
    assert.deepEqual(m.toSpliced([1, 2]), [1, 2]);
  },
  'array-with': (m) => {
    assert.deepEqual(m.withIndex([1, 2], -1, 9), [1, 9]);
    assert.throws(() => m.withIndex([1], 2, 0), RangeError);
  },
  'string-replace-all': (m) => {
    const r = (s, a, b) => m.replaceAll.call(s, a, b);
    assert.equal(r('a.a', 'a', "[$$$&$`$']"), "[$a.a].[$aa.]");
    assert.equal(r('ab', '', '-'), '-a-b-');
    assert.equal(r('aaa', /a/g, 'b'), 'bbb');
    assert.equal(r('aa', 'a', (x, i) => i), '01');
    assert.throws(() => r('a', /a/, 'b'), TypeError);
  }
};
for (const [slug, check] of Object.entries(cases)) {
  test(`${slug}: CommonJS`, () => check(require(`../../src/es/${slug}.cjs`)));
  test(`${slug}: ESM`, async () => check(await import(`../../src/es/${slug}.mjs`)));
}

for (const [label, path] of [['CommonJS', '../../src/web/polyfills/abort-controller.cjs'], ['ESM', '../../src/web/polyfills/abort-controller.mjs']]) {
  test(`AbortSignal.any ordering and pre-marking: ${label}`, async () => {
    const m = label === 'ESM' ? await import(path) : require(path);
    const { AbortController, AbortSignal } = m;
    const c = new AbortController();
    const first = AbortSignal.any([c.signal]);
    const nested = AbortSignal.any([first]);
    const order = [];
    const seen = [];
    c.signal.addEventListener('abort', () => { order.push(0); seen.push(first.aborted, nested.aborted); });
    first.addEventListener('abort', () => order.push(1));
    nested.addEventListener('abort', () => order.push(2));
    c.abort('why');
    assert.deepEqual(order, [0, 1, 2]);
    assert.deepEqual(seen, [true, true]);
    assert.equal(nested.reason, 'why');
    assert.equal(AbortSignal.any([AbortSignal.abort('x')]).reason, 'x');
    assert.throws(() => AbortSignal.any([{}]), TypeError);
  });
}
