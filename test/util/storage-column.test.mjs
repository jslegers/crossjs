import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { NumericStorage, NUMERIC_DTYPES, DTYPE_INFO, getDTypeInfo, isNumericDType, dtypeForTypedArray, inferNumericDType, promoteNumericDTypes, canCastNumericDType, castNumericArray } from '../../src/util/storage.mjs';
import * as foundationDtype from '../../src/foundation/dtype.mjs';
import * as foundationStorage from '../../src/foundation/storage.mjs';
import { Column } from '../../src/util/column.mjs';
import { NDArray } from '../../src/util/nd-array.mjs';
import { Table, TableIndex } from '../../src/util/table.mjs';
import * as utilNamespace from '../../src/util/index.mjs';
import * as browserUtilNamespace from '../../src/util/index-browser.mjs';

const require = createRequire(import.meta.url);
const { Table: commonjsTable } = require('../../src/util/table.cjs');
const { TableIndex: commonjsTableIndex } = require('../../src/util/table.cjs');
const commonjsUtilNamespace = require('../../src/util/index.cjs');
const commonjsDType = require('../../src/util/dtype.cjs');
const commonjsStorage = require('../../src/util/storage.cjs');
const foundationDtypeCjs = require('../../src/foundation/dtype.cjs');
const foundationStorageCjs = require('../../src/foundation/storage.cjs');
const { Column: commonjsColumn } = require('../../src/util/column.cjs');
const { NDArray: commonjsNDArray } = require('../../src/util/nd-array.cjs');

test('foundation owns dtype and storage while util paths remain identity-preserving facades', () => {
  assert.strictEqual(commonjsDType, foundationDtypeCjs);
  assert.strictEqual(commonjsStorage, foundationStorageCjs);
  assert.strictEqual(commonjsStorage.NumericStorage, foundationStorageCjs.NumericStorage);
  assert.strictEqual(NumericStorage, foundationStorage.NumericStorage);
  assert.strictEqual(foundationStorage.getDTypeInfo, foundationDtype.getDTypeInfo);
  assert.strictEqual(foundationStorage.NUMERIC_DTYPES, foundationDtype.NUMERIC_DTYPES);
  assert.strictEqual(foundationStorage.default.NumericStorage, foundationStorage.NumericStorage);
  assert.strictEqual(foundationDtype.default.getDTypeInfo, foundationDtype.getDTypeInfo);
});

test('logical dtype and memory domain stay separate from physical storage and execution target', () => {
  const data = new Float32Array([1, 2]);
  const storage = new NumericStorage(data, { dtype: 'float32' });
  assert.equal(storage.dtype, 'float32');
  assert.strictEqual(storage.data, data);
  assert.strictEqual(storage.data.constructor, Float32Array);
  assert.equal(storage.memoryDomain, 'host');
  assert.equal('executionTarget' in storage, false);
  assert.equal('device' in storage, false);
  assert.equal(Object.prototype.hasOwnProperty.call(NUMERIC_DTYPES, storage.dtype), true);
});

test('canonical dtype registry is shared by storage and NDArray', () => {
  assert.equal(NumericStorage.from(new Uint16Array([1])).dtype, 'uint16');
  const typed = new Int16Array([1]);
  const inferred = NDArray.from(typed, [1]);
  assert.equal(inferred.dtype, 'int16');
  assert.equal(inferred.data, typed);
  assert.equal(dtypeForTypedArray(new Uint8ClampedArray(1)), 'uint8clamped');
  assert.equal(inferNumericDType(new Float32Array(1)), 'float32');
  assert.equal(isNumericDType('float64'), true);
  assert.equal(isNumericDType('string'), false);
  assert.equal(getDTypeInfo('uint16').bytesPerElement, 2);
  assert.equal(DTYPE_INFO.boolean.kind, 'boolean');
  assert.throws(() => getDTypeInfo('not-a-dtype'), /unsupported dtype/);
  assert.equal(Object.isFrozen(NUMERIC_DTYPES), true);
  assert.equal(Object.isFrozen(DTYPE_INFO), true);
  assert.equal(commonjsDType.getDTypeInfo('int32').bytesPerElement, 4);
  assert.equal(commonjsStorage.getDTypeInfo, commonjsDType.getDTypeInfo);
  assert.equal(commonjsStorage.NUMERIC_DTYPES, commonjsDType.NUMERIC_DTYPES);
  assert.equal(commonjsDType.dtypeForTypedArray(new BigInt64Array(1)), undefined);
  const foreign = runInNewContext('new Int16Array([7, 8])');
  assert.equal(dtypeForTypedArray(foreign), 'int16');
  assert.equal(inferNumericDType(foreign), 'int16');
  assert.equal(commonjsDType.dtypeForTypedArray(foreign), 'int16');
  assert.equal(NDArray.from(foreign, [2]).dtype, 'int16');
  assert.deepEqual(NDArray.from(foreign, [2]).toArray(), [7, 8]);
  const foreignStorage = new NumericStorage(foreign);
  assert.equal(foreignStorage.dtype, 'int16');
  assert.equal(foreignStorage.ownership, 'owned');
  assert.deepEqual(Array.from(foreignStorage.data), [7, 8]);
});

test('NumericStorage rejects inherited object properties as dtype names in ESM and CommonJS', () => {
  for (const dtype of ['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__']) {
    assert.throws(
      () => new NumericStorage([1], { dtype }),
      { name: 'TypeError', message: 'unsupported dtype: ' + dtype }
    );
    assert.throws(
      () => new commonjsStorage.NumericStorage([1], { dtype }),
      { name: 'TypeError', message: 'unsupported dtype: ' + dtype }
    );
  }
});

test('numeric dtype promotion is commutative and covers every operand dtype domain', () => {
  const dtypes = Object.keys(NUMERIC_DTYPES);
  const domain = (dtype) => {
    const info = DTYPE_INFO[dtype];
    if (info.kind === 'float') return { kind: 'float', precision: info.bits === 32 ? 24 : 53 };
    const signed = info.signed === true;
    return {
      kind: 'integer',
      min: signed ? -(2 ** (info.bits - 1)) : 0,
      max: signed ? (2 ** (info.bits - 1)) - 1 : (2 ** info.bits) - 1
    };
  };
  for (const left of dtypes) {
    for (const right of dtypes) {
      const promoted = promoteNumericDTypes(left, right);
      assert.equal(promoted, promoteNumericDTypes(right, left), left + ' + ' + right);
      const output = domain(promoted);
      for (const source of [left, right]) {
        const input = domain(source);
        if (output.kind === 'float') {
          const requiredPrecision = input.kind === 'float'
            ? input.precision
            : Math.ceil(Math.log2(Math.max(Math.abs(input.min), Math.abs(input.max)) + 1));
          assert.ok(output.precision >= requiredPrecision, promoted + ' must cover ' + source);
        } else {
          assert.equal(input.kind, 'integer');
          assert.ok(output.min <= input.min && output.max >= input.max, promoted + ' must cover ' + source);
        }
      }
    }
  }
});

test('storage, NDArray and columns expose consistent memory-domain and ownership metadata', () => {
  const buffer = new SharedArrayBuffer(16);
  const storage = new NumericStorage(buffer, { dtype: 'float32' });
  const array = new NDArray(storage, [4]);
  const column = Column.fromNDArray(array);
  assert.equal(storage.memoryDomain, 'shared');
  assert.equal(array.memoryDomain, 'shared');
  assert.equal(column.memoryDomain, 'shared');
  assert.equal(storage.ownership, 'shared');
  assert.equal(array.ownership, 'shared');
  assert.equal(column.ownership, 'shared');
  assert.equal(storage.contiguous, true);
  assert.equal(storage.alignment, true);
  assert.equal(array.alignment, true);
  assert.equal(array.isContiguous(), true);
  const ordinary = new NumericStorage(new Float64Array([1]));
  assert.equal(ordinary.memoryDomain, 'host');
  assert.equal(ordinary.ownership, 'borrowed');
  const owned = NumericStorage.allocate(2, { dtype: 'int32' });
  assert.equal(new NumericStorage(owned).ownership, 'owned');
  assert.equal(new NumericStorage(owned, { copy: true }).ownership, 'owned');
});

test('NumericStorage honors copy for raw buffers and reports ownership accurately', () => {
  const source = new ArrayBuffer(8);
  new Float64Array(source)[0] = 4;
  const borrowed = new NumericStorage(source, { dtype: 'float64' });
  const copied = new NumericStorage(source, { dtype: 'float64', copy: true });
  assert.equal(borrowed.buffer, source);
  assert.notEqual(copied.buffer, source);
  assert.equal(borrowed.ownership, 'borrowed');
  assert.equal(copied.ownership, 'owned');
  assert.equal(copied.data[0], 4);
});

test('NumericStorage validates explicit lengths, byte offsets and ownership values', () => {
  for (const Storage of [NumericStorage, commonjsStorage.NumericStorage]) {
    assert.throws(() => Storage.allocate(NaN), RangeError);
    assert.throws(() => Storage.allocate(null), RangeError);
    assert.throws(() => Storage.allocate(undefined), RangeError);
    assert.throws(() => new Storage(null, { dtype: 'float32', length: NaN }), RangeError);
    assert.throws(() => new Storage(new ArrayBuffer(8), { dtype: 'float32', byteOffset: NaN, length: 1 }), RangeError);
    assert.throws(() => new Storage(new ArrayBuffer(8), { dtype: 'float32', byteOffset: null, length: 1 }), RangeError);
    assert.throws(() => new Storage(new Float32Array([1]), { ownership: '' }), TypeError);
    assert.throws(() => Storage.allocate(1, { ownership: null }), TypeError);
  }
});

test('NumericStorage accepts genuine cross-realm ArrayBuffer and SharedArrayBuffer inputs', () => {
  const foreignBuffer = runInNewContext('(() => { const buffer = new ArrayBuffer(4); new Int32Array(buffer)[0] = 37; return buffer; })()');
  assert.equal(foreignBuffer instanceof ArrayBuffer, false);
  for (const Storage of [NumericStorage, commonjsStorage.NumericStorage]) {
    const ordinary = new Storage(foreignBuffer, { dtype: 'int32' });
    assert.equal(ordinary.memoryDomain, 'host');
    assert.equal(ordinary.ownership, 'borrowed');
    assert.equal(ordinary.data[0], 37);
  }
  if (typeof SharedArrayBuffer === 'function') {
    const foreignShared = runInNewContext('(() => { const buffer = new SharedArrayBuffer(4); new Int32Array(buffer)[0] = 41; return buffer; })()');
    for (const Storage of [NumericStorage, commonjsStorage.NumericStorage]) {
      const shared = new Storage(foreignShared, { dtype: 'int32' });
      assert.equal(shared.memoryDomain, 'shared');
      assert.equal(shared.ownership, 'shared');
      assert.equal(shared.data[0], 41);
    }
  }
});

