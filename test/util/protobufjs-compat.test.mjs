import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import protobuf from '../../src/util/protobufjs/index.mjs';
import { protobufjs as utilProtobuf } from '../../src/util/protobufjs.mjs';

const require = createRequire(import.meta.url);

test('ProtobufJS full, light and minimal entry points preserve their build surfaces', () => {
  assert.equal(protobuf.build, 'full');
  assert.equal(require('../../src/util/protobufjs/index.cjs').build, 'full');
  // Upstream entry points share index-light/index-minimal through Node's module cache;
  // after loading the full entry point above, the shared build marker is therefore 'full'.
  assert.equal(require('../../src/util/protobufjs/light.cjs').build, 'full');
  assert.equal(require('../../src/util/protobufjs/minimal.cjs').build, 'full');
  for (const name of ['Root', 'Namespace', 'Type', 'Field', 'Enum', 'OneOf', 'MapField', 'Service', 'Method', 'Message', 'Reader', 'Writer', 'BufferReader', 'BufferWriter', 'parse', 'tokenize', 'common', 'load', 'loadSync', 'rpc', 'roots', 'util']) {
    assert.ok(name in protobuf, 'missing public export: ' + name);
  }
  assert.equal(utilProtobuf, protobuf);
});

test('reflection messages encode, decode, verify and convert using the upstream API', () => {
  const root = new protobuf.Root();
  const person = new protobuf.Type('Person')
    .add(new protobuf.Field('id', 1, 'uint32'))
    .add(new protobuf.Field('name', 2, 'string'))
    .add(new protobuf.Field('active', 3, 'bool'));
  root.add(person);
  root.resolveAll();

  const input = { id: 42, name: 'Ada', active: true };
  assert.equal(person.verify(input), null);
  const bytes = person.encode(person.create(input)).finish();
  const decoded = person.decode(bytes);
  assert.deepEqual(person.toObject(decoded, { defaults: true }), input);
  assert.deepEqual([...person.encodeDelimited(input).finish()].slice(1), [...bytes]);
  assert.match(person.verify({ id: 'not-a-number' }), /integer|number|id/i);
});

test('full build parses proto schemas and resolves nested message types', () => {
  const parsed = protobuf.parse('syntax = "proto3"; package sample; message Place { string name = 1; uint64 id = 2; }');
  const Place = parsed.root.lookupType('sample.Place');
  const message = Place.create({ name: 'Bilzen', id: '9007199254740993' });
  const decoded = Place.decode(Place.encode(message).finish());
  assert.equal(decoded.name, 'Bilzen');
  assert.equal(String(decoded.id), '9007199254740993');
});

test('the Long compatibility class is internalized and available through protobuf.util', () => {
  const Long = protobuf.util.Long;
  assert.equal(typeof Long, 'function');
  const value = Long.fromString('9223372036854775807');
  assert.equal(value.toString(), '9223372036854775807');
  assert.equal(Long.isLong(value), true);
  assert.equal(value.toUnsigned().toString(), '9223372036854775807');
});

test('optional upstream extension entry points load and attach their APIs', () => {
  const descriptor = require('../../src/util/protobufjs/descriptor.cjs');
  const protojson = require('../../src/util/protobufjs/protojson.cjs');
  const textformat = require('../../src/util/protobufjs/textformat.cjs');
  const debug = require('../../src/util/protobufjs/debug.cjs');
  assert.ok(descriptor);
  assert.equal(typeof protojson.install, 'function');
  assert.equal(typeof textformat.install, 'function');
  assert.equal(typeof debug.unusedTypes, 'function');
  assert.deepEqual(debug.unusedTypes(new protobuf.Root()), []);
  debug.enable();
  debug.disable();
});

test('CrossJS utility aggregate exposes ProtobufJS as a namespace in CJS and ESM', () => {
  const cjs = require('../../src/util/index.cjs');
  assert.equal(cjs.protobufjs.build, 'full');
  assert.equal(cjs.protobufjs.Type, protobuf.Type);
  assert.equal(utilProtobuf.build, 'full');
});

test('browser ESM bundles share the same ProtobufJS reflection runtime', async () => {
  const browser = await import('../../src/util/protobufjs/index.browser.mjs');
  const protojsonBrowser = await import('../../src/util/protobufjs/protojson.browser.mjs');
  const debugBrowser = await import('../../src/util/protobufjs/debug.browser.mjs');
  const aggregate = await import('../../src/util/index-browser.mjs');
  assert.equal(browser.default.build, 'full');
  assert.equal(typeof browser.default.parse, 'function');
  assert.equal(protojsonBrowser.default, browser.default.protojson);
  assert.equal(typeof debugBrowser.default.unusedTypes, 'function');
  assert.deepEqual(debugBrowser.default.unusedTypes(new browser.default.Root()), []);
  assert.equal(aggregate.protobufjs.build, 'full');
  const Type = new browser.default.Type('BrowserMessage').add(new browser.default.Field('value', 1, 'string'));
  const root = new browser.default.Root().add(Type);
  root.resolveAll();
  const decoded = Type.decode(Type.encode(Type.create({ value: 'browser' })).finish());
  assert.equal(decoded.value, 'browser');
});
