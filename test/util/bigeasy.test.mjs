import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import bigeasy, * as esm from 'crossjs/util/bigeasy';

const require = createRequire(import.meta.url);
const cjs = require('crossjs/util/bigeasy');
const names = [
  'amalgamate', 'ascension', 'avenue', 'bTree', 'constrain', 'designate',
  'dilute', 'eject', 'extant', 'fracture', 'hashFnv', 'homogenize',
  'interrupt', 'journalist', 'keyify', 'magazine', 'memento', 'mvcc',
  'operation', 'perhaps', 'reciprocate', 'rescue', 'riffle', 'satiate',
  'semblance', 'sequester', 'skip', 'splice', 'transcript', 'turnstile',
  'twiddle', 'verbatim', 'vivifyer', 'whittle', 'writeahead'
];

test('bigeasy CommonJS and ESM namespaces expose the same 35 modules', () => {
  assert.equal(cjs, bigeasy);
  for (const name of names) {
    assert.ok(bigeasy[name], name + ' is exposed');
    assert.equal(esm[name], bigeasy[name], name + ' ESM export matches');
  }
  assert.equal(esm.default, bigeasy);
});

test('Destructible and all formerly private licensed helpers are public', async () => {
  assert.equal(bigeasy.destructible, bigeasy.Destructible);
  assert.equal(typeof bigeasy.List, 'function');
  assert.equal(typeof bigeasy.extant.coalesce, 'function');
  assert.equal(typeof bigeasy.interrupt.create, 'function');
  assert.equal(typeof bigeasy.keyify.stringify, 'function');
  assert.equal(typeof bigeasy.nop, 'function');
  assert.equal(typeof bigeasy.perhaps.Future, 'function');
  assert.equal(typeof bigeasy.sprintfJs.sprintf, 'function');
  assert.equal(typeof bigeasy.stacktraceParser.parse, 'function');
  assert.equal(typeof bigeasy.location, 'function');
  assert.equal(typeof bigeasy.identifier, 'string');

  const lifecycle = new bigeasy.Destructible('bigeasy-api-test');
  let cleaned = false;
  lifecycle.destruct(() => { cleaned = true; });
  lifecycle.destroy();
  await lifecycle.promise;
  assert.equal(cleaned, true);
});

test('keyify uses the one canonical internalized implementation', () => {
  const vendored = require('../../src/util/bigeasy/packages/keyify');
  assert.equal(bigeasy.keyify, vendored);
  const first = { b: 2, a: 1 };
  const second = { a: 1, b: 2 };
  assert.equal(bigeasy.keyify.stringify(first), bigeasy.keyify.stringify(second));
  assert.deepEqual(bigeasy.keyify.parse(bigeasy.keyify.stringify(first)), first);
});

test('shared helper components use their canonical internalized modules', () => {
  assert.equal(bigeasy.extant, require('../../src/util/bigeasy/packages/extant'));
  assert.equal(bigeasy.interrupt, require('../../src/util/bigeasy/packages/interrupt'));
  assert.equal(bigeasy.perhaps, require('../../src/util/bigeasy/packages/perhaps'));
  assert.equal(bigeasy.nop, require('../../src/util/bigeasy/packages/nop'));
  assert.equal(bigeasy.sprintfJs, require('../../src/util/bigeasy/packages/sprintf-js'));
  assert.equal(bigeasy.stacktraceParser, require('../../src/util/bigeasy/packages/stacktrace-parser'));
  assert.equal(bigeasy.extant.coalesce(null, undefined, 'value'), 'value');
  assert.equal(bigeasy.sprintfJs.sprintf('value: %s', 42), 'value: 42');
});

test('Memento uses canonical internalized package entrypoints', () => {
  assert.equal(bigeasy.memento, require('../../src/util/bigeasy/packages/memento'));
  assert.equal(bigeasy.avenue, require('../../src/util/bigeasy/packages/avenue'));
  assert.equal(bigeasy.Destructible, require('../../src/util/bigeasy/destructible/destructible.cjs'));
  assert.ok(bigeasy.memento);
});

test('List remains available as a public Destructible building block', () => {
  const list = new bigeasy.List();
  assert.equal(list.empty, true);
  list.push('first');
  list.push('second');
  assert.deepEqual(list.slice(), ['first', 'second']);
  assert.equal(list.shift(), 'first');
  assert.deepEqual([...list], ['second']);
});

test('Alan Gutierrez packages and their private runtime closure are internalized', () => {
  const fs = require('node:fs');
  const vendor = new URL('../../vendor/node_modules/', import.meta.url);
  const internal = new URL('../../src/util/bigeasy/packages/', import.meta.url);
  assert.equal(fs.existsSync(new URL('../../src/util/bigeasy/node_modules/', import.meta.url)), false);
  for (const name of names) {
    const packageName = name === 'bTree' ? 'b-tree' : name === 'hashFnv' ? 'hash.fnv' : name;
    assert.equal(fs.existsSync(new URL(packageName + '/', vendor)), false, packageName + ' is absent from vendor');
    assert.ok(fs.existsSync(new URL(packageName + '/', internal)), packageName + ' is internalized');
  }
  for (const name of ['nop', 'sprintf-js', 'stacktrace-parser', 'errno', 'prr', 'destructible']) {
    assert.equal(fs.existsSync(new URL(name + '/', vendor)), false, name + ' helper is absent from vendor');
    assert.ok(fs.existsSync(new URL(name + '/', internal)), name + ' helper is internalized');
  }
  assert.ok(fs.existsSync(new URL('b-tree/efcb/package.json', internal)));
});

test('the Bigeasy license file consolidates the component notices', () => {
  const fs = require('node:fs');
  const license = fs.readFileSync(new URL('../../src/util/bigeasy/LICENSE', import.meta.url), 'utf8');
  assert.match(license, /Alan Gutierrez/);
  assert.match(license, /Ian Hansen/);
  assert.match(license, /Georg Tavonius/);
  assert.match(license, /Rod Vagg/);
  assert.match(license, /BSD-3-CLAUSE-LICENSED COMPONENT/);
});

test('all declared Bigeasy package dependencies resolve inside the packages tree', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const rootPath = fileURLToPath(new URL('../../src/util/bigeasy/packages/', import.meta.url));
  for (const entry of fs.readdirSync(rootPath, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const directory = path.join(rootPath, entry.name);
    const metadataPath = path.join(directory, 'package.json');
    if (!fs.existsSync(metadataPath)) continue;
    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
    for (const dependency of Object.keys(metadata.dependencies || {})) {
      assert.ok(fs.existsSync(path.join(rootPath, dependency)), `${entry.name} dependency ${dependency} is internalized`);
    }
    assert.equal(fs.existsSync(path.join(directory, 'node_modules')), false, `${entry.name} has no nested node_modules`);
  }
});