test('zero-copy transferable storage detaches ArrayBuffer aliases and preserves shared memory', () => {
  const backing = new Float32Array([10, 20, 30, 40]);
  const storage = new NumericStorage(backing.subarray(1, 3));
  const transfer = storage.toTransferable({ copy: false });
  assert.equal(transfer.descriptor.buffer, backing.buffer);
  assert.equal(transfer.descriptor.byteOffset, Float32Array.BYTES_PER_ELEMENT);
  assert.deepEqual(transfer.transferList, [backing.buffer]);
  const received = structuredClone(transfer.descriptor, { transfer: transfer.transferList });
  assert.equal(storage.length, 0);
  assert.equal(backing.length, 0);
  const restored = NumericStorage.fromTransferable(received);
  assert.deepEqual(Array.from(restored.data), [20, 30]);
  assert.equal(restored.ownership, 'borrowed');

  if (typeof SharedArrayBuffer === 'function') {
    const sharedBuffer = new SharedArrayBuffer(4);
    new Int32Array(sharedBuffer)[0] = 7;
    const shared = new NumericStorage(sharedBuffer, { dtype: 'int32' });
    const sharedTransfer = shared.toTransferable({ copy: false });
    assert.equal(sharedTransfer.descriptor.buffer, sharedBuffer);
    assert.deepEqual(sharedTransfer.transferList, []);
    const sharedRestored = NumericStorage.fromTransferable(sharedTransfer.descriptor);
    sharedRestored.data[0] = 9;
    assert.equal(shared.data[0], 9);
    assert.equal(sharedRestored.ownership, 'shared');
  }
});

test('NumericStorage wraps typed arrays without copying and clones explicitly',()=>{
 const source=new Float32Array([1,2,3]),storage=new NumericStorage(source);
 assert.equal(storage.data,source);
 const copy=storage.clone(); assert.notEqual(copy.data,source); copy.data[0]=8; assert.equal(source[0],1);
});
test('NumericStorage transferable descriptor round-trips safely',()=>{
 const storage=new NumericStorage(new Uint16Array([5,6,7]));
 const {descriptor,transferList}=storage.toTransferable();
 assert.equal(transferList.length,1); assert.notEqual(descriptor.buffer,storage.buffer);
 assert.deepEqual(Array.from(NumericStorage.fromTransferable(descriptor).data),[5,6,7]);
});
test('Column distinguishes null from NaN and shares nullable mask on slices',()=>{
 const column=Column.from([1,null,NaN,4],{dtype:'float32',name:'sample'});
 assert.equal(column.nullCount,1); assert.equal(column.get(1),null); assert.ok(Number.isNaN(column.get(2)));
 const slice=column.slice(1,4,2); assert.deepEqual(slice.toArray(),[null,4]); slice.set(0,2); assert.equal(column.get(1),2);
});
test('Column and NDArray share one backing NumericStorage',()=>{
 const array=NDArray.from([2,3,4],[3],{dtype:'float32'}),column=Column.fromNDArray(array);
 assert.equal(column.storage,array.storage); column.set(1,10); assert.equal(array.get(1),10);
 assert.equal(column.toNDArray().storage,array.storage);
});
test('Column null conversion requires an explicit fill policy',()=>{
 const column=Column.from([1,null,3]); assert.throws(()=>column.toNDArray(),/contains nulls/);
 assert.deepEqual(column.toNDArray({nulls:'zero',fillValue:-1}).toArray(),[1,-1,3]);
});

test('NDArray preserves read-only storage guarantees across views',()=>{
 const storage=new NumericStorage(new Float64Array([1,2]),{readonly:true});
 const array=new NDArray(storage,[2]);
 assert.equal(array.readonly,true);
 assert.throws(()=>array.set(9,0),/read-only/);
 assert.equal(array.transpose().readonly,true);
 assert.throws(()=>array.transpose().set(9,0),/read-only/);
});

test('NumericStorage copies an existing storage without changing its dtype',()=>{
 const source=new NumericStorage(new Float32Array([1.5,2.5]));
 const copy=NumericStorage.from(source,{copy:true});
 assert.equal(copy.dtype,'float32');
 assert.notEqual(copy.data,source.data);
 assert.deepEqual(Array.from(copy.data),[1.5,2.5]);
});


test('NDArray maps and reduces logical view elements in iteration order',()=>{
 const source=NDArray.from([1,2,3,4,5,6],[2,3]);
 const transposed=source.transpose();
 assert.deepEqual(transposed.map(value=>value*2).toArray(),[[2,8],[4,10],[6,12]]);
 assert.equal(transposed.sum(),21);
 assert.equal(transposed.mean(),3.5);
 assert.equal(transposed.min(),1);
 assert.equal(transposed.max(),6);
 assert.equal(transposed.reduce((a,b)=>a+b,10),31);
});

test('NDArray arithmetic broadcasts scalars and trailing dimensions',()=>{
 const matrix=NDArray.from([1,2,3,4,5,6],[2,3]);
 const row=NDArray.from([10,20,30],[3]);
 assert.deepEqual(matrix.add(row).toArray(),[[11,22,33],[14,25,36]]);
 assert.deepEqual(matrix.subtract(1).toArray(),[[0,1,2],[3,4,5]]);
 assert.deepEqual(matrix.multiply(2).toArray(),[[2,4,6],[8,10,12]]);
 assert.deepEqual(matrix.divide(2).toArray(),[[0.5,1,1.5],[2,2.5,3]]);
 assert.throws(()=>matrix.add(NDArray.from([1,2],[2])),/broadcast-compatible/);
});


test('NDArray broadcasts scalar and zero-sized dimensions',()=>{
 const scalar=NDArray.from([2],[]);
 assert.deepEqual(scalar.add(NDArray.from([1,3],[2])).toArray(),[3,5]);
 const empty=NDArray.zeros([0,3]);
 assert.deepEqual(empty.add(NDArray.from([1,2,3],[3])).toArray(),[]);
 assert.equal(empty.sum(),0);
 assert.ok(Number.isNaN(empty.mean()));
 assert.ok(Number.isNaN(empty.min()));
 assert.ok(Number.isNaN(empty.max()));
});


