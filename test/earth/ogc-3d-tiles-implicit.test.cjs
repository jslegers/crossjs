'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  expandOgcImplicitUriTemplate,
  getOgcImplicitTileAvailabilityIndex,
  getOgcChildSubtreeAvailabilityIndex,
  readOgcSubtreeAvailability
} = require('../../src/earth/adapters/ogc-3d-tiles-implicit.cjs');

test('implicit URI templates expand quadtree and octree addresses explicitly', () => {
  assert.equal(expandOgcImplicitUriTemplate('subtrees/{level}/{x}/{y}.subtree',
    { subdivisionScheme: 'quadtree', level: 2, x: 1, y: 3 }), 'subtrees/2/1/3.subtree');
  assert.equal(expandOgcImplicitUriTemplate('content/{level}/{x}/{y}/{z}.glb',
    { subdivisionScheme: 'octree', level: 4, x: 3, y: 2, z: 1 }), 'content/4/3/2/1.glb');
});

test('implicit URI templates require the OGC coordinate placeholders and reject unknown tokens', () => {
  const address = { subdivisionScheme: 'quadtree', level: 1, x: 0, y: 0 };
  assert.throws(() => expandOgcImplicitUriTemplate('content/{x}/{y}.glb', address),
    error => error.code === 'EARTH_3DTILES_INVALID_URI_TEMPLATE');
  assert.throws(() => expandOgcImplicitUriTemplate('content/{level}/{x}/{y}/{time}.glb', address),
    error => error.code === 'EARTH_3DTILES_INVALID_URI_TEMPLATE');
});

test('implicit URI templates reject mismatched scheme placeholders', () => {
  assert.throws(() => expandOgcImplicitUriTemplate('content/{level}/{x}/{y}/{z}.glb',
    { subdivisionScheme: 'quadtree', level: 1, x: 0, y: 0 }),
    error => error.code === 'EARTH_3DTILES_INVALID_URI_TEMPLATE');
  assert.throws(() => expandOgcImplicitUriTemplate('content/{level}/{x}/{y}.glb',
    { subdivisionScheme: 'octree', level: 1, x: 0, y: 0, z: 0 }),
    error => error.code === 'EARTH_3DTILES_INVALID_URI_TEMPLATE');
});

test('implicit tile availability indices use level offsets and Morton ordering', () => {
  assert.equal(getOgcImplicitTileAvailabilityIndex(
    { subdivisionScheme: 'quadtree', level: 0, x: 0, y: 0 }, 4), 0);
  assert.equal(getOgcImplicitTileAvailabilityIndex(
    { subdivisionScheme: 'quadtree', level: 1, x: 1, y: 0 }, 4), 2);
  assert.equal(getOgcImplicitTileAvailabilityIndex(
    { subdivisionScheme: 'quadtree', level: 1, x: 0, y: 1 }, 4), 3);
  assert.equal(getOgcImplicitTileAvailabilityIndex(
    { subdivisionScheme: 'octree', level: 1, x: 0, y: 0, z: 1 }, 3), 5);
});

test('implicit child-subtree availability uses Morton ordering at subtree boundary', () => {
  assert.equal(getOgcChildSubtreeAvailabilityIndex(
    { subdivisionScheme: 'quadtree', level: 2, x: 3, y: 1 }, 2), 7);
});

test('implicit availability supports constants and LSB-first bitstreams', () => {
  assert.equal(readOgcSubtreeAvailability({ kind: 'constant', available: true }, 10), true);
  assert.equal(readOgcSubtreeAvailability({ kind: 'constant', available: false }, 0), false);
  const availability = { kind: 'bitstream', bytes: new Uint8Array([0b00000101]), bitOffset: 0, bitLength: 3 };
  assert.equal(readOgcSubtreeAvailability(availability, 0), true);
  assert.equal(readOgcSubtreeAvailability(availability, 1), false);
  assert.equal(readOgcSubtreeAvailability(availability, 2), true);
});

test('implicit availability validates address, bitstream and index bounds', () => {
  assert.throws(() => getOgcImplicitTileAvailabilityIndex(
    { subdivisionScheme: 'quadtree', level: 1, x: 2, y: 0 }, 4),
    error => error.code === 'EARTH_3DTILES_INVALID_IMPLICIT_ADDRESS');
  assert.throws(() => readOgcSubtreeAvailability(
    { kind: 'bitstream', bytes: new Uint8Array([1]), bitOffset: 0, bitLength: 1 }, 1),
    error => error.code === 'EARTH_3DTILES_INVALID_AVAILABILITY');
});
