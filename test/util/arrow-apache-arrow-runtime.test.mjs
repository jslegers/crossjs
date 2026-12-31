import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
let Arrow;
try {
  Arrow = await import('apache-arrow');
} catch (error) {
  if (error?.code !== 'ERR_MODULE_NOT_FOUND' && error?.code !== 'MODULE_NOT_FOUND') throw error;
}

const { Float32, Utf8, Vector, makeData, vectorFromArray } = Arrow || {};
const optional = Arrow ? test : test.skip;
import { Table } from '../../src/util/table.mjs';

const require = createRequire(import.meta.url);
const { Table: commonjsTable } = require('../../src/util/table.cjs');

function bytes(view) {
  return new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
}

function arrowVectorFromCrossJS(field, entry) {
  const type = field.type;
  if (type.name === 'floatingpoint' && type.precision === 'SINGLE') {
    const valueBytes = entry.buffers[1];
    const values = new Float32Array(
      valueBytes.buffer,
      valueBytes.byteOffset,
      valueBytes.byteLength / Float32Array.BYTES_PER_ELEMENT
    );
    const data = makeData({
      type: new Float32(),
      data: values,
      offset: entry.offset || 0,
      length: entry.length,
      nullCount: entry.nullCount || 0,
      nullBitmap: entry.buffers[0] || undefined
    });
    return new Vector([data]);
  }
  throw new TypeError('unsupported Arrow test field');
}

function descriptorFromArrowFloat32(vector, name = 'value') {
  assert.equal(vector.data.length, 1, 'fixture should contain one Arrow data chunk');
  const data = vector.data[0];
  return {
    format: 'crossjs.arrow-buffer-table',
    version: 1,
    rowCount: data.length,
    schema: {
      fields: [{
        name,
        nullable: data.nullCount > 0,
        type: { name: 'floatingpoint', precision: 'SINGLE' }
      }]
    },
    columns: [{
      name,
      length: data.length,
      offset: data.offset,
      nullCount: data.nullCount,
      buffers: [
        data.nullBitmap?.byteLength ? bytes(data.nullBitmap) : null,
        bytes(data.values)
      ]
    }]
  };
}

optional('Apache Arrow JS consumes CrossJS float32 buffers and validity without changing NaN', () => {
  for (const T of [Table, commonjsTable]) {
    const source = T.fromRows([
      { value: 1 },
      { value: null },
      { value: NaN },
      { value: 4 }
    ], { dtypes: { value: 'float32' } });
    const descriptor = source.toArrowBuffers();
    const vector = arrowVectorFromCrossJS(descriptor.schema.fields[0], descriptor.columns[0]);

    assert.equal(vector.length, 4);
    assert.equal(vector.get(0), 1);
    assert.equal(vector.get(1), null);
    assert.ok(Number.isNaN(vector.get(2)));
    assert.equal(vector.get(3), 4);
    assert.equal(vector.nullCount, 1);
  }
});

optional('CrossJS imports a sliced Apache Arrow JS vector with a non-zero offset', () => {
  const external = new Vector([makeData({
    type: new Float32(),
    data: new Float32Array([99, 1, 0, NaN, 99]),
    offset: 1,
    length: 3,
    nullCount: 1,
    nullBitmap: new Uint8Array([0b00011011])
  })]);
  assert.equal(external.data[0].offset, 1);
  const descriptor = descriptorFromArrowFloat32(external);
  const restored = Table.fromArrowBuffers(descriptor);
  const column = restored.column('value');

  assert.deepEqual(column.toArray().slice(0, 2), [1, null]);
  assert.ok(Number.isNaN(column.get(2)));
  assert.equal(column.nullCount, 1);
});

optional('CrossJS and Apache Arrow JS agree on UTF-8 values and validity buffers', () => {
  const external = vectorFromArray(['alpha', null, 'λ/geo'], new Utf8());
  const data = external.data[0];
  const descriptor = {
    format: 'crossjs.arrow-buffer-table',
    version: 1,
    rowCount: data.length,
    schema: {
      fields: [{ name: 'label', nullable: true, type: { name: 'utf8' } }]
    },
    columns: [{
      name: 'label',
      length: data.length,
      offset: data.offset,
      nullCount: data.nullCount,
      buffers: [
        data.nullBitmap?.byteLength ? bytes(data.nullBitmap) : null,
        bytes(data.valueOffsets),
        bytes(data.values)
      ]
    }]
  };
  const imported = Table.fromArrowBuffers(descriptor).column('label');
  assert.deepEqual(imported.toArray(), ['alpha', null, 'λ/geo']);

  const exported = Table.fromRows([
    { label: 'alpha' },
    { label: null },
    { label: 'λ/geo' }
  ]).toArrowBuffers();
  const entry = exported.columns[0];
  const arrowData = makeData({
    type: new Utf8(),
    valueOffsets: new Int32Array(
      entry.buffers[1].buffer,
      entry.buffers[1].byteOffset,
      entry.buffers[1].byteLength / Int32Array.BYTES_PER_ELEMENT
    ),
    data: entry.buffers[2],
    nullBitmap: entry.buffers[0] || undefined,
    length: entry.length,
    nullCount: entry.nullCount
  });
  const vector = new Vector([arrowData]);
  assert.deepEqual(Array.from({ length: vector.length }, (_, i) => vector.get(i)), ['alpha', null, 'λ/geo']);
});

optional('CrossJS chunked columns and record batches are consumable as independent Arrow JS vectors', () => {
  const source = Table.fromRows([
    { value: 1 },
    { value: null },
    { value: NaN },
    { value: 4 },
    { value: 5 }
  ], { dtypes: { value: 'float32' } });

  const chunked = source.toArrowChunkedBuffers({ chunkSize: 2 });
  const field = chunked.schema.fields[0];
  const chunkVectors = chunked.columns[0].chunks.map(chunk => arrowVectorFromCrossJS(field, chunk));
  assert.deepEqual(chunkVectors.map(vector => Array.from({ length: vector.length }, (_, i) => vector.get(i))), [
    [1, null],
    [NaN, 4],
    [5]
  ]);

  const batches = source.toArrowRecordBatches({ batchSize: 2 });
  const batchVectors = batches.batches.map(batch => arrowVectorFromCrossJS(field, batch.columns[0]));
  assert.deepEqual(batchVectors.map(vector => Array.from({ length: vector.length }, (_, i) => vector.get(i))), [
    [1, null],
    [NaN, 4],
    [5]
  ]);
});