function registerTableSuite(label, Table, Column) {
test(label + ': Table builds a named columnar schema from rows and columns',()=>{
 const table=Table.fromRows([
  {x:1,y:10},{x:2,y:null},{x:3,y:30}
 ],{dtypes:{x:'int32',y:'float32'}});
 assert.deepEqual(table.names,['x','y']);
 assert.equal(table.rowCount,3);
 assert.equal(table.columnCount,2);
 assert.deepEqual(table.row(1),{x:2,y:null});
 assert.equal(table.get(-1,'x'),3);
 assert.equal(table.column('y').dtype,'float32');
 const fromColumns=Table.fromColumns({x:[4,5],y:[40,50]});
 assert.deepEqual(fromColumns.toRows(),[{x:4,y:40},{x:5,y:50}]);
});

test(label + ': Table projections, slices and column additions preserve shared views',()=>{
 const source=Column.from([1,2,3,4],{name:'x'});
 const table=Table.fromColumns({x:source,y:[10,20,30,40]});
 const projected=table.select(['x']);
 assert.equal(projected.column('x').storage,source.storage);
 const sliced=table.slice(1,4,2);
 assert.deepEqual(sliced.toRows(),[{x:2,y:20},{x:4,y:40}]);
 sliced.column('x').set(0,22);
 assert.equal(source.get(1),22);
 const extended=table.withColumn('z',[100,200,300,400]);
 assert.deepEqual(extended.names,['x','y','z']);
 assert.equal(extended.get(2,'z'),300);
 assert.deepEqual(extended.drop('y').names,['x','z']);
 assert.deepEqual(extended.rename({z:'score'}).names,['x','y','score']);
});

test(label + ': Table filters rows and preserves empty-table schema',()=>{
 const table=Table.fromRows([{x:1,y:null},{x:2,y:20},{x:3,y:30}]);
 const filtered=table.filter((row)=>row.x>1);
 assert.deepEqual(filtered.toRows(),[{x:2,y:20},{x:3,y:30}]);
 const empty=table.filter(()=>false);
 assert.equal(empty.rowCount,0);
 assert.deepEqual(empty.names,['x','y']);
 assert.deepEqual(empty.column('x').toArray(),[]);
});

test(label + ': Table JSON round-trip and schema validation',()=>{
 const table=Table.fromRows([{x:1,y:null},{x:2,y:3}]);
 const restored=Table.fromJSON(table.toJSON());
 assert.deepEqual(restored.toRows(),table.toRows());
 assert.throws(()=>Table.fromRows([{x:1},{y:2}]),/same columns/);
 assert.throws(()=>Table.fromColumns({x:[1,2],y:[3]}),/same length/);
 assert.throws(()=>table.column('missing'),/unknown column/);
});


test(label + ': Table preserves row counts for empty schemas',()=>{
 const table=Table.fromRows([{},{}]);
 assert.equal(table.rowCount,2);
 assert.equal(table.columnCount,0);
 assert.deepEqual(table.toRows(),[{},{}]);
});


test(label + ': Table grouping and distinct keep null, missing and NaN distinct; joins do not match nullish keys', () => {
  const category = value => value === null ? 'null' : value === undefined ? 'missing' : Number.isNaN(value) ? 'nan' : value;
  const table = Table.fromRows([
    { key: null }, { key: undefined }, { key: NaN },
    { key: null }, { key: undefined }, { key: NaN }
  ], { dtypes: { key: 'float64' } });
  assert.deepEqual(table.groupBy('key').map(group => category(group.key)), ['null', 'missing', 'nan']);
  assert.deepEqual(table.distinct('key').column('key').toArray().map(category), ['null', 'missing', 'nan']);

  const left = Table.fromRows([
    { id: null, left: 'null-left' },
    { id: undefined, left: 'missing-left' },
    { id: NaN, left: 'nan-left' }
  ], { dtypes: { id: 'float64' } });
  const right = Table.fromRows([
    { id: null, right: 'null-right' },
    { id: undefined, right: 'missing-right' },
    { id: NaN, right: 'nan-right' }
  ], { dtypes: { id: 'float64' } });
  const inner = left.join(right, { on: 'id' });
  assert.equal(inner.rowCount, 1);
  assert.ok(Number.isNaN(inner.get(0, 'id')));
});

test(label + ': Table aggregation counts NaN as valid and propagates it through numeric reductions', () => {
  const table = Table.fromRows([
    { value: null }, { value: undefined }, { value: NaN }, { value: 2 }
  ], { dtypes: { value: 'float64' } });
  const row = table.aggregate({
    count: { column: 'value', op: 'count' },
    sum: { column: 'value', op: 'sum' },
    mean: { column: 'value', op: 'mean' },
    min: { column: 'value', op: 'min' },
    max: { column: 'value', op: 'max' }
  }).toRows()[0];
  assert.equal(row.count, 2);
  for (const key of ['sum', 'mean', 'min', 'max']) assert.ok(Number.isNaN(row[key]), key);
});

test(label + ': Table CSV is a lossy text projection for nullish and numeric values', () => {
  const table = Table.fromRows([
    { value: null, kind: 'null' },
    { value: undefined, kind: 'missing' },
    { value: '', kind: 'empty' },
    { value: NaN, kind: 'nan' }
  ]);
  const restored = Table.fromCSV(table.toCSV());
  assert.equal(restored.rowCount, 4);
  assert.deepEqual(restored.column('value').toArray(), [null, null, null, 'NaN']);
});

test(label + ': Table JSON round-trips mixed primitive null, missing and non-finite values', () => {
  const date = new Date('2024-01-02T03:04:05.000Z');
  const table = Table.fromRows([
    { value: 'text' }, { value: null }, { value: undefined }, { value: NaN },
    { value: Infinity }, { value: 42n }, { value: date }
  ]);
  const restored = Table.fromJSON(JSON.parse(JSON.stringify(table.toJSON())));
  const values = restored.column('value').toArray();
  assert.deepEqual(values.slice(0, 3), ['text', null, undefined]);
  assert.ok(Number.isNaN(values[3]));
  assert.equal(values[4], Infinity);
  assert.equal(values[5], 42n);
  assert.equal(values[6].toISOString(), date.toISOString());
});

test(label + ': Table sorting treats null and missing as stable nullish values and orders NaN consistently', () => {
 const table = Table.fromRows([
  { key: undefined, id: 'missing-a' },
  { key: 2, id: 'two' },
  { key: NaN, id: 'nan-a' },
  { key: null, id: 'null' },
  { key: 1, id: 'one' },
  { key: NaN, id: 'nan-b' },
  { key: undefined, id: 'missing-b' }
 ], { dtypes: { key: 'float64' } });
 const sorted = table.sortBy('key');
 assert.deepEqual(sorted.column('id').toArray(), ['one', 'two', 'nan-a', 'nan-b', 'missing-a', 'null', 'missing-b']);
 const nullFirst = table.sortBy({ column: 'key', nulls: 'first' });
 assert.deepEqual(nullFirst.column('id').toArray(), ['missing-a', 'null', 'missing-b', 'one', 'two', 'nan-a', 'nan-b']);
});
 
test(label + ': Table grouping, null-aware aggregation, sorting and distinct preserve order',()=>{
 const table=Table.fromRows([{team:1,score:10},{team:2,score:null},{team:1,score:30},{team:2,score:20}]);
 assert.deepEqual(table.groupBy('team').map(group=>group.key),[1,2]);
 assert.deepEqual(table.aggregate({total:{column:'score',op:'sum'},count:{column:'score',op:'count'}},{by:'team'}).toRows(),[
  {team:1,total:40,count:2},{team:2,total:20,count:1}
 ]);
 assert.deepEqual(table.sortBy([{column:'score',direction:'desc'}]).column('score').toArray(),[30,20,10,null]);
 assert.deepEqual(table.distinct('team').column('team').toArray(),[1,2]);
});

test(label + ': Table aggregation treats missing values as absent and supports BigInt sums/min/max', () => {
 const table = Table.fromRows([
  { group: 'a', value: 10 },
  { group: 'a', value: undefined },
  { group: 'a', value: null },
  { group: 'a', value: 30 },
  { group: 'b', value: undefined }
 ], { dtypes: { value: 'float64' } });
 const result = table.aggregate({
  total: { column: 'value', op: 'sum' },
  count: { column: 'value', op: 'count' },
  mean: { column: 'value', op: 'mean' },
  min: { column: 'value', op: 'min' },
  max: { column: 'value', op: 'max' }
 }, { by: 'group' }).toRows();
 assert.deepEqual(result, [
  { group: 'a', total: 40, count: 2, mean: 20, min: 10, max: 30 },
  { group: 'b', total: 0, count: 0, mean: null, min: null, max: null }
 ]);
 const bigints = Table.fromRows([{ value: 9007199254740993n }, { value: 7n }, { value: null }]);
 const big = bigints.aggregate({
  total: { column: 'value', op: 'sum' },
  min: { column: 'value', op: 'min' },
  max: { column: 'value', op: 'max' },
  count: { column: 'value', op: 'count' }
 }).toRows()[0];
 assert.equal(big.total, 9007199254741000n);
 assert.equal(big.min, 7n);
 assert.equal(big.max, 9007199254740993n);
 assert.equal(big.count, 2);
 assert.throws(() => bigints.aggregate({ mean: { column: 'value', op: 'mean' } }), /does not support bigint/);
 const nanTable = Table.fromRows([{ value: 1 }, { value: NaN }]);
 assert.ok(Number.isNaN(nanTable.aggregate({ min: { column: 'value', op: 'min' } }).toRows()[0].min));
 assert.ok(Number.isNaN(nanTable.aggregate({ max: { column: 'value', op: 'max' } }).toRows()[0].max));
});
 
test(label + ': Table joins support inner, left and full outer matching with duplicate keys',()=>{
 const left=Table.fromRows([{id:1,a:10},{id:2,a:20},{id:2,a:21}]);
 const right=Table.fromRows([{id:2,b:200},{id:3,b:300}]);
 assert.deepEqual(left.join(right,{on:'id'}).toRows(),[{id:2,a:20,b:200},{id:2,a:21,b:200}]);
 assert.deepEqual(left.join(right,{on:'id',how:'left'}).toRows(),[{id:1,a:10,b:null},{id:2,a:20,b:200},{id:2,a:21,b:200}]);
 assert.deepEqual(left.join(right,{on:'id',how:'full'}).toRows(),[{id:1,a:10,b:null},{id:2,a:20,b:200},{id:2,a:21,b:200},{id:3,a:null,b:300}]);
});


test(label + ': Table joins preserve source indexes across duplicate matches and outer rows',()=>{
 const left=Table.fromRows([
  {id:1,a:10},{id:2,a:20},{id:2,a:21},{id:4,a:40}
 ],{index:['left-1','left-2','left-2','left-4'].map(String)});
 const right=Table.fromRows([
  {id:2,b:200},{id:2,b:201},{id:3,b:300}
 ],{index:['right-2a','right-2b','right-3'],});
 const inner=left.join(right,{on:'id'});
 assert.deepEqual(inner.index.toArray(),['left-2','left-2','left-2','left-2']);
 assert.deepEqual(inner.index.name,null);
 const full=left.join(right,{on:'id',how:'full'});
 assert.deepEqual(full.index.toArray(),['left-1','left-2','left-2','left-2','left-2','left-4','right-3']);
 assert.deepEqual(full.toRows(),[
  {id:1,a:10,b:null},
  {id:2,a:20,b:200},{id:2,a:20,b:201},
  {id:2,a:21,b:200},{id:2,a:21,b:201},
  {id:4,a:40,b:null},
  {id:3,a:null,b:300}
 ]);
 const rightJoin=left.join(right,{on:'id',how:'right'});
 assert.deepEqual(rightJoin.index.toArray(),['left-2','left-2','left-2','left-2','right-3']);
 assert.equal(rightJoin.rowCount,5);
 const namedLeft=Table.fromRows([{id:1,a:1}],{index:new TableIndex(['L'],{name:'left-key'})});
 const namedRight=Table.fromRows([{id:2,b:2}],{index:new TableIndex(['R'],{name:'right-key'})});
 const fallback=Table.fromRows([{id:2,b:2}],{index:new TableIndex(['R'],{name:'right-key'})});
 assert.equal(namedLeft.join(fallback,{on:'id',how:'full'}).index.name,'left-key');
 assert.deepEqual(namedLeft.join(fallback,{on:'id',how:'full'}).index.toArray(),['L','R']);
 const unnamedLeft=Table.fromRows([{id:1,a:1}]);
 assert.equal(unnamedLeft.join(namedRight,{on:'id',how:'full'}).index.name,'right-key');
 const empty=left.join(right,{on:'id',how:'inner'}).filter(()=>false);
 assert.deepEqual(empty.index.toArray(),[]);
});
 
test(label + ': Table joins never match missing keys and preserve them in outer joins', () => {
 const left = Table.fromRows([{ id: undefined, left: 'missing-left' }]);
 const right = Table.fromRows([{ id: undefined, right: 'missing-right' }]);
 const inner = left.join(right, { on: 'id' });
 assert.equal(inner.rowCount, 0);
 const full = left.join(right, { on: 'id', how: 'full' });
 assert.equal(full.rowCount, 2);
 assert.deepEqual(full.toRows(), [
  { id: undefined, left: 'missing-left', right: null },
  { id: undefined, left: null, right: 'missing-right' }
 ]);
});
 
test(label + ': Table joins support bigint keys without JSON serialization errors', () => {
 const left = Table.fromRows([{ id: 9007199254740993n, left: 'L' }]);
 const right = Table.fromRows([{ id: 9007199254740993n, right: 'R' }]);
 const joined = left.join(right, { on: 'id' });
 assert.equal(joined.rowCount, 1);
 assert.deepEqual(joined.toRows(), [{ id: 9007199254740993n, left: 'L', right: 'R' }]);
});
 
test(label + ': Table supports composite groups, null keys and right joins',()=>{
 const table=Table.fromRows([{a:1,b:2,v:10},{a:1,b:3,v:20},{a:null,b:2,v:30},{a:1,b:2,v:40}]);
 const groups=table.groupBy(['a','b']);
 assert.equal(groups.length,3);
 assert.deepEqual(groups[0].key,[1,2]);
 assert.deepEqual(groups[0].table.column('v').toArray(),[10,40]);
 const right=Table.fromRows([{a:1,b:2,w:5},{a:4,b:5,w:6}]);
 assert.deepEqual(table.join(right,{on:['a','b'],how:'right'}).toRows(),[
  {a:1,b:2,v:10,w:5},{a:1,b:2,v:40,w:5},{a:4,b:5,v:null,w:6}
 ]);
});


test(label + ': Table supports mixed primitive columns, metadata, CSV and Arrow data interchange',()=>{
 const table=Table.fromRows([{name:'Ada',active:true,score:10},{name:'Lin',active:false,score:null}]);
 assert.deepEqual(table.toRows(),[{name:'Ada',active:true,score:10},{name:'Lin',active:false,score:null}]);
 assert.equal(table.column('name').dtype,'string');
 assert.equal(table.column('active').dtype,'boolean');
 const restored=Table.fromJSON(table.toJSON());
 assert.deepEqual(restored.toRows(),table.toRows());
 const csv=table.toCSV();
 assert.deepEqual(Table.fromCSV(csv).toRows(),[{name:'Ada',active:'true',score:'10'},{name:'Lin',active:'false',score:null}]);
 assert.equal(table.toArrowData().format,'crossjs.arrow-data');
 assert.equal(table.toArrowData().rowCount,2);
});

}

