'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { extract, validateManifest, buildCatalog, renderMarkdown, generate } = require('../../scripts/docs/native-api-extract.cjs');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const root = path.resolve(__dirname, '../..');

test('extracts public JavaScript and TypeScript declarations', () => {
  const symbols = extract('typescript-declarations', 'export interface Shape {}\nexport declare function area(x: number): number;\nexport type Point = [number, number];');
  assert.deepEqual(symbols.map(x => x.name), ['Shape', 'area', 'Point']);
});
test('extracts public C++ classes, enums and methods while excluding private methods', () => {
  const source = 'enum class Mode { Fast, Safe };\nclass Widget {\npublic:\n  Widget(int size);\n  int area() const;\nprivate:\n  void secret();\n};';
  const names = extract('cpp-header', source).map(x => x.name);
  assert.ok(names.includes('Mode'));
  assert.ok(names.includes('Widget'));
  assert.ok(names.includes('Widget::Widget'));
  assert.ok(names.includes('Widget::area'));
  assert.ok(!names.includes('Widget::secret'));
});
test('extracts Doxygen XML declarations', () => {
  const xml = '<doxygen><compounddef kind="class"><compoundname>Canvas</compoundname></compounddef><memberdef kind="function"><name>draw</name><argsstring>(int x)</argsstring></memberdef></doxygen>';
  const symbols = extract('doxygen-xml', xml);
  assert.ok(symbols.some(x => x.name === 'Canvas' && x.kind === 'class'));
  assert.ok(symbols.some(x => x.name === 'draw' && x.signature === 'draw(int x)'));
});
test('extracts public Rust items from rustdoc JSON and ignores private items', () => {
  const value = { index: { '1': { name: 'Point', visibility: 'public', inner: { struct: {} } }, '2': { name: 'hidden', visibility: 'default', inner: { function: {} } } }, paths: { '1': { path: ['geo', 'Point'], kind: 'struct' } } };
  const symbols = extract('rustdoc-json', JSON.stringify(value));
  assert.deepEqual(symbols.map(x => x.name), ['geo::Point']);
});
test('extracts WebAssembly imports and exports from WAT', () => {
  const wat = '(module\n  (import "env" "memory" (memory 1))\n  (func $run)\n  (export "run" (func $run))\n)';
  const symbols = extract('wasm-text', wat);
  assert.ok(symbols.some(x => x.name === 'env.memory' && x.kind === 'import-memory'));
  assert.ok(symbols.some(x => x.name === 'run' && x.kind === 'export-func'));
});
test('extracts WIT worlds, interfaces, records and functions', () => {
  const wit = 'package demo:api;\ninterface math {\n  add: func(a: u32, b: u32) -> u32;\n}\nworld app { export math; }';
  const names = extract('wit', wit).map(x => x.name);
  assert.ok(names.includes('math'));
  assert.ok(names.includes('add'));
  assert.ok(names.includes('app'));
});
test('extracts JSON Schema definitions and properties', () => {
  const schema = { $id: 'urn:test', title: 'Record', type: 'object', $defs: { Point: { type: 'object' } }, properties: { id: { type: 'string' } } };
  const names = extract('json-schema', JSON.stringify(schema)).map(x => x.name);
  assert.ok(names.includes('Record'));
  assert.ok(names.includes('Point'));
  assert.ok(names.includes('id'));
});
test('extracts Protocol Buffer packages, messages, fields, enums and RPCs', () => {
  const proto = 'syntax = "proto3";\npackage demo.api;\nmessage Point {\n  string id = 1;\n}\nenum Kind { UNKNOWN = 0; }\nservice Geo {\n  rpc Get (Point) returns (Point);\n}';
  const names = extract('protobuf', proto).map(x => x.name);
  assert.ok(names.includes('demo.api'));
  assert.ok(names.includes('Point'));
  assert.ok(names.includes('id'));
  assert.ok(names.includes('Kind'));
  assert.ok(names.includes('Get'));
});
test('rejects duplicate IDs, missing source files, missing evidence, missing license review and unpinned tools', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-native-api-'));
  try {
    fs.writeFileSync(path.join(temp, 'source.d.ts'), 'export type X = string;');
    const record = { id: 'x', language: 'typescript', format: 'typescript-declarations', path: 'source.d.ts', source_version: '1', source_kind: 'public', evidence: [{ kind: 'source', path: 'source.d.ts' }], license_review: { status: 'repository-owned', note: 'test fixture', evidence: [{ kind: 'license', path: 'source.d.ts' }] } };
    assert.throws(() => validateManifest(temp, { schema_version: 1, catalog_version: '1', records: [record, record] }), /duplicate/);
    assert.throws(() => validateManifest(temp, { schema_version: 1, catalog_version: '1', records: [{ ...record, path: '../outside' }] }), /escapes/);
    assert.throws(() => validateManifest(temp, { schema_version: 1, catalog_version: '1', records: [{ ...record, evidence: [] }] }), /Evidence/);
    assert.throws(() => validateManifest(temp, { schema_version: 1, catalog_version: '1', records: [{ ...record, license_review: undefined }] }), /license review status/);
    assert.throws(() => validateManifest(temp, { schema_version: 1, catalog_version: '1', records: [{ ...record, format: 'rustdoc-json' }] }), /Pinned toolchain/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});
test('versioned catalogs are immutable and require a version bump for changed sources', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-native-api-version-'));
  try {
    fs.mkdirSync(path.join(temp, 'conformance/native-api'), { recursive: true });
    fs.mkdirSync(path.join(temp, 'types'), { recursive: true });
    fs.writeFileSync(path.join(temp, 'types/api.d.ts'), 'export type First = string;');
    fs.writeFileSync(path.join(temp, 'conformance/native-api/sources.json'), JSON.stringify({ schema_version: 1, catalog_version: '1.0.0', records: [{ id: 'types', language: 'typescript', format: 'typescript-declarations', path: 'types/api.d.ts', source_version: '1.0.0', source_kind: 'public', evidence: [{ kind: 'source', path: 'types/api.d.ts' }], license_review: { status: 'repository-owned', note: 'fixture', evidence: [{ kind: 'license', path: 'types/api.d.ts' }] } }] }));
    generate(temp, false);
    fs.writeFileSync(path.join(temp, 'types/api.d.ts'), 'export type Second = number;');
    assert.throws(() => generate(temp, false), /increment catalog_version/);
    const manifestPath = path.join(temp, 'conformance/native-api/sources.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    manifest.catalog_version = '1.0.1';
    fs.writeFileSync(manifestPath, JSON.stringify(manifest));
    generate(temp, false);
    assert.ok(fs.existsSync(path.join(temp, 'conformance/native-api/versions/1.0.1/catalog.json')));
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});
test('catalog generation is deterministic and the checked-in publication is current', () => {
  const first = buildCatalog(root);
  const second = buildCatalog(root);
  assert.deepEqual(first, second);
  assert.ok(first.records.length > 0);
  assert.ok(first.records.every(x => /^[a-f0-9]{64}$/.test(x.source_sha256)));
  assert.match(renderMarkdown(first), /Source-derived inventory/);
  const result = generate(root, true);
  assert.equal(result.records, first.records.length);
});
