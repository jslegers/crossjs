import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as gltf from '../../src/util/io/gltf/index.mjs';
import * as io from '../../src/util/io/index.mjs';

const require = createRequire(import.meta.url);
const cjs = require('../../src/util/io/gltf/index.cjs');
const ioCjs = require('../../src/util/io/index.cjs');

const publicExports = [
  'addDefaults', 'addPipelineExtras', 'constructBoundingVolumeJson',
  'forEachBuffer', 'getAccessorByteStride', 'getComponentReader',
  'getNodeTransform', 'numberOfComponentsForType', 'parseGlb',
  'removePipelineExtras', 'updateVersion', 'usesExtension'
];

test('the internalized glTF module preserves the complete published runtime export surface', () => {
  for (const name of publicExports) {
    assert.equal(typeof gltf[name], 'function', 'missing ESM export: ' + name);
    assert.equal(typeof cjs[name], 'function', 'missing CommonJS export: ' + name);
  }
  assert.deepEqual(Object.keys(cjs).sort(), [...publicExports].sort());
  assert.equal(io.gltf.numberOfComponentsForType, gltf.numberOfComponentsForType);
  assert.equal(ioCjs.gltf, cjs);
});

test('accessor component readers preserve little-endian scalar decoding', () => {
  const reader = gltf.getComponentReader(5123); // UNSIGNED_SHORT
  const bytes = new Uint8Array([0x34, 0x12, 0x78, 0x56]);
  const result = [];
  reader(new DataView(bytes.buffer), 0, 2, result);
  assert.deepEqual(result, [0x1234, 0x5678]);
  assert.equal(gltf.getAccessorByteStride({ bufferViews: [] }, { type: 'VEC3', componentType: 5126 }), 12);
});

test('node transforms are returned as column-major matrices', () => {
  const matrix = gltf.getNodeTransform({ translation: [1, 2, 3], scale: [2, 3, 4] });
  assert.equal(matrix.length, 16);
  assert.deepEqual([matrix[0], matrix[5], matrix[10], matrix[12], matrix[13], matrix[14], matrix[15]], [2, 3, 4, 1, 2, 3, 1]);
  assert.equal(gltf.getNodeTransform({}), undefined);
  const explicit = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 7, 8, 9, 1];
  assert.equal(gltf.getNodeTransform({ matrix: explicit }), explicit);
});

test('GLB v2 JSON chunks parse and receive pipeline extras', () => {
  const json = JSON.stringify({ asset: { version: '2.0' }, buffers: [{ byteLength: 0 }] });
  const padded = json.padEnd(Math.ceil(json.length / 4) * 4, ' ');
  const jsonBytes = new TextEncoder().encode(padded);
  const totalLength = 20 + jsonBytes.length;
  const buffer = new ArrayBuffer(totalLength);
  const view = new DataView(buffer);
  view.setUint32(0, 0x46546c67, true); // glTF
  view.setUint32(4, 2, true);
  view.setUint32(8, totalLength, true);
  view.setUint32(12, jsonBytes.length, true);
  view.setUint32(16, 0x4e4f534a, true); // JSON
  new Uint8Array(buffer, 20).set(jsonBytes);
  const parsed = gltf.parseGlb(new Uint8Array(buffer));
  assert.equal(parsed.asset.version, '2.0');
  assert.ok(parsed.buffers[0].extras && parsed.buffers[0].extras._pipeline);
  assert.equal(gltf.usesExtension(parsed, 'KHR_draco_mesh_compression'), false);
});

test('invalid GLB magic and unsupported component types retain upstream error behavior', () => {
  assert.throws(() => gltf.parseGlb(new Uint8Array([0, 0, 0, 0])), /valid binary glTF/i);
  assert.throws(() => gltf.getComponentReader(9999), /componentType/i);
});