registerTableSuite('ESM', Table, Column);
registerTableSuite('CJS', commonjsTable, commonjsColumn);


test('CommonJS NDArray validates shapes, dtypes, strides and indexes',()=>{
 const A=commonjsNDArray;
 assert.throws(()=>A.from([1,2]),/shape is required/);
 assert.throws(()=>A.from([1,2],[3]),/backing storage/);
 assert.throws(()=>A.zeros([-1]),/non-negative/);
 assert.throws(()=>A.zeros([Number.MAX_SAFE_INTEGER,2]),/safe integer/);
 assert.throws(()=>A.from([1],[1],{dtype:'complex64'}),/unsupported dtype/);
 const a=A.from([1,2,3,4],[2,2]);
 assert.throws(()=>a.get(0),/expected 2 indices/);
 assert.throws(()=>a.get(2,0),/index out of range/);
 assert.throws(()=>a.set(5,0.5,0),/integers/);
 assert.throws(()=>a.view([3]),/preserve/);
 assert.throws(()=>a.transpose([0,0]),/permutation/);
 assert.throws(()=>a.slice(2),/axis out of range/);
 assert.throws(()=>a.slice(0,0,2,0),/step must be a non-zero integer/);
});

test('CommonJS NDArray views preserve offsets, strides, read-only and copy semantics',()=>{
 const A=commonjsNDArray;
 const a=A.from([0,1,2,3,4,5],[2,3]);
 assert.deepEqual(a.transpose().toArray(),[[0,3],[1,4],[2,5]]);
 assert.deepEqual(a.transpose([1,0]).copy().reshape([6]).toArray(),[0,3,1,4,2,5]);
 const sliced=a.slice(1,0,3,2);
 assert.deepEqual(sliced.toArray(),[[0,2],[3,5]]);
 assert.equal(sliced.storage,a.storage);
 assert.throws(()=>a.transpose().reshape([6]),/contiguous/);
 assert.deepEqual(a.transpose().copy().toArray(),[[0,3],[1,4],[2,5]]);
 const broadcast=A.from([7],[1]).broadcastTo([2,3]);
 assert.deepEqual(broadcast.toArray(),[[7,7,7],[7,7,7]]);
 assert.throws(()=>broadcast.set(8,0,0),/read-only/);
 assert.throws(()=>a.broadcastTo([2]),/lower rank/);
 assert.throws(()=>a.broadcastTo([2,4]),/broadcast-compatible/);
});

test('CommonJS NDArray maps, reduces and broadcasts arithmetic operands',()=>{
 const A=commonjsNDArray;
 const a=A.from([1,2,3,4,5,6],[2,3]);
 assert.deepEqual(a.map((v,i)=>v+i).toArray(),[[1,3,5],[7,9,11]]);
 assert.equal(a.reduce((x,y)=>x+y),21);
 assert.equal(a.reduce((x,y)=>x+y,10),31);
 assert.throws(()=>a.map(null),/callback/);
 assert.throws(()=>a.reduce(null,0),/callback/);
 assert.throws(()=>A.zeros([0]).reduce((x,y)=>x+y),/empty array/);
 assert.deepEqual(a.add(2).toArray(),[[3,4,5],[6,7,8]]);
 assert.deepEqual(a.add(A.from([10,20,30],[3])).toArray(),[[11,22,33],[14,25,36]]);
 assert.deepEqual(a.subtract(1).toArray(),[[0,1,2],[3,4,5]]);
 assert.deepEqual(a.multiply(2).toArray(),[[2,4,6],[8,10,12]]);
 assert.deepEqual(a.divide(2).toArray(),[[0.5,1,1.5],[2,2.5,3]]);
 assert.throws(()=>a.add('2'),/operand/);
 assert.throws(()=>a.add(A.from([1,2],[2])),/broadcast-compatible/);
});

test('CommonJS NDArray performs scalar and axis reductions including empty axes',()=>{
 const A=commonjsNDArray;
 const a=A.from([1,2,3,4,5,6],[2,3]);
 assert.equal(a.sum(),21);
 assert.deepEqual(a.sum(0).toArray(),[5,7,9]);
 assert.deepEqual(a.sum(1).toArray(),[6,15]);
 assert.deepEqual(a.sum(1,{keepdims:true}).toArray(),[[6],[15]]);
 assert.deepEqual(a.mean(0).toArray(),[2.5,3.5,4.5]);
 assert.deepEqual(a.min(1).toArray(),[1,4]);
 assert.deepEqual(a.max(1).toArray(),[3,6]);
 assert.throws(()=>a.sum(2),/axis out of range/);
 const empty=A.zeros([2,0]);
 assert.deepEqual(empty.sum(1).toArray(),[0,0]);
 assert.ok(Number.isNaN(empty.mean(1).get(0)));
 assert.deepEqual(empty.min(1,{emptyValue:99}).toArray(),[99,99]);
});

test('CommonJS NDArray matrix multiplication validates rank and dimensions',()=>{
 const A=commonjsNDArray;
 const left=A.from([1,2,3,4,5,6],[2,3]);
 const right=A.from([7,8,9,10,11,12],[3,2]);
 assert.deepEqual(left.matmul(right).toArray(),[[58,64],[139,154]]);
 assert.throws(()=>left.matmul(A.from([1,2],[2])),/rank-2/);
 assert.throws(()=>left.matmul(A.from([1,2,3,4],[2,2])),/do not align/);
 assert.deepEqual(A.from([4],[]).toArray(),4);
});


test('Arrow buffer tables preserve primitive schemas, nulls and UTF-8 values in ESM and CJS', () => {
  for (const [label, T] of [['ESM', Table], ['CJS', commonjsTable]]) {
    const source = T.fromRows([
      { id: 7, name: 'Ada 🧮', active: true, score: NaN, when: new Date('2024-01-02T03:04:05.000Z'), big: -9n },
      { id: null, name: null, active: null, score: null, when: null, big: null },
      { id: 9, name: 'Zoë', active: false, score: 2.5, when: new Date('2025-06-07T08:09:10.000Z'), big: 12n }
    ], { dtypes: { id: 'int32' } });
    const arrow = source.toArrowBuffers();
    assert.equal(arrow.format, 'crossjs.arrow-buffer-table', label);
    assert.equal(arrow.version, 1, label);
    assert.equal(arrow.rowCount, 3, label);
    assert.deepEqual(arrow.schema.fields.map(field => field.name), ['id', 'name', 'active', 'score', 'when', 'big'], label);
    assert.deepEqual(arrow.schema.fields.map(field => field.type.name), ['int', 'utf8', 'bool', 'floatingpoint', 'timestamp', 'int'], label);
    assert.equal(arrow.columns[0].nullCount, 1, label);
    assert.equal(arrow.columns[1].nullCount, 1, label);
    assert.equal(arrow.columns[2].nullCount, 1, label);
    assert.equal(arrow.columns[3].nullCount, 1, label);
    assert.equal(arrow.columns[4].nullCount, 1, label);
    assert.equal(arrow.columns[5].nullCount, 1, label);
    const restored = T.fromArrowBuffers(arrow);
    assert.deepEqual(restored.column('id').toArray(), [7, null, 9], label);
    assert.deepEqual(restored.column('name').toArray(), ['Ada 🧮', null, 'Zoë'], label);
    assert.deepEqual(restored.column('active').toArray(), [true, null, false], label);
    assert.ok(Number.isNaN(restored.get(0, 'score')), label);
    assert.equal(restored.get(1, 'score'), null, label);
    assert.deepEqual(restored.column('when').toArray().map(value => value?.toISOString() ?? null), [
      '2024-01-02T03:04:05.000Z', null, '2025-06-07T08:09:10.000Z'
    ], label);
    assert.deepEqual(restored.column('big').toArray(), [-9n, null, 12n], label);
  }
});

test('Date ValueColumn values are valid snapshots across construction, get and toArray in ESM and CJS', () => {
  for (const T of [Table, commonjsTable]) {
    const expected = new Date('2024-01-02T03:04:05.000Z').getTime();
    const input = new Date(expected);
    const table = T.fromRows([{ when: input }]);
    input.setTime(0);
    assert.equal(table.column('when').dtype, 'date');
    assert.equal(table.get(0, 'when').getTime(), expected);

    const returned = table.get(0, 'when');
    returned.setTime(1);
    assert.equal(table.get(0, 'when').getTime(), expected);

    const values = table.column('when').toArray();
    values[0].setTime(2);
    assert.equal(table.get(0, 'when').getTime(), expected);

    assert.throws(() => T.fromRows([{ when: new Date(NaN) }]), /Date column values must be valid/);
    assert.throws(() => table.column('when').set(0, new Date(NaN)), /Date column values must be valid/);

    const foreignDate = runInNewContext("new Date('2024-01-02T03:04:05.000Z')");
    const foreignTable = T.fromRows([{ when: foreignDate }]);
    assert.equal(foreignTable.column('when').dtype, 'date');
    assert.equal(foreignTable.get(0, 'when').getTime(), expected);
  }
});

