// GENERATED from src/util/table.cjs by scripts/generate-esm.cjs. Do not edit.
import ____column from './column.mjs';
import ____storage from './storage.mjs';
import ____dtype from './dtype.mjs';
const module = { exports: {} };
(function (module, exports) {

const { Column } = ____column;
const { NumericStorage } = ____storage;
const { NUMERIC_DTYPES, getDTypeInfo } = ____dtype;

const DATE_GET_TIME = Date.prototype.getTime;
function isDate(value) { if (value === null || typeof value !== 'object') return false; try { DATE_GET_TIME.call(value); return true; } catch { return false; } }
function dateMilliseconds(value, message = 'Date values must be valid') {
  const time = DATE_GET_TIME.call(value);
  if (!Number.isFinite(time)) throw new TypeError(message);
  return time;
}
function cloneDate(value, message = 'Date values must be valid') { return new Date(dateMilliseconds(value, message)); }
function cloneValue(value) { return isDate(value) ? cloneDate(value, 'Date column values must be valid') : value; }
const COLUMN_BRAND = Symbol.for('crossjs.Column');
const VALUE_COLUMN_BRAND = Symbol.for('crossjs.ValueColumn');
const TABLE_INDEX_BRAND = Symbol.for('crossjs.TableIndex');
const TABLE_BRAND = Symbol.for('crossjs.Table');
function isTableIndex(value) { return value instanceof TableIndex || Boolean(value && value[TABLE_INDEX_BRAND] === true); }
function isTable(value) { return value instanceof Table || Boolean(value && value[TABLE_BRAND] === true); }



function entriesOf(columns) {
  if (columns instanceof Map) return Array.from(columns.entries());
  if (!columns || typeof columns !== 'object' || Array.isArray(columns)) throw new TypeError('columns must be an object or Map');
  return Object.keys(columns).map((name) => [name, columns[name]]);
}

const ARROW_NUMERIC_DTYPES = NUMERIC_DTYPES;
function arrowFieldType(column) {
  const dtype = column.dtype;
  if (Object.prototype.hasOwnProperty.call(ARROW_NUMERIC_DTYPES, dtype)) {
    if (dtype.startsWith('float')) return { name: 'floatingpoint', precision: dtype === 'float32' ? 'SINGLE' : 'DOUBLE' };
    const Type = ARROW_NUMERIC_DTYPES[dtype];
    return { name: 'int', bitWidth: Type.BYTES_PER_ELEMENT * 8, signed: dtype.startsWith('int') };
  }
  if (dtype === 'string') return { name: 'utf8' };
  if (dtype === 'boolean') return { name: 'bool' };
  if (dtype === 'date') return { name: 'timestamp', unit: 'MILLISECOND', timezone: null };
  if (dtype === 'bigint') {
    const values = column.toArray().filter(value => value !== null);
    const signed = values.some(value => value < 0n);
    const minimum = signed ? -(1n << 63n) : 0n;
    const maximum = signed ? (1n << 63n) - 1n : (1n << 64n) - 1n;
    if (values.some(value => value < minimum || value > maximum)) {
      throw new RangeError('BigInt column values exceed the Arrow signed/unsigned 64-bit range');
    }
    return { name: 'int', bitWidth: 64, signed };
  }
  throw new TypeError('Arrow buffer interchange does not support column dtype: ' + dtype);
}
const ARRAY_BUFFER_BYTE_LENGTH = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, 'byteLength').get;
const SHARED_ARRAY_BUFFER_BYTE_LENGTH = typeof SharedArrayBuffer === 'undefined'
  ? null
  : Object.getOwnPropertyDescriptor(SharedArrayBuffer.prototype, 'byteLength').get;
function isArrayBufferLike(value) {
  try { ARRAY_BUFFER_BYTE_LENGTH.call(value); return true; } catch {}
  if (SHARED_ARRAY_BUFFER_BYTE_LENGTH) {
    try { SHARED_ARRAY_BUFFER_BYTE_LENGTH.call(value); return true; } catch {}
  }
  return false;
}
function arrowBytes(value) {
  if (isArrayBufferLike(value)) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  throw new TypeError('Arrow buffers must be ArrayBuffers or typed-array views');
}
function arrowValidity(column, offset = 0) {
  if (!column.nullCount) return null;
  const bitmap = new Uint8Array(Math.ceil(column.length / 8));
  for (let i = 0; i < column.length; i++) {
    if (column.get(i) !== null) bitmap[i >> 3] |= 1 << (i & 7);
  }
  return bitmap;
}
function arrowPackValues(column, Type, copy) {
  if (column instanceof Column && column.stride === 1 && !copy && !column.readonly) {
    return { values: new Uint8Array(column.data.buffer, column.data.byteOffset + column.offset * Type.BYTES_PER_ELEMENT, column.length * Type.BYTES_PER_ELEMENT), copyBehavior: 'borrowed-view' };
  }
  const packed = new Type(column.length);
  for (let i = 0; i < column.length; i++) packed[i] = column.get(i) ?? 0;
  return { values: new Uint8Array(packed.buffer), copyBehavior: 'materialized' };
}
function arrowEncodeColumn(column, options = {}) {
  if (column.missingCount) throw new TypeError('Arrow validity buffers cannot preserve missing values separately from nulls');
  const type = arrowFieldType(column);
  const validity = arrowValidity(column);
  const buffers = [];
  let copyBehavior = 'materialized';
  if (type.name === 'int' && type.bitWidth === 64) {
    const Type = type.signed ? BigInt64Array : BigUint64Array;
    const values = new Type(column.length);
    for (let i = 0; i < column.length; i++) values[i] = column.get(i) ?? 0n;
    buffers.push(validity, new Uint8Array(values.buffer));
  } else if (type.name === 'int' || type.name === 'floatingpoint') {
    const dtype = column.dtype;
    const Type = dtype === 'uint8clamped' ? Uint8Array : ARROW_NUMERIC_DTYPES[dtype];
    const packed = arrowPackValues(column, Type, options.copy === true);
    buffers.push(validity, packed.values);
    copyBehavior = packed.copyBehavior;
  } else if (type.name === 'bool') {
    const values = new Uint8Array(Math.ceil(column.length / 8));
    for (let i = 0; i < column.length; i++) if (column.get(i) === true) values[i >> 3] |= 1 << (i & 7);
    buffers.push(validity, values);
  } else if (type.name === 'utf8') {
    const encoder = new TextEncoder();
    const offsets = new Int32Array(column.length + 1);
    const chunks = [];
    let byteLength = 0;
    for (let i = 0; i < column.length; i++) {
      const value = column.get(i);
      const bytes = value === null ? new Uint8Array(0) : encoder.encode(String(value));
      chunks.push(bytes);
      byteLength += bytes.byteLength;
      if (byteLength > 0x7fffffff) throw new RangeError('Arrow UTF-8 column exceeds the 32-bit offset limit');
      offsets[i + 1] = byteLength;
    }
    const values = new Uint8Array(byteLength);
    let cursor = 0;
    for (const chunk of chunks) { values.set(chunk, cursor); cursor += chunk.byteLength; }
    buffers.push(validity, new Uint8Array(offsets.buffer), values);
  } else if (type.name === 'timestamp') {
    const values = new BigInt64Array(column.length);
    for (let i = 0; i < column.length; i++) {
      const value = column.get(i);
      values[i] = value === null ? 0n : BigInt(isDate(value) ? dateMilliseconds(value) : Number(value));
    }
    buffers.push(validity, new Uint8Array(values.buffer));
  }
  const metadata = column.dtype === 'uint8clamped' ? { 'crossjs.dtype': 'uint8clamped' } : undefined;
  return {
    field: { name: column.name, nullable: column.nullCount > 0, type, ...(metadata ? { metadata } : {}) },
    column: { name: column.name, length: column.length, offset: 0, nullCount: column.nullCount, buffers, copyBehavior }
  };
}
function arrowDecodeColumn(field, entry, options = {}) {
  if (!field || typeof field.name !== 'string' || !entry || entry.name !== field.name || !Array.isArray(entry.buffers)) throw new TypeError('invalid Arrow field/column entry');
  const length = entry.length, offset = entry.offset ?? 0;
  if (!Number.isSafeInteger(length) || length < 0 || !Number.isSafeInteger(offset) || offset < 0) throw new RangeError('invalid Arrow array length or offset');
  const type = field.type;
  if (!type || typeof type.name !== 'string') throw new TypeError('invalid Arrow field type');
  const validity = entry.buffers[0] == null ? null : arrowBytes(entry.buffers[0]);
  if (validity && validity.byteLength < Math.ceil((offset + length) / 8)) throw new RangeError('Arrow validity bitmap is too short');
  const nullMask = new Uint8Array(length);
  let nullCount = 0;
  for (let i = 0; i < length; i++) {
    const valid = !validity || ((validity[(offset + i) >> 3] >> ((offset + i) & 7)) & 1) === 1;
    if (!valid) { nullMask[i] = 1; nullCount++; }
  }
  if (field.nullable === false && nullCount > 0) throw new TypeError('non-nullable Arrow field contains null values');
  if (entry.nullCount !== undefined && entry.nullCount !== nullCount) throw new RangeError('Arrow nullCount does not match validity bitmap');
  const copy = options.copy === true;
  if (type.name === 'int' || type.name === 'floatingpoint' || type.name === 'timestamp') {
    let dtype, Type;
    if (type.name === 'floatingpoint') {
      dtype = type.precision === 'SINGLE' ? 'float32' : type.precision === 'DOUBLE' ? 'float64' : null;
      Type = dtype && ARROW_NUMERIC_DTYPES[dtype];
    } else if (type.name === 'timestamp') {
      if (type.unit !== 'MILLISECOND' || (type.timezone !== undefined && type.timezone !== null)) throw new TypeError('only timezone-naive millisecond Arrow timestamps are supported');
      dtype = 'date'; Type = BigInt64Array;
    } else if (type.name === 'int') {
      if (typeof type.signed !== 'boolean') throw new TypeError('Arrow integer signedness must be boolean');
      if (type.bitWidth === 64) {
        dtype = 'bigint'; Type = type.signed ? BigInt64Array : BigUint64Array;
      } else {
        const bits = type.bitWidth;
        dtype = (type.signed ? 'int' : 'uint') + bits;
        if (field.metadata?.['crossjs.dtype'] === 'uint8clamped') {
          if (bits !== 8 || type.signed !== false) throw new TypeError('uint8clamped metadata requires an unsigned 8-bit Arrow integer');
          dtype = 'uint8clamped';
        }
        Type = ARROW_NUMERIC_DTYPES[dtype];
      }
    }
    if (!Type || !dtype) throw new TypeError('unsupported Arrow numeric type');
    const data = arrowBytes(entry.buffers[1]);
    const start = (offset * Type.BYTES_PER_ELEMENT);
    if (data.byteLength < start + length * Type.BYTES_PER_ELEMENT || (data.byteOffset + start) % Type.BYTES_PER_ELEMENT) throw new RangeError('Arrow values buffer is too short or misaligned');
    let values = new Type(data.buffer, data.byteOffset + start, length);
    if (copy) values = new Type(values);
    if (type.name === 'timestamp') {
      const decoded = Array.from(values, (value, i) => {
        if (nullMask[i]) return null;
        const milliseconds = Number(value), date = new Date(milliseconds);
        if (!Number.isSafeInteger(milliseconds) || Number.isNaN(date.getTime())) throw new RangeError('Arrow timestamp is outside the JavaScript Date range');
        return date;
      });
      return new ValueColumn(decoded, { name: field.name, dtype: 'date', readonly: options.readonly === true });
    }
    if (dtype === 'bigint') {
      const decoded = Array.from(values, (value, i) => nullMask[i] ? null : value);
      return new ValueColumn(decoded, { name: field.name, dtype: 'bigint', readonly: options.readonly === true });
    }
    const storage = new NumericStorage(dtype === 'uint8clamped' ? new Uint8ClampedArray(values.buffer, values.byteOffset, values.length) : values, { dtype, copy: false, ownership: copy ? 'owned' : undefined, readonly: options.readonly === true });
    return new Column(storage, { name: field.name, nullMask, readonly: options.readonly === true });
  }
  if (type.name === 'bool') {
    const data = arrowBytes(entry.buffers[1]);
    if (data.byteLength < Math.ceil((offset + length) / 8)) throw new RangeError('Arrow boolean values bitmap is too short');
    const values = [];
    for (let i = 0; i < length; i++) values.push(nullMask[i] ? null : (((data[(offset + i) >> 3] >> ((offset + i) & 7)) & 1) === 1));
    return new ValueColumn(values, { name: field.name, dtype: 'boolean', readonly: options.readonly === true });
  }
  if (type.name === 'utf8') {
    const offsetsBytes = arrowBytes(entry.buffers[1]);
    const values = arrowBytes(entry.buffers[2]);
    if ((offsetsBytes.byteOffset % 4) !== 0 || offsetsBytes.byteLength < (offset + length + 1) * 4) throw new RangeError('Arrow UTF-8 offsets buffer is invalid');
    const offsets = new Int32Array(offsetsBytes.buffer, offsetsBytes.byteOffset, offsetsBytes.byteLength / 4);
    const base = offsets[offset], end = offsets[offset + length];
    if (base < 0 || end < base || end > values.byteLength) throw new RangeError('Arrow UTF-8 values offsets are out of bounds');
    const decoder = new TextDecoder('utf-8', { fatal: true }), decoded = [];
    for (let i = 0; i < length; i++) {
      const start = offsets[offset + i], stop = offsets[offset + i + 1];
      if (start < base || stop < start || stop > end) throw new RangeError('Arrow UTF-8 offsets are not monotonic');
      decoded.push(nullMask[i] ? null : decoder.decode(values.subarray(start, stop)));
    }
    return new ValueColumn(decoded, { name: field.name, dtype: 'string', readonly: options.readonly === true });
  }
  throw new TypeError('unsupported Arrow type: ' + type.name);
}


function arrowDTypeFromField(field) {
  const type = field && field.type;
  if (!type || typeof type.name !== 'string') throw new TypeError('invalid Arrow field type');
  if (type.name === 'floatingpoint') {
    if (type.precision === 'SINGLE') return 'float32';
    if (type.precision === 'DOUBLE') return 'float64';
  } else if (type.name === 'timestamp') {
    if (type.unit === 'MILLISECOND' && (type.timezone === undefined || type.timezone === null)) return 'date';
  } else if (type.name === 'int') {
    if (typeof type.signed !== 'boolean') throw new TypeError('Arrow integer signedness must be boolean');
    if (type.bitWidth === 64) return 'bigint';
    if (field.metadata && field.metadata['crossjs.dtype'] === 'uint8clamped') {
      if (type.bitWidth !== 8 || type.signed !== false) throw new TypeError('uint8clamped metadata requires an unsigned 8-bit Arrow integer');
      return 'uint8clamped';
    }
    const dtype = (type.signed ? 'int' : 'uint') + type.bitWidth;
    if (Object.prototype.hasOwnProperty.call(ARROW_NUMERIC_DTYPES, dtype)) return dtype;
  } else if (type.name === 'bool') return 'boolean';
  else if (type.name === 'utf8') return 'string';
  throw new TypeError('unsupported Arrow field type: ' + type.name);
}

function valueToken(value) {
  if (value === null) return ['null'];
  if (typeof value === 'bigint') return ['bigint', value.toString()];
  if (Number.isNaN(value)) return ['nan'];
  if (value === Infinity) return ['infinity'];
  if (value === -Infinity) return ['-infinity'];
  return ['number', value];
}

class ValueColumn {
  constructor(values, options = {}) {
    this.values = Array.from(values, cloneValue);
    this.name = options.name || null;
    this.length = this.values.length;
    this.dtype = options.dtype || inferValueType(this.values);
    getDTypeInfo(this.dtype);
    this.memoryDomain = 'host'; this.ownership = 'owned';
    this.readonly = options.readonly === true;
  }
  get(i) { if (!Number.isInteger(i)) throw new TypeError('index must be an integer'); const n=i<0?i+this.length:i; if(n<0||n>=this.length) throw new RangeError('index out of range'); return cloneValue(this.values[n]); }
  set(i,v) { if(this.readonly) throw new TypeError('column is read-only'); const n=i<0?i+this.length:i; if(n<0||n>=this.length) throw new RangeError('index out of range'); this.values[n]=cloneValue(v); return this; }
  toArray() { return this.values.map(cloneValue); }
  slice(start=0,end=this.length,step=1) { if(![start,end,step].every(Number.isInteger)||step<=0) throw new RangeError('invalid slice'); start=start<0?Math.max(this.length+start,0):Math.min(start,this.length); end=end<0?Math.max(this.length+end,0):Math.min(end,this.length); const out=[]; for(let i=start;i<end;i+=step) out.push(this.values[i]); return new ValueColumn(out,{name:this.name,dtype:this.dtype,readonly:this.readonly}); }
  get nullCount() { return this.values.reduce((n,v)=>n+(v===null?1:0),0); }
  get missingCount() { return this.values.reduce((n,v)=>n+(v===undefined?1:0),0); }

  toJSON() { return { name:this.name, dtype:this.dtype, values:this.values.map(v=>isDate(v)?{__crossjsDate:cloneDate(v).toISOString()}:v===undefined?{__crossjsMissing:true}:typeof v==='number'&&!Number.isFinite(v)?{__crossjsNumber:String(v)}:typeof v==='bigint'?{__crossjsBigInt:String(v)}:v) }; }
}
Object.defineProperty(ValueColumn.prototype, VALUE_COLUMN_BRAND, { value: true });
function inferValueType(values) {
  const types = new Set(values.filter(v=>v!==null&&v!==undefined).map(v=>isDate(v)?'date':typeof v));
  if (!types.size) return 'float64';
  if (types.size===1 && types.has('number')) return 'float64';
  if (types.size===1 && ['string','boolean','bigint','date'].includes([...types][0])) return [...types][0];
  return 'mixed';
}
function makeColumn(values, name, dtype) {
  const list=Array.from(values);
  const numeric = dtype === undefined
    ? list.every(value => value === null || value === undefined || typeof value === 'number')
    : Object.prototype.hasOwnProperty.call(NUMERIC_DTYPES, dtype);
  return numeric ? Column.from(list,{name,dtype:dtype||'float64'}) : new ValueColumn(list,{name,dtype});
}

function normalizeName(name) {
  if (typeof name !== 'string' || name.length === 0) throw new TypeError('column names must be non-empty strings');
  return name;
}
function asColumn(value, name, dtype) {
  if (value instanceof ValueColumn || Boolean(value && value[VALUE_COLUMN_BRAND] === true)) {
    if (value.name === name && (!dtype || value.dtype === dtype)) return value;
    return new ValueColumn(value.toArray(), { name, dtype: dtype || value.dtype, readonly: value.readonly });
  }
  if (value instanceof Column || Boolean(value && value[COLUMN_BRAND] === true)) {
    if (value.name === name) return value;
    return new Column(value.data, {
      name, dtype: value.dtype, ownership: value.ownership, readonly: value.readonly,
      offset: value.offset, stride: value.stride, length: value.length,
      nullMask: value.nullMask, maskOffset: value.maskOffset, maskStride: value.maskStride,
      missingMask: value.missingMask, missingOffset: value.missingOffset, missingStride: value.missingStride
    });
  }
  if (value == null || typeof value[Symbol.iterator] !== 'function') throw new TypeError('column ' + name + ' must be a Column or iterable');
  const values = Array.from(value);
  const numeric = dtype === undefined
    ? values.every(item => item === null || item === undefined || typeof item === 'number')
    : Object.prototype.hasOwnProperty.call(NUMERIC_DTYPES, dtype);
  return numeric ? Column.from(values, { name, dtype }) : new ValueColumn(values, { name, dtype });
}

/**
 * Column-oriented table composed of nullable numeric and primitive-value columns.
 * Operations preserve column storage where a view is possible.
 * @publicApi
 * @module util.table
 */

function cloneIndexLabel(value) {
  if (isDate(value)) return cloneDate(value, 'index Date labels must be valid');
  if(value===null||value===undefined||['string','number','bigint','boolean'].includes(typeof value))return value;
  throw new TypeError('index labels must be primitive scalars or Date objects');
}
function indexLabelsEqual(left,right) {
  if(isDate(left)||isDate(right))return isDate(left)&&isDate(right)&&dateMilliseconds(left)===dateMilliseconds(right);
  return left===right||(typeof left==='number'&&typeof right==='number'&&Number.isNaN(left)&&Number.isNaN(right));
}
function encodeIndexLabel(value) {
  if(isDate(value))return {__crossjsDate:cloneDate(value).toISOString()};
  if(value===undefined)return {__crossjsMissing:true};
  if(typeof value==='number'&&!Number.isFinite(value))return {__crossjsNumber:String(value)};
  if(typeof value==='bigint')return {__crossjsBigInt:String(value)};
  return value;
}
function decodeIndexLabel(value) {
  if(value&&value.__crossjsDate)return new Date(value.__crossjsDate);
  if(value&&value.__crossjsMissing===true)return undefined;
  if(value&&value.__crossjsNumber)return Number(value.__crossjsNumber);
  if(value&&value.__crossjsBigInt)return BigInt(value.__crossjsBigInt);
  return value;
}
/**
 * Immutable row-label index. Duplicate labels are preserved and positional
 * access remains separate from label lookup.
 * @publicApi
 * @class TableIndex
 * @module util.table
 */
class TableIndex {
  #labels;
  constructor(labels,options={}) {
    if(!labels||typeof labels[Symbol.iterator]!=='function')throw new TypeError('index labels must be iterable');
    if(!options||typeof options!=='object'||Array.isArray(options))throw new TypeError('index options must be an object');
    this.#labels=Object.freeze(Array.from(labels,cloneIndexLabel));
    this.name=options.name==null?null:String(options.name);
    Object.freeze(this);
  }
  get length(){return this.#labels.length;}
  getAt(position){
    if(!Number.isInteger(position))throw new TypeError('index position must be an integer');
    const normalized=position<0?position+this.length:position;
    if(normalized<0||normalized>=this.length)throw new RangeError('index position out of range');
    return cloneIndexLabel(this.#labels[normalized]);
  }
  positionsOf(label){const normalized=cloneIndexLabel(label),positions=[];for(let i=0;i<this.length;i++)if(indexLabelsEqual(this.#labels[i],normalized))positions.push(i);return positions;}
  positionOf(label){const positions=this.positionsOf(label);return positions.length?positions[0]:-1;}
  slice(start=0,end=this.length,step=1){
    if(![start,end,step].every(Number.isInteger)||step<=0)throw new RangeError('invalid index slice');
    start=start<0?Math.max(this.length+start,0):Math.min(start,this.length);
    end=end<0?Math.max(this.length+end,0):Math.min(end,this.length);
    const labels=[];for(let i=start;i<end;i+=step)labels.push(this.#labels[i]);
    return new TableIndex(labels,{name:this.name});
  }
  take(indices){if(!Array.isArray(indices))throw new TypeError('index positions must be an array');return new TableIndex(indices.map(position=>this.getAt(position)),{name:this.name});}
  toArray(){return this.#labels.map(cloneIndexLabel);}
  *[Symbol.iterator](){for(const label of this.#labels)yield cloneIndexLabel(label);}
  equals(other){if(!isTableIndex(other)||typeof other.toArray!=='function')return false;const labels=other.toArray();return Array.isArray(labels)&&this.length===labels.length&&this.#labels.every((value,i)=>indexLabelsEqual(value,labels[i]));}
  toJSON(){return {type:'crossjs.table-index',version:1,name:this.name,values:this.#labels.map(encodeIndexLabel)};}
  static fromJSON(value){
    if(!value||value.type!=='crossjs.table-index'||value.version!==1||!Array.isArray(value.values))throw new TypeError('invalid TableIndex JSON');
    return new TableIndex(value.values.map(decodeIndexLabel),{name:value.name});
  }
}
Object.defineProperty(TableIndex.prototype, TABLE_INDEX_BRAND, { value: true });

class Table {
  constructor(columns, options = {}) {
    const normalized = new Map();
    let rowCount = options.rowCount;
    for (const [rawName, rawColumn] of entriesOf(columns)) {
      const name = normalizeName(rawName);
      if (normalized.has(name)) throw new TypeError('duplicate column: ' + name);
      const column = asColumn(rawColumn, name, options.dtypes && options.dtypes[name]);
      if (rowCount === undefined) rowCount = column.length;
      if (column.length !== rowCount) throw new RangeError('all columns must have the same length');
      normalized.set(name, column);
    }
    if (rowCount === undefined) rowCount = 0;
    if (!Number.isSafeInteger(rowCount) || rowCount < 0) throw new RangeError('rowCount must be a non-negative safe integer');
    const index=options.index==null?new TableIndex(Array.from({length:rowCount},(_,i)=>i)):isTableIndex(options.index)?options.index:new TableIndex(options.index,{name:options.index&&options.index.name});
    if(index.length!==rowCount)throw new RangeError('index length must match table rowCount');
    this._columns=normalized;
    Object.defineProperty(this,'index',{value:index,enumerable:true,writable:false,configurable:false});
    this.rowCount=rowCount;
    this.columnCount = normalized.size;
    this.names = Object.freeze(Array.from(normalized.keys()));
    this.readonly = Array.from(normalized.values()).some((column) => column.readonly);
  }

  static fromColumns(columns, options = {}) {
    return new Table(columns, options);
  }

  static fromRows(rows, options = {}) {
    if (!Array.isArray(rows)) throw new TypeError('rows must be an array');
    if (rows.length === 0) return new Table({}, { ...options, rowCount: 0 });
    if (!rows[0] || typeof rows[0] !== 'object' || Array.isArray(rows[0])) throw new TypeError('rows must contain plain objects');
    const names = Object.keys(rows[0]);
    const values = Object.fromEntries(names.map((name) => [name, []]));
    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      if (!row || typeof row !== 'object' || Array.isArray(row)) throw new TypeError('row ' + index + ' must be an object');
      const keys = Object.keys(row);
      if (keys.length !== names.length || names.some((name) => !Object.prototype.hasOwnProperty.call(row, name))) {
        throw new TypeError('all rows must have the same columns in the same schema');
      }
      for (const name of names) values[name].push(row[name]);
    }
    const columns = new Map(names.map((name) => [name, makeColumn(values[name], name, options.dtypes && options.dtypes[name])]));
    return new Table(columns, { ...options, rowCount: rows.length });
  }

  static fromJSON(value, options = {}) {
    if (!value || value.type !== 'crossjs.table' || ![1, 2].includes(value.version) || !Array.isArray(value.columns)) {
      throw new TypeError('invalid table JSON');
    }
    const columns = new Map();
    for (const entry of value.columns) {
      if (!entry || typeof entry.name !== 'string' || columns.has(entry.name)) throw new TypeError('invalid table column entry');
      if (Array.isArray(entry.values)) {
        const values = entry.values.map(v => v && v.__crossjsDate ? new Date(v.__crossjsDate) : v && v.__crossjsMissing === true ? undefined : v && v.__crossjsNumber ? Number(v.__crossjsNumber) : v && v.__crossjsBigInt ? BigInt(v.__crossjsBigInt) : v);
        if (Object.prototype.hasOwnProperty.call(NUMERIC_DTYPES, entry.dtype)) columns.set(entry.name, Column.fromJSON({ ...entry, values }, options));
        else columns.set(entry.name, new ValueColumn(values, { name: entry.name, dtype: entry.dtype }));
      } else columns.set(entry.name, Column.fromJSON(entry, options));
    }
    return new Table(columns, { rowCount: value.rowCount, index: value.index ? TableIndex.fromJSON(value.index) : undefined });
  }

  positionOf(label) { return this.index.positionOf(label); }
  positionsOf(label) { return this.index.positionsOf(label); }
  loc(label) { return this.take(this.index.positionsOf(label)); }

  has(name) { return this._columns.has(name); }

  column(name) {
    if (!this._columns.has(name)) throw new RangeError('unknown column: ' + name);
    return this._columns.get(name);
  }

  get(rowIndex, name) {
    if (!Number.isInteger(rowIndex)) throw new TypeError('row index must be an integer');
    const index = rowIndex < 0 ? rowIndex + this.rowCount : rowIndex;
    if (index < 0 || index >= this.rowCount) throw new RangeError('row index out of range');
    return this.column(name).get(index);
  }

  row(rowIndex) {
    if (!Number.isInteger(rowIndex)) throw new TypeError('row index must be an integer');
    const index = rowIndex < 0 ? rowIndex + this.rowCount : rowIndex;
    if (index < 0 || index >= this.rowCount) throw new RangeError('row index out of range');
    const result = {};
    for (const name of this.names) result[name] = this._columns.get(name).get(index);
    return result;
  }

  toRows() {
    return Array.from({ length: this.rowCount }, (_, index) => this.row(index));
  }

  select(names) {
    if (!Array.isArray(names) || names.some((name) => typeof name !== 'string')) throw new TypeError('names must be an array of strings');
    const selected = new Map();
    for (const name of names) {
      if (selected.has(name)) throw new TypeError('duplicate selected column: ' + name);
      selected.set(name, this.column(name));
    }
    return new Table(selected, { rowCount: this.rowCount, index: this.index });
  }

  drop(names) {
    const removed = new Set(Array.isArray(names) ? names : [names]);
    for (const name of removed) if (!this.has(name)) throw new RangeError('unknown column: ' + name);
    return new Table(new Map(this.names.filter((name) => !removed.has(name)).map((name) => [name, this.column(name)])), { rowCount: this.rowCount, index: this.index });
  }

  slice(start = 0, end = this.rowCount, step = 1) {
    if (![start, end, step].every(Number.isInteger) || step <= 0) throw new RangeError('invalid table slice');
    start = start < 0 ? Math.max(this.rowCount + start, 0) : Math.min(start, this.rowCount);
    end = end < 0 ? Math.max(this.rowCount + end, 0) : Math.min(end, this.rowCount);
    const columns = new Map(this.names.map((name) => [name, this.column(name).slice(start, end, step)]));
    return new Table(columns, { rowCount: Math.max(0, Math.ceil((end - start) / step)), index: this.index.slice(start, end, step) });
  }

  filter(predicate) {
    if (typeof predicate !== 'function') throw new TypeError('predicate must be a function');
    const indices = [];
    for (let index = 0; index < this.rowCount; index++) if (predicate(this.row(index), index)) indices.push(index);
    const columns = new Map();
    for (const name of this.names) {
      const source = this.column(name);
      columns.set(name, makeColumn(indices.map((index) => source.get(index)), name, source.dtype));
    }
    return new Table(columns, { rowCount: indices.length, index: this.index.take(indices) });
  }

  withColumn(name, values, options = {}) {
    normalizeName(name);
    if (this.has(name)) throw new TypeError('column already exists: ' + name);
    const column = asColumn(values, name, options.dtype);
    if (column.length !== this.rowCount) throw new RangeError('new column length must match table rowCount');
    const columns = new Map(this.names.map((key) => [key, this.column(key)]));
    columns.set(name, column);
    return new Table(columns, { rowCount: this.rowCount, index: this.index });
  }

  rename(mapping) {
    if (!mapping || typeof mapping !== 'object' || Array.isArray(mapping)) throw new TypeError('mapping must be an object');
    const columns = new Map();
    for (const name of this.names) {
      const next = Object.prototype.hasOwnProperty.call(mapping, name) ? normalizeName(mapping[name]) : name;
      if (columns.has(next)) throw new TypeError('renaming creates duplicate column: ' + next);
      columns.set(next, this.column(name));
    }
    return new Table(columns, { rowCount: this.rowCount, index: this.index });
  }


  groupBy(keys) {
    const names = Array.isArray(keys) ? keys.slice() : [keys];
    if (!names.length || names.some((name) => typeof name !== 'string')) throw new TypeError('group keys must be column names');
    for (const name of names) this.column(name);
    const groups = new Map();
    for (let i = 0; i < this.rowCount; i++) {
      const values = names.map((name) => this.get(i, name));
      const token = JSON.stringify(values.map(valueToken));
      if (!groups.has(token)) groups.set(token, { key: names.length === 1 ? values[0] : values, indices: [] });
      groups.get(token).indices.push(i);
    }
    return Array.from(groups.values(), (group) => ({ key: group.key, table: this.take(group.indices) }));
  }

  aggregate(specs, options = {}) {
    if (!specs || typeof specs !== 'object' || Array.isArray(specs)) throw new TypeError('aggregate specs must be an object');
    const by = options.by == null ? [] : (Array.isArray(options.by) ? options.by : [options.by]);
    for (const name of by) this.column(name);
    const entries = Object.entries(specs);
    if (!entries.length) throw new TypeError('at least one aggregate is required');
    const groups = by.length ? this.groupBy(by) : [{ key: null, table: this }];
    const rows = groups.map((group) => {
      const row = {};
      if (by.length === 1) row[by[0]] = group.key;
      else if (by.length > 1) by.forEach((name, index) => { row[name] = group.key[index]; });
      for (const [output, spec] of entries) {
        if (!spec || typeof spec !== 'object' || typeof spec.column !== 'string') throw new TypeError('aggregate ' + output + ' requires a column');
        const op = spec.op || 'sum', column = group.table.column(spec.column);
        const values = column.toArray().filter((value) => value != null);
        if (op === 'count') row[output] = values.length;
        else if (op === 'sum') {
          const zero = column.dtype === 'bigint' ? 0n : 0;
          row[output] = values.reduce((sum, value) => sum + value, zero);
        } else if (op === 'mean') {
          if (column.dtype === 'bigint') throw new TypeError('mean aggregation does not support bigint columns');
          row[output] = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
        } else if (op === 'min') row[output] = values.length ? values.reduce((best, value) => Number.isNaN(best) || Number.isNaN(value) ? NaN : value < best ? value : best) : null;
        else if (op === 'max') row[output] = values.length ? values.reduce((best, value) => Number.isNaN(best) || Number.isNaN(value) ? NaN : value > best ? value : best) : null;
        else throw new TypeError('unsupported aggregate operation: ' + op);
      }
      return row;
    });
    return Table.fromRows(rows);
  }

  sortBy(specs, options = {}) {
    const list = (Array.isArray(specs) ? specs : [specs]).map((spec) => typeof spec === 'string' ? { column: spec } : spec);
    if (!list.length) return this;
    for (const spec of list) {
      if (!spec || typeof spec.column !== 'string') throw new TypeError('sort specs require column names');
      this.column(spec.column);
      if (spec.direction != null && !['asc', 'desc'].includes(spec.direction)) throw new TypeError('sort direction must be asc or desc');
      if (spec.nulls != null && !['first', 'last'].includes(spec.nulls)) throw new TypeError('nulls must be first or last');
    }
    const indices = Array.from({ length: this.rowCount }, (_, i) => i);
    indices.sort((a, b) => {
      for (const spec of list) {
        const av = this.get(a, spec.column), bv = this.get(b, spec.column);
        if (av == null || bv == null) {
          if (av == null && bv == null) continue;
          const first = (spec.nulls || options.nulls || 'last') === 'first';
          return av == null ? (first ? -1 : 1) : (first ? 1 : -1);
        }
        const aNaN = typeof av === 'number' && Number.isNaN(av);
        const bNaN = typeof bv === 'number' && Number.isNaN(bv);
        if (aNaN || bNaN) {
          if (aNaN && bNaN) continue;
          return aNaN ? 1 : -1;
        }
        if (av !== bv) { const result = av < bv ? -1 : 1; return spec.direction === 'desc' ? -result : result; }
      }
      return a - b;
    });
    return this.take(indices);
  }

  distinct(keys = this.names) {
    const names = Array.isArray(keys) ? keys : [keys];
    for (const name of names) this.column(name);
    const seen = new Set(), indices = [];
    for (let i = 0; i < this.rowCount; i++) {
      const token = JSON.stringify(names.map((name) => {
        const value = this.get(i, name);
        return valueToken(value);
      }));
      if (!seen.has(token)) { seen.add(token); indices.push(i); }
    }
    return this.take(indices);
  }

  take(indices) {
    if (!Array.isArray(indices)) throw new TypeError('indices must be an array');
    const normalized = indices.map((index) => {
      if (!Number.isInteger(index)) throw new TypeError('row indices must be integers');
      const value = index < 0 ? index + this.rowCount : index;
      if (value < 0 || value >= this.rowCount) throw new RangeError('row index out of range');
      return value;
    });
    const columns = new Map();
    for (const name of this.names) {
      const source = this.column(name);
      columns.set(name, makeColumn(normalized.map((index) => source.get(index)), name, source.dtype));
    }
    return new Table(columns, { rowCount: normalized.length, index: this.index.take(normalized) });
  }

  join(other, options = {}) {
    if (!isTable(other)) throw new TypeError('other must be a Table');
    const how = options.how || 'inner';
    if (!['inner', 'left', 'right', 'full'].includes(how)) throw new TypeError('join how must be inner, left, right or full');
    const keys = options.on == null ? this.names.filter((name) => other.has(name)) : (Array.isArray(options.on) ? options.on : [options.on]);
    if (!keys.length) throw new TypeError('join requires at least one key');
    for (const key of keys) { this.column(key); other.column(key); }
    const suffixes = options.suffixes || ['_left', '_right'];
    if (!Array.isArray(suffixes) || suffixes.length !== 2) throw new TypeError('suffixes must contain two strings');
    const rightNames = other.names.filter((name) => !keys.includes(name));
    const outputNames = this.names.concat(rightNames.map((name) => this.has(name) ? name + suffixes[1] : name));
    const leftRows = this.toRows(), rightRows = other.toRows(), buckets = new Map();
    const keyOf = (row) => JSON.stringify(keys.map((name) => valueToken(row[name])));
    rightRows.forEach((row, index) => {
      if (keys.some((name) => row[name] == null)) return;
      const token = keyOf(row);
      if (!buckets.has(token)) buckets.set(token, []);
      buckets.get(token).push(index);
    });
    const matchedRight = new Set(), rows = [], indexLabels = [];
    const append = (left, right, leftPosition, rightPosition) => {
      const row = {};
      for (const name of this.names) row[name] = left ? left[name] : (keys.includes(name) && right ? right[name] : null);
      for (const name of rightNames) row[this.has(name) ? name + suffixes[1] : name] = right ? right[name] : null;
      rows.push(row);
      // A joined row retains the label of its left source row. A right-only
      // row retains its right source label. Duplicate matches may therefore
      // intentionally repeat the same index label.
      indexLabels.push(left ? this.index.getAt(leftPosition) : other.index.getAt(rightPosition));
    };
    for (let leftPosition = 0; leftPosition < leftRows.length; leftPosition++) {
      const left = leftRows[leftPosition];
      const matches = keys.some((name) => left[name] == null) ? [] : (buckets.get(keyOf(left)) || []);
      if (!matches.length && (how === 'left' || how === 'full')) append(left, null, leftPosition, -1);
      for (const rightPosition of matches) {
        matchedRight.add(rightPosition);
        append(left, rightRows[rightPosition], leftPosition, rightPosition);
      }
    }
    if (how === 'right' || how === 'full') {
      rightRows.forEach((right, rightPosition) => {
        if (!matchedRight.has(rightPosition)) append(null, right, -1, rightPosition);
      });
    }
    const indexName = this.index.name == null ? other.index.name : this.index.name;
    return Table.fromRows(
      rows.map((row) => Object.fromEntries(outputNames.map((name) => [name, row[name]]))),
      { index: new TableIndex(indexLabels, { name: indexName }) }
    );
  }


  toCSV(options = {}) {
    const delimiter = options.delimiter || ',';
    if (typeof delimiter !== 'string' || delimiter.length !== 1) throw new TypeError('delimiter must be one character');
    const quote = (value) => {
      const s = value == null ? '' : isDate(value) ? cloneDate(value).toISOString() : String(value);
      return /[\r\n"]/.test(s) || s.includes(delimiter) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    return [this.names.map(quote).join(delimiter), ...this.toRows().map(row => this.names.map(name => quote(row[name])).join(delimiter))].join(options.lineEnding || '\n');
  }

  static fromCSV(text, options = {}) {
    if (typeof text !== 'string') throw new TypeError('CSV input must be a string');
    const delimiter = options.delimiter || ',';
    if (typeof delimiter !== 'string' || delimiter.length !== 1) throw new TypeError('delimiter must be one character');
    const rows = []; let row = [], field = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (ch === '"') quoted = false;
        else field += ch;
      } else if (ch === '"' && field === '') quoted = true;
      else if (ch === delimiter) { row.push(field); field = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\\r' && text[i + 1] === '\n') i++; row.push(field); rows.push(row); row = []; field = ''; }
      else field += ch;
    }
    if (quoted) throw new TypeError('unterminated quoted CSV field');
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    if (!rows.length) return new Table({});
    const names = rows.shift();
    if (new Set(names).size !== names.length) throw new TypeError('duplicate CSV header');
    const data = rows.filter(r => !(r.length === 1 && r[0] === ''));
    for (const r of data) if (r.length !== names.length) throw new TypeError('CSV row width does not match header');
    return Table.fromRows(data.map(r => Object.fromEntries(names.map((name, i) => [name, r[i] === '' ? null : r[i]]))));
  }

  /**
   * Export Arrow-compatible primitive array buffers. This is not Arrow IPC or the C Data Interface.
   * Numeric contiguous columns can be exposed as borrowed views; other layouts are materialized.
   */
  toArrowBuffers(options = {}) {
    const encoded = this.names.map(name => arrowEncodeColumn(this.column(name), options));
    return {
      format: 'crossjs.arrow-buffer-table',
      version: 1,
      schema: { fields: encoded.map(item => item.field) },
      rowCount: this.rowCount,
      columns: encoded.map(item => item.column)
    };
  }

  /**
   * Import the supported primitive subset of the CrossJS Arrow buffer-table representation.
   */
  static fromArrowBuffers(value, options = {}) {
    if (!value || value.format !== 'crossjs.arrow-buffer-table' || value.version !== 1 ||
        !value.schema || !Array.isArray(value.schema.fields) || !Array.isArray(value.columns) ||
        value.schema.fields.length !== value.columns.length ||
        !Number.isSafeInteger(value.rowCount) || value.rowCount < 0) {
      throw new TypeError('invalid Arrow buffer-table descriptor');
    }
    const columns = new Map();
    for (let i = 0; i < value.columns.length; i++) {
      const field = value.schema.fields[i], entry = value.columns[i];
      if (entry.length !== value.rowCount) throw new RangeError('Arrow column length does not match rowCount');
      if (columns.has(field.name)) throw new TypeError('duplicate Arrow field: ' + field.name);
      columns.set(field.name, arrowDecodeColumn(field, entry, options));
    }
    return new Table(columns, { rowCount: value.rowCount });
  }

  /** Export Arrow-style chunked columns; this is not an IPC stream. */
  toArrowChunkedBuffers(options = {}) {
    const chunkSize = options.chunkSize === undefined ? 65536 : options.chunkSize;
    if (!Number.isSafeInteger(chunkSize) || chunkSize <= 0) throw new RangeError('chunkSize must be a positive safe integer');
    const encoded = this.names.map(name => {
      const source = this.column(name);
      const field = { name, nullable: source.nullCount > 0, type: arrowFieldType(source) };
      if (source.dtype === 'uint8clamped') field.metadata = { 'crossjs.dtype': 'uint8clamped' };
      const chunks = [];
      if (this.rowCount === 0) chunks.push(arrowEncodeColumn(source.slice(0, 0), options).column);
      else for (let start = 0; start < this.rowCount; start += chunkSize) {
        chunks.push(arrowEncodeColumn(source.slice(start, Math.min(this.rowCount, start + chunkSize)), options).column);
      }
      return { field, column: { name, length: source.length, nullCount: source.nullCount, chunks } };
    });
    return { format: 'crossjs.arrow-chunked-table', version: 1, schema: { fields: encoded.map(item => item.field) }, rowCount: this.rowCount, columns: encoded.map(item => item.column) };
  }

  /** Import chunked primitive arrays and concatenate them into a contiguous Table. */
  static fromArrowChunkedBuffers(value, options = {}) {
    if (!value || value.format !== 'crossjs.arrow-chunked-table' || value.version !== 1 || !value.schema || !Array.isArray(value.schema.fields) || !Array.isArray(value.columns) || value.schema.fields.length !== value.columns.length || !Number.isSafeInteger(value.rowCount) || value.rowCount < 0) throw new TypeError('invalid Arrow chunked-table descriptor');
    const columns = new Map();
    for (let i = 0; i < value.columns.length; i++) {
      const field = value.schema.fields[i], entry = value.columns[i];
      if (!field || typeof field.name !== 'string' || !entry || entry.name !== field.name || !Array.isArray(entry.chunks)) throw new TypeError('invalid Arrow chunked column');
      if (columns.has(field.name)) throw new TypeError('duplicate Arrow field: ' + field.name);
      const values = []; let nullCount = 0, dtype;
      for (const chunk of entry.chunks) {
        if (!chunk || chunk.name !== field.name || !Number.isSafeInteger(chunk.length) || chunk.length < 0) throw new TypeError('invalid Arrow chunk');
        const decoded = arrowDecodeColumn(field, chunk, options);
        if (dtype !== undefined && decoded.dtype !== dtype) throw new TypeError('Arrow chunk dtype does not match field schema');
        dtype = decoded.dtype; nullCount += decoded.nullCount; for (const item of decoded.toArray()) values.push(item);
      }
      if (values.length !== entry.length || entry.length !== value.rowCount) throw new RangeError('Arrow chunk lengths do not match column or table rowCount');
      if (entry.nullCount !== undefined && entry.nullCount !== nullCount) throw new RangeError('Arrow chunked nullCount does not match chunks');
      if (field.nullable === false && nullCount > 0) throw new TypeError('non-nullable Arrow field contains null values');
      if (dtype === undefined) {
        if (entry.length !== 0) throw new RangeError('Arrow chunked column with no chunks must be empty');
        dtype = arrowDTypeFromField(field);
      }
      columns.set(field.name, makeColumn(values, field.name, dtype));
    }
    return new Table(columns, { rowCount: value.rowCount });
  }

  /** Export bounded-size Arrow record batches sharing one schema. */
  toArrowRecordBatches(options = {}) {
    const batchSize = options.batchSize === undefined ? 65536 : options.batchSize;
    if (!Number.isSafeInteger(batchSize) || batchSize <= 0) throw new RangeError('batchSize must be a positive safe integer');
    const count = Math.max(1, Math.ceil(this.rowCount / batchSize)), batches = [];
    const schema = { fields: this.names.map(name => {
      const column = this.column(name), field = { name, nullable: column.nullCount > 0, type: arrowFieldType(column) };
      if (column.dtype === 'uint8clamped') field.metadata = { 'crossjs.dtype': 'uint8clamped' };
      return field;
    }) };
    for (let index = 0; index < count; index++) {
      const start = index * batchSize, stop = Math.min(this.rowCount, start + batchSize);
      const batch = this.slice(start, stop).toArrowBuffers(options);
      batches.push({ rowCount: batch.rowCount, columns: batch.columns });
    }
    return { format: 'crossjs.arrow-record-batches', version: 1, schema, rowCount: this.rowCount, batches };
  }

  /** Validate and concatenate Arrow record batches into one CrossJS Table. */
  static fromArrowRecordBatches(value, options = {}) {
    if (!value || value.format !== 'crossjs.arrow-record-batches' || value.version !== 1 || !value.schema || !Array.isArray(value.schema.fields) || !Array.isArray(value.batches) || !Number.isSafeInteger(value.rowCount) || value.rowCount < 0) throw new TypeError('invalid Arrow record-batches descriptor');
    const names = value.schema.fields.map(field => field && field.name);
    if (names.some(name => typeof name !== 'string') || new Set(names).size !== names.length) throw new TypeError('invalid or duplicate Arrow record-batch schema fields');
    if (names.length && value.batches.length === 0) throw new TypeError('Arrow record-batches descriptor must contain a batch for its schema');
    const valuesByName = new Map(names.map(name => [name, []])), dtypes = new Map(); let rowCount = 0;
    for (const batch of value.batches) {
      if (!batch || !Number.isSafeInteger(batch.rowCount) || batch.rowCount < 0 || !Array.isArray(batch.columns) || batch.columns.length !== names.length) throw new TypeError('invalid Arrow record batch');
      for (let i = 0; i < names.length; i++) {
        const field = value.schema.fields[i], entry = batch.columns[i];
        if (!entry || entry.name !== names[i] || entry.length !== batch.rowCount) throw new RangeError('Arrow record-batch column length or order does not match schema');
        const decoded = arrowDecodeColumn(field, entry, options);
        if (dtypes.has(names[i]) && dtypes.get(names[i]) !== decoded.dtype) throw new TypeError('Arrow record-batch dtype does not match shared schema');
        dtypes.set(names[i], decoded.dtype); for (const item of decoded.toArray()) valuesByName.get(names[i]).push(item);
      }
      rowCount += batch.rowCount;
      if (!Number.isSafeInteger(rowCount)) throw new RangeError('Arrow record-batch row count exceeds the safe integer range');
    }
    if (rowCount !== value.rowCount) throw new RangeError('Arrow record-batch row counts do not match descriptor rowCount');
    const columns = new Map(names.map(name => [name, makeColumn(valuesByName.get(name), name, dtypes.get(name))]));
    return new Table(columns, { rowCount });
  }
  /**
   * Legacy logical-value projection. Prefer toArrowBuffers() for typed Arrow layouts.
   * @deprecated Use toArrowBuffers(); this method is not an Arrow physical buffer representation.
   */
  toArrowData() {
    return { format: 'crossjs.arrow-data', version: 1, schema: this.names.map(name => ({ name, type: this.column(name).dtype, nullable: this.column(name).nullCount > 0 })), rowCount: this.rowCount, columns: this.names.map(name => ({ name, values: this.column(name).toArray() })) };
  }

  toJSON() {
    return {
      type: 'crossjs.table',
      version: 2,
      rowCount: this.rowCount,
      index: this.index.toJSON(),
      columns: this.names.map((name) => this.column(name).toJSON())
    };
  }
}

Object.defineProperty(Table.prototype, TABLE_BRAND, { value: true });
module.exports = { Table, TableIndex };
})(module, module.exports);

export default module.exports;
export const { Table, TableIndex } = module.exports;