test('Arrow timestamps preserve JavaScript Date boundaries and reject unsupported precision or timezone in ESM and CJS', () => {
  const minimum = new Date(-8640000000000000);
  const maximum = new Date(8640000000000000);
  for (const [label, T] of [['ESM', Table], ['CJS', commonjsTable]]) {
    const source = T.fromRows([
      { when: minimum }, { when: null }, { when: maximum }
    ]);
    const descriptor = source.toArrowBuffers();
    assert.deepEqual(descriptor.schema.fields[0].type, {
      name: 'timestamp', unit: 'MILLISECOND', timezone: null
    }, label);
    const restored = T.fromArrowBuffers(descriptor).column('when').toArray();
    assert.deepEqual(restored.map(value => value?.getTime() ?? null), [
      -8640000000000000, null, 8640000000000000
    ], label);

    const make = type => ({
      format: 'crossjs.arrow-buffer-table', version: 1, rowCount: 1,
      schema: { fields: [{ name: 'when', nullable: false, type }] },
      columns: [{
        name: 'when', length: 1, offset: 0, nullCount: 0,
        buffers: [null, new Uint8Array(new BigInt64Array([0n]).buffer)]
      }]
    });
    assert.throws(() => T.fromArrowBuffers(make({
      name: 'timestamp', unit: 'MICROSECOND', timezone: null
    })), /only timezone-naive millisecond Arrow timestamps are supported/, label);
    assert.throws(() => T.fromArrowBuffers(make({
      name: 'timestamp', unit: 'MILLISECOND', timezone: 'UTC'
    })), /only timezone-naive millisecond Arrow timestamps are supported/, label);
  }
});

test('Arrow timestamps reject values outside the JavaScript Date range in ESM and CJS', () => {
  const descriptor = {
    format: 'crossjs.arrow-buffer-table', version: 1, rowCount: 1,
    schema: { fields: [{
      name: 'when', nullable: false,
      type: { name: 'timestamp', unit: 'MILLISECOND', timezone: null }
    }] },
    columns: [{
      name: 'when', length: 1, offset: 0, nullCount: 0,
      buffers: [null, new Uint8Array(new BigInt64Array([8640000000000001n]).buffer)]
    }]
  };
  for (const [label, T] of [['ESM', Table], ['CJS', commonjsTable]]) {
    assert.throws(() => T.fromArrowBuffers(descriptor), /Arrow timestamp is outside the JavaScript Date range/, label);
  }
});

test('Arrow buffer export borrows contiguous numeric storage and materializes strided or copied data', () => {
  const source = Column.from([10, 20, 30, 40], { dtype: 'int32', name: 'value' });
  const table = Table.fromColumns({ value: source });
  const borrowed = table.toArrowBuffers();
  assert.equal(borrowed.columns[0].copyBehavior, 'borrowed-view');
  assert.equal(borrowed.columns[0].buffers[1].buffer, source.storage.buffer);
  const copied = table.toArrowBuffers({ copy: true });
  assert.equal(copied.columns[0].copyBehavior, 'materialized');
  assert.notEqual(copied.columns[0].buffers[1].buffer, source.storage.buffer);
  const strided = Table.fromColumns({ value: source.slice(0, 4, 2) }).toArrowBuffers();
  assert.equal(strided.columns[0].copyBehavior, 'materialized');
  assert.deepEqual(Array.from(new Int32Array(strided.columns[0].buffers[1].buffer)), [10, 30]);
});

test('Arrow buffer import supports array offsets and copies on request', () => {
  const values = new Int32Array([90, 1, 2, 3, 80]);
  const validity = new Uint8Array([0b00001010]);
  const descriptor = {
    format: 'crossjs.arrow-buffer-table', version: 1, rowCount: 3,
    schema: { fields: [{ name: 'v', nullable: true, type: { name: 'int', bitWidth: 32, signed: true } }] },
    columns: [{ name: 'v', length: 3, offset: 1, nullCount: 1, buffers: [validity, new Uint8Array(values.buffer)] }]
  };
  const borrowed = Table.fromArrowBuffers(descriptor);
  assert.deepEqual(borrowed.column('v').toArray(), [1, null, 3]);
  assert.equal(borrowed.column('v').storage.buffer, values.buffer);
  const copied = Table.fromArrowBuffers(descriptor, { copy: true });
  assert.notEqual(copied.column('v').storage.buffer, values.buffer);
});

test('Arrow buffer import rejects malformed descriptors, validity and offsets', () => {
  assert.throws(() => Table.fromArrowBuffers({ format: 'crossjs.arrow-data', version: 1 }), /invalid Arrow buffer-table/);
  const base = {
    format: 'crossjs.arrow-buffer-table', version: 1, rowCount: 1,
    schema: { fields: [{ name: 'v', nullable: true, type: { name: 'int', bitWidth: 32, signed: true } }] },
    columns: [{ name: 'v', length: 1, offset: 0, nullCount: 0, buffers: [new Uint8Array(0), new Uint8Array(4)] }]
  };
  assert.throws(() => Table.fromArrowBuffers(base), /validity bitmap is too short/);
  const badCount = structuredClone(base);
  badCount.columns[0].buffers[0] = null;
  badCount.columns[0].nullCount = 1;
  assert.throws(() => Table.fromArrowBuffers(badCount), /nullCount does not match/);
  const badLength = structuredClone(base);
  badLength.columns[0].length = 2;
  assert.throws(() => Table.fromArrowBuffers(badLength), /column length does not match/);
});

test('Arrow uint8clamped metadata survives the primitive buffer round trip', () => {
  const table = Table.fromColumns({ pixel: Column.from([0, 128, 255], { dtype: 'uint8clamped', name: 'pixel' }) });
  const descriptor = table.toArrowBuffers();
  assert.deepEqual(descriptor.schema.fields[0].metadata, { 'crossjs.dtype': 'uint8clamped' });
  const restored = Table.fromArrowBuffers(descriptor);
  assert.equal(restored.column('pixel').dtype, 'uint8clamped');
  assert.deepEqual(restored.column('pixel').toArray(), [0, 128, 255]);
});

test('Arrow export does not expose read-only numeric storage as a mutable borrowed view', () => {
  const storage = new NumericStorage(new Float32Array([1, 2]), { readonly: true });
  const column = new Column(storage, { name: 'locked' });
  const descriptor = Table.fromColumns({ locked: column }).toArrowBuffers();
  assert.equal(descriptor.columns[0].copyBehavior, 'materialized');
  assert.notEqual(descriptor.columns[0].buffers[1].buffer, storage.buffer);
});

test('Arrow primitive integer and floating dtypes retain their widths and signedness', () => {
  for (const [dtype, values] of [
    ['int8', [-3, null, 7]], ['uint8', [0, null, 255]],
    ['int16', [-300, null, 300]], ['uint16', [0, null, 65000]],
    ['uint32', [0, null, 4000000000]], ['float32', [1.25, null, 3.5]],
    ['float64', [1.125, null, 3.75]]
  ]) {
    const source = Table.fromColumns({ value: Column.from(values, { dtype, name: 'value' }) });
    const descriptor = source.toArrowBuffers();
    const restored = Table.fromArrowBuffers(descriptor);
    assert.equal(restored.column('value').dtype, dtype);
    assert.deepEqual(restored.column('value').toArray(), values);
  }
  const unsigned = Table.fromRows([{ value: 0n }, { value: 18446744073709551615n }]);
  assert.deepEqual(Table.fromArrowBuffers(unsigned.toArrowBuffers()).column('value').toArray(), [0n, 18446744073709551615n]);
});

test('Arrow BigInt export rejects values outside signed and unsigned 64-bit ranges in ESM and CJS', () => {
  const cases = [
    [-(1n << 63n) - 1n],
    [(1n << 64n)],
    [-1n, (1n << 63n)]
  ];
  for (const [label, T] of [['ESM', Table], ['CJS', commonjsTable]]) {
    for (const values of cases) {
      const source = T.fromRows(values.map(value => ({ value })));
      assert.throws(
        () => source.toArrowBuffers(),
        /BigInt column values exceed the Arrow signed\/unsigned 64-bit range/,
        label
      );
    }
    const signed = T.fromRows([{ value: -(1n << 63n) }, { value: (1n << 63n) - 1n }]);
    const unsigned = T.fromRows([{ value: 0n }, { value: (1n << 64n) - 1n }]);
    assert.deepEqual(T.fromArrowBuffers(signed.toArrowBuffers()).column('value').toArray(), [-(1n << 63n), (1n << 63n) - 1n], label);
    assert.deepEqual(T.fromArrowBuffers(unsigned.toArrowBuffers()).column('value').toArray(), [0n, (1n << 64n) - 1n], label);
  }
});

test('Arrow boolean and UTF-8 imports honor sliced array offsets', () => {
  const boolean = {
    format: 'crossjs.arrow-buffer-table', version: 1, rowCount: 2,
    schema: { fields: [{ name: 'flag', nullable: false, type: { name: 'bool' } }] },
    columns: [{ name: 'flag', length: 2, offset: 1, nullCount: 0, buffers: [null, new Uint8Array([0b00001100])] }]
  };
  assert.deepEqual(Table.fromArrowBuffers(boolean).column('flag').toArray(), [false, true]);

  const encoder = new TextEncoder();
  const offsets = new Int32Array([0, 1, 3, 4]);
  const strings = {
    format: 'crossjs.arrow-buffer-table', version: 1, rowCount: 2,
    schema: { fields: [{ name: 'label', nullable: false, type: { name: 'utf8' } }] },
    columns: [{ name: 'label', length: 2, offset: 1, nullCount: 0, buffers: [null, new Uint8Array(offsets.buffer), encoder.encode('aβz')] }]
  };
  assert.deepEqual(Table.fromArrowBuffers(strings).column('label').toArray(), ['β', 'z']);
});

test('Arrow import rejects invalid nullability, boolean buffers, UTF-8 offsets and types', () => {
  const make = (field, entry) => ({
    format: 'crossjs.arrow-buffer-table', version: 1, rowCount: entry.length,
    schema: { fields: [field] }, columns: [entry]
  });
  assert.throws(() => Table.fromArrowBuffers(make(
    { name: 'x', nullable: false, type: { name: 'int', bitWidth: 8, signed: true } },
    { name: 'x', length: 1, offset: 0, nullCount: 1, buffers: [new Uint8Array([0]), new Uint8Array([0])] }
  )), /non-nullable Arrow field/);
  assert.throws(() => Table.fromArrowBuffers(make(
    { name: 'x', nullable: false, type: { name: 'bool' } },
    { name: 'x', length: 9, offset: 0, nullCount: 0, buffers: [null, new Uint8Array(1)] }
  )), /boolean values bitmap is too short/);
  assert.throws(() => Table.fromArrowBuffers(make(
    { name: 'x', nullable: false, type: { name: 'utf8' } },
    { name: 'x', length: 2, offset: 0, nullCount: 0, buffers: [null, new Uint8Array(new Int32Array([0, 3, 2]).buffer), new Uint8Array([1, 2, 3])] }
  )), /offsets are not monotonic/);
  assert.throws(() => Table.fromArrowBuffers(make(
    { name: 'x', nullable: false, type: { name: 'dictionary' } },
    { name: 'x', length: 1, offset: 0, nullCount: 0, buffers: [] }
  )), /unsupported Arrow type/);
});

test('Arrow import rejects malformed integer signedness and incompatible uint8clamped metadata in ESM and CJS', () => {
  const make = (T, field, values = new Uint8Array([7, 0])) => T.fromArrowBuffers({
    format: 'crossjs.arrow-buffer-table', version: 1, rowCount: 1,
    schema: { fields: [field] },
    columns: [{ name: 'value', length: 1, offset: 0, nullCount: 0, buffers: [null, values] }]
  });
  for (const [label, T] of [['ESM', Table], ['CJS', commonjsTable]]) {
    assert.throws(() => make(T, {
      name: 'value', nullable: false, type: { name: 'int', bitWidth: 64 }
    }), /integer signedness must be boolean/, label);
    assert.throws(() => make(T, {
      name: 'value', nullable: false, type: { name: 'int', bitWidth: 16, signed: true },
      metadata: { 'crossjs.dtype': 'uint8clamped' }
    }, new Uint8Array(new Int16Array([257]).buffer)), /uint8clamped metadata requires an unsigned 8-bit Arrow integer/, label);
    assert.throws(() => make(T, {
      name: 'value', nullable: false, type: { name: 'int', bitWidth: 8, signed: true },
      metadata: { 'crossjs.dtype': 'uint8clamped' }
    }, new Uint8Array([7])), /uint8clamped metadata requires an unsigned 8-bit Arrow integer/, label);
  }
});

test('legacy logical Arrow projection remains available but is explicitly distinct from buffers', () => {
  const table = Table.fromRows([{ x: 1 }, { x: 2 }]);
  assert.equal(table.toArrowData().format, 'crossjs.arrow-data');
  assert.equal(table.toArrowBuffers().format, 'crossjs.arrow-buffer-table');
});


test('Arrow buffer import accepts cross-realm ArrayBuffer and SharedArrayBuffer inputs', () => {
  const { runInNewContext } = require('node:vm');
  const foreignArrayBuffer = runInNewContext('new ArrayBuffer(4)');
  new Int32Array(foreignArrayBuffer)[0] = 37;
  const descriptor = {
    format: 'crossjs.arrow-buffer-table', version: 1, rowCount: 1,
    schema: { fields: [{ name: 'value', nullable: false, type: { name: 'int', bitWidth: 32, signed: true } }] },
    columns: [{ name: 'value', length: 1, offset: 0, nullCount: 0, buffers: [null, foreignArrayBuffer] }]
  };
  assert.deepEqual(Table.fromArrowBuffers(descriptor).column('value').toArray(), [37]);

  if (typeof SharedArrayBuffer !== 'undefined') {
    const foreignShared = runInNewContext('new SharedArrayBuffer(4)');
    new Int32Array(foreignShared)[0] = 91;
    descriptor.columns[0].buffers[1] = foreignShared;
    assert.deepEqual(Table.fromArrowBuffers(descriptor).column('value').toArray(), [91]);
    const imported = Table.fromArrowBuffers(descriptor).column('value');
    assert.equal(imported.memoryDomain, 'shared');
    assert.equal(imported.ownership, 'shared');
  }
});


test('Arrow chunked buffers preserve chunk boundaries, nulls and numeric borrowed views in ESM and CJS', () => {
  for (const [label, T, C] of [['ESM', Table, Column], ['CJS', commonjsTable, commonjsColumn]]) {
    const source = C.from([10, null, 30, 40, 50], { name: 'value', dtype: 'int32' });
    const table = T.fromColumns({ value: source, label: ['a', 'b', 'c', 'd', 'e'] });
    const descriptor = table.toArrowChunkedBuffers({ chunkSize: 2 });
    assert.equal(descriptor.format, 'crossjs.arrow-chunked-table', label);
    assert.deepEqual(descriptor.columns.map(column => column.chunks.map(chunk => chunk.length)), [[2, 2, 1], [2, 2, 1]], label);
    assert.equal(descriptor.columns[0].nullCount, 1, label);
    assert.equal(descriptor.columns[0].chunks[0].copyBehavior, 'borrowed-view', label);
    const restored = T.fromArrowChunkedBuffers(descriptor);
    assert.deepEqual(restored.column('value').toArray(), [10, null, 30, 40, 50], label);
    assert.deepEqual(restored.column('label').toArray(), ['a', 'b', 'c', 'd', 'e'], label);
    assert.equal(restored.column('value').dtype, 'int32', label);
  }
});

test('Arrow chunked buffers validate chunk totals, null counts and schema', () => {
  const descriptor = Table.fromRows([{ value: 1 }, { value: 2 }]).toArrowChunkedBuffers({ chunkSize: 1 });
  const badLength = structuredClone(descriptor);
  badLength.columns[0].chunks.pop();
  assert.throws(() => Table.fromArrowChunkedBuffers(badLength), /chunk lengths do not match/);
  const badNulls = structuredClone(descriptor);
  badNulls.columns[0].nullCount = 1;
  assert.throws(() => Table.fromArrowChunkedBuffers(badNulls), /nullCount does not match/);
  const badSchema = structuredClone(descriptor);
  badSchema.schema.fields[0].nullable = false;
  badSchema.columns[0].chunks[0].buffers[0] = new Uint8Array([0]);
  badSchema.columns[0].chunks[0].nullCount = 1;
  assert.throws(() => Table.fromArrowChunkedBuffers(badSchema), /non-nullable Arrow field/);
  assert.throws(() => Table.fromArrowChunkedBuffers({ ...descriptor, format: 'crossjs.arrow-buffer-table' }), /invalid Arrow chunked-table/);
});

test('Arrow record batches split by batchSize and round-trip with a stable schema in ESM and CJS', () => {
  for (const [label, T] of [['ESM', Table], ['CJS', commonjsTable]]) {
    const source = T.fromRows([
      { id: 1, name: 'Ada' }, { id: 2, name: null },
      { id: 3, name: 'Lin' }, { id: 4, name: 'Zoe' }, { id: 5, name: 'Max' }
    ], { dtypes: { id: 'int32' } });
    const descriptor = source.toArrowRecordBatches({ batchSize: 2 });
    assert.equal(descriptor.format, 'crossjs.arrow-record-batches', label);
    assert.deepEqual(descriptor.batches.map(batch => batch.rowCount), [2, 2, 1], label);
    assert.deepEqual(descriptor.schema.fields.map(field => field.name), ['id', 'name'], label);
    const restored = T.fromArrowRecordBatches(descriptor);
    assert.deepEqual(restored.toRows(), source.toRows(), label);
    assert.equal(restored.column('id').dtype, 'int32', label);
  }
});

test('Arrow record batches preserve empty schemas and validate batch boundaries', () => {
  const empty = Table.fromColumns({ value: Column.from([], { name: 'value', dtype: 'float32' }) });
  const descriptor = empty.toArrowRecordBatches({ batchSize: 4 });
  assert.deepEqual(descriptor.batches.map(batch => batch.rowCount), [0]);
  const restored = Table.fromArrowRecordBatches(descriptor);
  assert.equal(restored.rowCount, 0);
  assert.equal(restored.column('value').dtype, 'float32');
  const malformed = Table.fromRows([{ value: 1 }, { value: 2 }]).toArrowRecordBatches({ batchSize: 1 });
  malformed.batches[0].columns[0].length = 9;
  assert.throws(() => Table.fromArrowRecordBatches(malformed), /column length or order/);
  assert.throws(() => Table.fromArrowRecordBatches({ ...descriptor, rowCount: 2 }), /row counts do not match/);
  assert.throws(() => empty.toArrowRecordBatches({ batchSize: 0 }), /positive safe integer/);
});


test('Arrow record-batch schema nullability is derived from the entire table', () => {
  for (const T of [Table, commonjsTable]) {
    const source = T.fromRows([{ value: 1 }, { value: 2 }, { value: null }, { value: 4 }], { dtypes: { value: 'int32' } });
    const descriptor = source.toArrowRecordBatches({ batchSize: 2 });
    assert.equal(descriptor.schema.fields[0].nullable, true);
    assert.deepEqual(descriptor.batches.map(batch => batch.columns[0].nullCount), [0, 1]);
    assert.deepEqual(T.fromArrowRecordBatches(descriptor).column('value').toArray(), [1, 2, null, 4]);
  }
});


test('Arrow chunked import accepts a valid zero-chunk empty column', () => {
  const descriptor = {
    format: 'crossjs.arrow-chunked-table', version: 1, rowCount: 0,
    schema: { fields: [{ name: 'value', nullable: false, type: { name: 'floatingpoint', precision: 'SINGLE' } }] },
    columns: [{ name: 'value', length: 0, nullCount: 0, chunks: [] }]
  };
  const restored = Table.fromArrowChunkedBuffers(descriptor);
  assert.equal(restored.rowCount, 0);
  assert.equal(restored.column('value').dtype, 'float32');
  assert.deepEqual(restored.column('value').toArray(), []);
});


test('numeric dtype promotion is deterministic and available in ESM and CommonJS', () => {
  const cases = [
    [['int8', 'uint8'], 'int16'],
    [['int16', 'uint16'], 'int32'],
    [['int32', 'uint32'], 'float64'],
    [['uint8', 'uint16'], 'uint16'],
    [['int8', 'uint8clamped'], 'int16'],
    [['uint8clamped', 'uint16'], 'uint16'],
    [['float32', 'int16'], 'float32'],
    [['float32', 'int32'], 'float64'],
    [['float64', 'uint8'], 'float64']
  ];
  for (const [inputs, expected] of cases) {
    assert.equal(promoteNumericDTypes(...inputs), expected);
    assert.equal(commonjsDType.promoteNumericDTypes(...inputs), expected);
  }
  assert.throws(() => promoteNumericDTypes(), /at least one dtype/);
  assert.throws(() => promoteNumericDTypes('string', 'float32'), /unsupported numeric dtype/);
});

test('NDArray arithmetic can opt into promoted output dtype without changing legacy default', () => {
  const left = NDArray.from([1, 2], [2], { dtype: 'int16' });
  const right = NDArray.from([0.5, 1.5], [2], { dtype: 'float32' });
  assert.equal(left.add(right).dtype, 'float64');
  const promoted = left.add(right, { dtype: 'promote' });
  assert.equal(promoted.dtype, 'float32');
  assert.deepEqual(promoted.toArray(), [1.5, 3.5]);
  const cjsLeft = commonjsNDArray.from([1, 2], [2], { dtype: 'int16' });
  const cjsRight = commonjsNDArray.from([0.5, 1.5], [2], { dtype: 'float32' });
  assert.equal(cjsLeft.add(cjsRight, { dtype: 'promote' }).dtype, 'float32');
});

test('numeric casting policies distinguish safe, same-kind, no and unsafe conversions in ESM and CommonJS', () => {
  const cases = [
    ['int8', 'int16', 'safe', true], ['uint8', 'int8', 'safe', false],
    ['int32', 'float64', 'safe', true], ['int32', 'float32', 'safe', false],
    ['float32', 'float64', 'safe', true], ['float64', 'float32', 'safe', false],
    ['int32', 'float32', 'same-kind', true], ['float64', 'int32', 'same-kind', false],
    ['int32', 'int8', 'same-kind', true], ['int32', 'int8', 'no', false],
    ['int32', 'int32', 'no', true], ['float64', 'int8', 'unsafe', true]
  ];
  for (const [source, target, casting, expected] of cases) {
    assert.equal(canCastNumericDType(source, target, casting), expected);
    assert.equal(commonjsDType.canCastNumericDType(source, target, casting), expected);
  }
  assert.throws(() => canCastNumericDType('float32', 'float64', 'invalid'), /unsupported casting rule/);
  assert.throws(() => canCastNumericDType('string', 'float64'), /unsupported source numeric dtype/);
  assert.deepEqual(Array.from(castNumericArray(new Int16Array([1, -2]), 'int32', { casting: 'safe' })), [1, -2]);
  assert.throws(() => castNumericArray(new Int32Array([1]), 'int16', { casting: 'safe' }), /cannot cast int32 to int16/);
  assert.deepEqual(Array.from(castNumericArray(new Float32Array([1.5]), 'int32', { casting: 'unsafe' })), [1]);
  assert.deepEqual(Array.from(castNumericArray(new Float32Array([300]), 'uint8clamped', { casting: 'unsafe' })), [255]);
});

test('NDArray.astype applies casting policy to logical strided values in ESM and CJS', () => {
  for (const A of [NDArray, commonjsNDArray]) {
    const source = A.from(new Int16Array([1, 90, -2, 91]), [4], { dtype: 'int16' }).slice(0, 0, 4, 2);
    const safe = source.astype('int32', { casting: 'safe' });
    assert.equal(safe.dtype, 'int32');
    assert.deepEqual(safe.toArray(), [1, -2]);
    assert.throws(() => source.astype('int8', { casting: 'safe' }), /cannot cast int16 to int8/);
    assert.equal(source.astype('int16', { casting: 'no', copy: false }), source);
    assert.throws(() => source.astype('float32', { casting: 'invalid' }), /unsupported casting rule/);
  }
});

test('Column.astype preserves null validity separately from NaN in ESM and CJS', () => {
  for (const C of [Column, commonjsColumn]) {
    const source = C.from([1, null, NaN], { dtype: 'float32', name: 'measurement' });
    const converted = source.astype('float64', { casting: 'safe' });
    assert.equal(converted.name, 'measurement');
    assert.deepEqual(converted.toArray().slice(0, 2), [1, null]);
    assert.equal(Number.isNaN(converted.get(2)), true);
    assert.equal(converted.nullCount, 1);
    assert.throws(() => source.astype('int32', { casting: 'same-kind' }), /cannot cast float32 to int32/);
  }
});


test('same-kind casting preserves NumPy signedness direction in ESM and CommonJS', () => {
  for (const dtype of [commonjsDType, { canCastNumericDType }]) {
    assert.equal(dtype.canCastNumericDType('int8', 'uint8', 'same-kind'), false);
    assert.equal(dtype.canCastNumericDType('int16', 'uint16', 'same-kind'), false);
    assert.equal(dtype.canCastNumericDType('int32', 'uint32', 'same-kind'), false);
    assert.equal(dtype.canCastNumericDType('uint8', 'int8', 'same-kind'), true);
    assert.equal(dtype.canCastNumericDType('uint32', 'int32', 'same-kind'), true);
  }
});

test('numeric casting agrees with independent NumPy dtype-level reference fixtures', () => {
  const fixture = JSON.parse(readFileSync(new URL('../../conformance/numeric-casting/reference-fixtures.json', import.meta.url), 'utf8'));
  assert.equal(fixture.reference.ecosystem, 'NumPy');
  for (const { source, target, casting, expected } of fixture.cases) {
    assert.equal(canCastNumericDType(source, target, casting), expected, source + ' -> ' + target + ' (' + casting + ')');
    assert.equal(commonjsDType.canCastNumericDType(source, target, casting), expected, 'CommonJS: ' + source + ' -> ' + target + ' (' + casting + ')');
  }
});

test('Column makes nullable-to-NDArray materialization explicit and preserves source values', () => {
  for (const C of [Column, commonjsColumn]) {
    const source = C.from([1, null, undefined, NaN], { dtype: 'float32', name: 'sample' });
    assert.throws(() => source.toNDArray(), /nulls? or missing values/);
    const converted = source.toNDArray({ nulls: 'zero', fillValue: -1 });
    assert.equal(converted.dtype, 'float32');
    assert.deepEqual(converted.shape, [4]);
    assert.deepEqual(Array.from(converted.data), [1, -1, -1, NaN]);
    assert.equal(source.get(1), null);
    assert.equal(source.get(2), undefined);
    assert.equal(Number.isNaN(source.get(3)), true);
    assert.equal(source.nullCount, 1);
    assert.equal(source.missingCount, 1);
  }
});

test('Column.astype handles empty and entirely invalid columns without collapsing validity states', () => {
  for (const C of [Column, commonjsColumn]) {
    const empty = C.from([], { dtype: 'float32', name: 'empty' });
    const emptyCast = empty.astype('float64', { casting: 'safe' });
    assert.equal(emptyCast.dtype, 'float64');
    assert.equal(emptyCast.name, 'empty');
    assert.deepEqual(emptyCast.toArray(), []);
    assert.equal(emptyCast.nullCount, 0);
    assert.equal(emptyCast.missingCount, 0);

    const invalid = C.from([null, undefined, null], { dtype: 'float32', name: 'invalid' });
    const converted = invalid.astype('float64', { casting: 'unsafe' });
    assert.deepEqual(converted.toArray(), [null, undefined, null]);
    assert.equal(converted.nullCount, 2);
    assert.equal(converted.missingCount, 1);
    assert.equal(converted.name, 'invalid');
    // Casting permission is dtype-level even when no valid payloads exist.
    assert.throws(() => invalid.astype('int16', { casting: 'safe' }), /cannot cast float32 to int16/);
  }
});

test('Column JSON round-trips preserve null, missing and non-finite numeric values across casts', () => {
  for (const C of [Column, commonjsColumn]) {
    const source = C.from([null, undefined, NaN, Infinity, -Infinity, 4], { dtype: 'float64', name: 'states' });
    const restored = C.fromJSON(source.toJSON());
    assert.equal(restored.name, 'states');
    assert.equal(restored.nullCount, 1);
    assert.equal(restored.missingCount, 1);
    assert.equal(restored.get(0), null);
    assert.equal(restored.get(1), undefined);
    assert.ok(Number.isNaN(restored.get(2)));
    assert.equal(restored.get(3), Infinity);
    assert.equal(restored.get(4), -Infinity);
    const converted = restored.astype('float64', { casting: 'no' });
    assert.equal(converted.nullCount, 1);
    assert.equal(converted.missingCount, 1);
    assert.ok(Number.isNaN(converted.get(2)));
    assert.equal(converted.get(3), Infinity);
    assert.equal(converted.get(4), -Infinity);
  }
});

test('Column distinguishes null, missing and NaN through views, mutation and casting', () => {
  for (const C of [Column, commonjsColumn]) {
    const source = C.from([1, null, undefined, NaN], { dtype: 'float32', name: 'sample' });
    assert.equal(source.get(1), null);
    assert.equal(source.get(2), undefined);
    assert.equal(Number.isNaN(source.get(3)), true);
    assert.equal(source.nullCount, 1);
    assert.equal(source.missingCount, 1);
    assert.deepEqual(source.slice(1, 4).toArray().slice(0, 2), [null, undefined]);
    assert.throws(() => source.toNDArray(), /nulls? or missing values/);
    const converted = source.astype('float64', { casting: 'safe' });
    assert.equal(converted.dtype, 'float64');
    assert.equal(converted.get(1), null);
    assert.equal(converted.get(2), undefined);
    assert.equal(Number.isNaN(converted.get(3)), true);
    assert.equal(converted.nullCount, 1);
    assert.equal(converted.missingCount, 1);
    converted.set(1, undefined);
    converted.set(2, null);
    assert.equal(converted.get(1), undefined);
    assert.equal(converted.get(2), null);
    assert.equal(converted.nullCount, 1);
    assert.equal(converted.missingCount, 1);
    const restored = C.fromJSON(JSON.parse(JSON.stringify(source.toJSON())));
    assert.deepEqual(restored.toArray().slice(0, 3), [1, null, undefined]);
    assert.equal(Number.isNaN(restored.get(3)), true);
  }
});

test('Arrow sliced numeric buffers preserve null validity separately from NaN in ESM and CJS', () => {
  const values = new Float32Array([99, 1, 0, NaN, 99]);
  const descriptor = {
    format: 'crossjs.arrow-buffer-table',
    version: 1,
    rowCount: 3,
    schema: {
      fields: [{ name: 'value', nullable: true, type: { name: 'floatingpoint', precision: 'SINGLE' } }]
    },
    columns: [{
      name: 'value',
      length: 3,
      offset: 1,
      nullCount: 1,
      buffers: [new Uint8Array([0b00001010]), values]
    }]
  };

  for (const [label, T] of [['ESM', Table], ['CJS', commonjsTable]]) {
    const column = T.fromArrowBuffers(descriptor).column('value');
    assert.deepEqual(column.toArray().slice(0, 2), [1, null], label);
    assert.equal(Number.isNaN(column.get(2)), true, label);
    assert.equal(column.nullCount, 1, label);
    assert.equal(column.missingCount, 0, label);
  }
});

test('Arrow buffer, chunked and record-batch round-trips keep null distinct from NaN', () => {
  for (const [label, T] of [['ESM', Table], ['CJS', commonjsTable]]) {
    const source = T.fromRows([
      { value: 1 }, { value: null }, { value: NaN }, { value: 4 }
    ], { dtypes: { value: 'float32' } });
    const roundTrips = [
      T.fromArrowBuffers(source.toArrowBuffers()),
      T.fromArrowChunkedBuffers(source.toArrowChunkedBuffers({ chunkSize: 2 })),
      T.fromArrowRecordBatches(source.toArrowRecordBatches({ batchSize: 2 }))
    ];
    for (const restored of roundTrips) {
      const column = restored.column('value');
      assert.deepEqual(column.toArray().slice(0, 2), [1, null], label);
      assert.equal(Number.isNaN(column.get(2)), true, label);
      assert.equal(column.get(3), 4, label);
      assert.equal(column.nullCount, 1, label);
      assert.equal(column.missingCount, 0, label);
    }
  }
});

test('Table preserves null, missing and NaN independently and rejects lossy Arrow export', () => {
  for (const T of [Table, commonjsTable]) {
    const source = T.fromRows([
      { value: 1 }, { value: null }, { value: undefined }, { value: NaN }
    ], { dtypes: { value: 'float32' } });
    const column = source.column('value');
    assert.equal(column.nullCount, 1);
    assert.equal(column.missingCount, 1);
    assert.equal(source.get(1, 'value'), null);
    assert.equal(source.get(2, 'value'), undefined);
    assert.equal(Number.isNaN(source.get(3, 'value')), true);
    assert.equal(source.slice(1, 3).column('value').missingCount, 1);
    assert.equal(source.filter(row => row.value !== 1).column('value').missingCount, 1);
    const roundTrip = T.fromJSON(JSON.parse(JSON.stringify(source.toJSON())));
    assert.deepEqual(roundTrip.column('value').toArray().slice(0, 3), [1, null, undefined]);
    assert.equal(Number.isNaN(roundTrip.get(3, 'value')), true);
    assert.throws(() => source.toArrowBuffers(), /cannot preserve missing values/);
    assert.throws(() => source.toArrowChunkedBuffers(), /cannot preserve missing values/);
    assert.throws(() => source.toArrowRecordBatches(), /cannot preserve missing values/);
  }
});


test('Table, Column, ValueColumn and TableIndex interoperate across ESM and CommonJS module copies', () => {
  const esmIndex = new TableIndex(['a', 'b'], { name: 'row' });
  const cjsIndex = new commonjsTableIndex(['a', 'b'], { name: 'row' });
  assert.equal(esmIndex.equals(cjsIndex), true);
  assert.equal(cjsIndex.equals(esmIndex), true);
  assert.equal(esmIndex.equals(new TableIndex(['a', 'c'])), false);

  const cjsIndexed = Table.fromRows([{ value: 1 }, { value: 2 }], { index: cjsIndex });
  assert.equal(cjsIndexed.index, cjsIndex);

  const esmColumn = Column.from([1, 2], { name: 'value' });
  const cjsFromEsmColumn = commonjsTable.fromColumns({ value: esmColumn });
  assert.deepEqual(cjsFromEsmColumn.column('value').toArray(), [1, 2]);

  const cjsColumn = commonjsColumn.from([3, 4], { name: 'value' });
  const esmFromCjsColumn = Table.fromColumns({ value: cjsColumn });
  assert.deepEqual(esmFromCjsColumn.column('value').toArray(), [3, 4]);

  const esmValueColumn = Table.fromRows([{ value: 'x' }, { value: 'y' }]).column('value');
  const cjsFromEsmValueColumn = commonjsTable.fromColumns({ value: esmValueColumn });
  assert.deepEqual(cjsFromEsmValueColumn.column('value').toArray(), ['x', 'y']);

  const left = Table.fromRows([{ id: 1, left: 'L' }]);
  const right = commonjsTable.fromRows([{ id: 1, right: 'R' }]);
  assert.deepEqual(left.join(right, { on: 'id' }).toRows(), [{ id: 1, left: 'L', right: 'R' }]);
});

test('TableIndex preserves duplicate labels and Table label selection across operations', () => {
  for (const [T, I] of [[Table, TableIndex], [commonjsTable, commonjsTableIndex]]) {
    const labels = new I(['north', 'south', 'north'], { name: 'station' });
    assert.equal(labels.length, 3);
    assert.equal(labels.name, 'station');
    assert.deepEqual(labels.positionsOf('north'), [0, 2]);
    assert.equal(labels.positionOf('south'), 1);
    assert.equal(labels.positionOf('missing'), -1);
    assert.equal(labels.getAt(-1), 'north');
    assert.deepEqual(labels.slice(1).toArray(), ['south', 'north']);
    assert.deepEqual(labels.take([2, 0]).toArray(), ['north', 'north']);

    const rows = [
      { value: 30, kind: 'c' },
      { value: 10, kind: 'a' },
      { value: 20, kind: 'b' }
    ];
    const table = T.fromRows(rows, { index: labels });
    assert.ok(table.index.equals(labels));
    assert.throws(() => { table.index = new I(['replacement', 'labels', 'only']); }, TypeError);
    assert.deepEqual(table.loc('north').toRows(), [rows[0], rows[2]]);
    assert.deepEqual(table.loc('north').index.toArray(), ['north', 'north']);
    assert.equal(table.positionOf('south'), 1);
    assert.deepEqual(table.positionsOf('north'), [0, 2]);

    assert.deepEqual(table.select(['value']).index.toArray(), labels.toArray());
    assert.deepEqual(table.drop('kind').index.toArray(), labels.toArray());
    assert.deepEqual(table.rename({ value: 'score' }).index.toArray(), labels.toArray());
    assert.deepEqual(table.withColumn('extra', [1, 2, 3]).index.toArray(), labels.toArray());
    assert.deepEqual(table.slice(1, 3).index.toArray(), ['south', 'north']);
    assert.deepEqual(table.filter(row => row.value !== 10).index.toArray(), ['north', 'north']);
    assert.deepEqual(table.take([2, 0]).index.toArray(), ['north', 'north']);
    assert.deepEqual(table.sortBy('value').index.toArray(), ['south', 'north', 'north']);
    assert.deepEqual(table.distinct('kind').index.toArray(), labels.toArray());

    const restored = T.fromJSON(JSON.parse(JSON.stringify(table.toJSON())));
    assert.ok(restored.index.equals(labels));
    assert.equal(restored.index.name, 'station');
    assert.deepEqual(restored.toRows(), rows);
    assert.throws(() => T.fromRows(rows, { index: ['only-two', 'labels'] }), /index length must match/);
    assert.deepEqual(T.fromRows(rows).index.toArray(), [0, 1, 2]);
    const crossModule = T === Table ? commonjsTable.fromRows(rows, { index: labels }) : Table.fromRows(rows, { index: labels });
    assert.deepEqual(crossModule.index.toArray(), labels.toArray());
    assert.equal(crossModule.index.name, 'station');
    const legacy = T.fromJSON({ type: 'crossjs.table', version: 1, rowCount: 2, columns: [{ name: 'value', dtype: 'float64', values: [4, 5] }] });
    assert.deepEqual(legacy.index.toArray(), [0, 1]);
  }
});

test('Table JSON round-trip preserves BigInt value columns exactly in ESM and CJS', () => {
  for (const T of [Table, commonjsTable]) {
    const source = T.fromRows([
      { exact: 9007199254740993n, label: 'large' },
      { exact: -9007199254740995n, label: 'negative' },
      { exact: null, label: 'null' }
    ]);
    const json = JSON.stringify(source.toJSON());
    const restored = T.fromJSON(JSON.parse(json));
    assert.deepEqual(restored.column('exact').toArray(), [9007199254740993n, -9007199254740995n, null]);
    assert.equal(restored.column('exact').dtype, 'bigint');
  }
});

test('TableIndex JSON preserves missing, null, NaN, infinities, Date and BigInt labels', () => {
  for (const I of [TableIndex, commonjsTableIndex]) {
    const labels = new I([undefined, null, NaN, Infinity, -Infinity, new Date('2024-01-02T03:04:05.000Z'), 12n]);
    const restored = I.fromJSON(JSON.parse(JSON.stringify(labels.toJSON())));
    const values = restored.toArray();
    assert.equal(values[0], undefined);
    assert.equal(values[1], null);
    assert.equal(Number.isNaN(values[2]), true);
    assert.equal(values[3], Infinity);
    assert.equal(values[4], -Infinity);
    assert.equal(values[5].toISOString(), '2024-01-02T03:04:05.000Z');
    assert.equal(values[6], 12n);
  }
});

test('TableIndex is exported from Node, browser and CommonJS utility namespaces', () => {
  assert.equal(utilNamespace.TableIndex, TableIndex);
  assert.equal(browserUtilNamespace.TableIndex, TableIndex);
  assert.equal(commonjsUtilNamespace.TableIndex, commonjsTableIndex);
});

test('Arrow-imported read-only value columns remain read-only after table slicing in ESM and CJS', () => {
  for (const [label, T] of [['ESM', Table], ['CJS', commonjsTable]]) {
    const source = T.fromRows([
      { name: 'Ada', active: true },
      { name: 'Grace', active: false }
    ]);
    const readonly = T.fromArrowBuffers(source.toArrowBuffers(), { readonly: true });
    assert.equal(readonly.column('name').readonly, true, label);
    assert.throws(() => readonly.column('name').set(0, 'changed'), /read-only/, label);

    const sliced = readonly.slice(0, 1);
    assert.equal(sliced.column('name').readonly, true, label);
    assert.equal(sliced.column('active').readonly, true, label);
    assert.equal(sliced.readonly, true, label);
    assert.throws(() => sliced.column('name').set(0, 'changed'), /read-only/, label);
    assert.throws(() => sliced.column('active').set(0, false), /read-only/, label);
  }
});

test('NumericStorage transferable descriptors preserve read-only state in ESM and CJS', () => {
  for (const [label, Storage] of [['ESM', NumericStorage], ['CJS', commonjsStorage.NumericStorage]]) {
    const source = new Storage(new Uint16Array([5, 6, 7]), { readonly: true });
    const { descriptor } = source.toTransferable();
    assert.equal(descriptor.readonly, true, label);
    const restored = Storage.fromTransferable(descriptor);
    assert.equal(restored.readonly, true, label);
    const ArrayType = label === 'ESM' ? NDArray : commonjsNDArray;
    const array = new ArrayType(restored, [3]);
    assert.throws(() => array.set(9, 0), /read-only/, label);
    assert.deepEqual(Array.from(restored.data), [5, 6, 7], label);
  }
});
