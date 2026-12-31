'use strict';

const { Table, TableIndex } = require('./table.cjs');
const { Column } = require('./column.cjs');
const { isNumericDType, promoteNumericDTypes } = require('./dtype.cjs');

const SERIES_COLUMN = '__crossjs_series_value__';
function normalizeIndex(index, length) {
  const value = index == null
    ? new TableIndex(Array.from({ length }, (_, i) => i))
    : index instanceof TableIndex ? index : new TableIndex(index);
  if (value.length !== length) throw new RangeError('Series index length must match values length');
  return value;
}
function labelKey(value) {
  if (value instanceof Date) return 'date:' + value.getTime();
  return typeof value + ':' + String(value);
}
function assertUnique(index) {
  const seen = new Set();
  for (const label of index) {
    const key = labelKey(label);
    if (seen.has(key)) throw new TypeError('index alignment requires unique labels');
    seen.add(key);
  }
}
function makeSeries(values, options = {}) {
  const table = Table.fromColumns({ [SERIES_COLUMN]: values }, {
    index: options.index,
    dtypes: options.dtype ? { [SERIES_COLUMN]: options.dtype } : undefined
  });
  return new Series(table.column(SERIES_COLUMN), {
    index: table.index,
    name: options.name
  });
}

/**
 * One-dimensional labelled data backed by the shared Column and TableIndex
 * contracts. Alignment is label-based; positional access is explicit.
 * @publicApi
 * @class Series
 * @module util.series
 */
class Series {
  constructor(values, options = {}) {
    if (!options || typeof options !== 'object' || Array.isArray(options)) throw new TypeError('Series options must be an object');
    const table = Table.fromColumns({ [SERIES_COLUMN]: values }, {
      index: options.index,
      dtypes: options.dtype ? { [SERIES_COLUMN]: options.dtype } : undefined
    });
    this._column = table.column(SERIES_COLUMN);
    this.index = table.index;
    this.name = options.name == null ? null : String(options.name);
    Object.freeze(this);
  }

  static from(values, options = {}) { return new Series(values, options); }
  static fromJSON(value) {
    if (!value || value.type !== 'crossjs.series' || value.version !== 1 || !Array.isArray(value.values) || !value.index) {
      throw new TypeError('invalid Series JSON');
    }
    const decoded = value.values.map(item => item && item.__crossjsDate ? new Date(item.__crossjsDate)
      : item && item.__crossjsMissing === true ? undefined
        : item && item.__crossjsNumber ? Number(item.__crossjsNumber)
          : item && item.__crossjsBigInt ? BigInt(item.__crossjsBigInt) : item);
    return new Series(decoded, { index: TableIndex.fromJSON(value.index), name: value.name, dtype: value.dtype });
  }

  get length() { return this._column.length; }
  get size() { return this.length; }
  get dtype() { return this._column.dtype; }
  get nullCount() { return this._column.nullCount; }
  get missingCount() { return this._column.missingCount; }
  get values() { return this._column; }
  getAt(position) { return this._column.get(position); }
  positionOf(label) { return this.index.positionOf(label); }
  positionsOf(label) { return this.index.positionsOf(label); }

  loc(label) {
    const positions = this.index.positionsOf(label);
    if (!positions.length) throw new RangeError('unknown Series index label');
    if (positions.length === 1) return this._column.get(positions[0]);
    return this.take(positions);
  }

  iloc(position) { return this.getAt(position); }
  at(label) { return this.loc(label); }

  toArray() { return this._column.toArray(); }
  toObject() {
    const result = Object.create(null);
    for (let i = 0; i < this.length; i++) result[String(this.index.getAt(i))] = this._column.get(i);
    return result;
  }

  take(indices) {
    if (!Array.isArray(indices)) throw new TypeError('Series positions must be an array');
    const values = indices.map(position => this._column.get(position));
    return new Series(values, { index: this.index.take(indices), name: this.name, dtype: isNumericDType(this.dtype) ? this.dtype : undefined });
  }

  slice(start = 0, end = this.length, step = 1) {
    if (![start, end, step].every(Number.isInteger) || step <= 0) throw new RangeError('invalid Series slice');
    start = start < 0 ? Math.max(this.length + start, 0) : Math.min(start, this.length);
    end = end < 0 ? Math.max(this.length + end, 0) : Math.min(end, this.length);
    const positions = [];
    for (let i = start; i < end; i += step) positions.push(i);
    return this.take(positions);
  }

  filter(predicate) {
    if (typeof predicate !== 'function') throw new TypeError('predicate must be a function');
    const positions = [];
    for (let i = 0; i < this.length; i++) if (predicate(this._column.get(i), this.index.getAt(i), i)) positions.push(i);
    return this.take(positions);
  }

  map(mapper, options = {}) {
    if (typeof mapper !== 'function') throw new TypeError('mapper must be a function');
    const values = this.toArray().map((value, index) => mapper(value, this.index.getAt(index), index));
    return new Series(values, { index: this.index, name: options.name === undefined ? this.name : options.name, dtype: options.dtype });
  }

  rename(name) { return new Series(this._column, { index: this.index, name }); }

  _binary(other, operation, options = {}) {
    if (other instanceof Series) {
      assertUnique(this.index);
      assertUnique(other.index);
      const labels = this.index.toArray();
      const seen = new Set(labels.map(labelKey));
      for (const label of other.index) {
        const key = labelKey(label);
        if (!seen.has(key)) { seen.add(key); labels.push(label); }
      }
      const left = new Map(this.index.toArray().map((label, i) => [labelKey(label), this._column.get(i)]));
      const right = new Map(other.index.toArray().map((label, i) => [labelKey(label), other._column.get(i)]));
      const values = labels.map(label => {
        const key = labelKey(label), a = left.has(key) ? left.get(key) : undefined, b = right.has(key) ? right.get(key) : undefined;
        if (a === undefined || b === undefined) return undefined;
        if (a === null || b === null) return null;
        return operation(a, b);
      });
      const dtype = options.dtype || (isNumericDType(this.dtype) && isNumericDType(other.dtype)
        ? promoteNumericDTypes(this.dtype, other.dtype) : undefined);
      return new Series(values, { index: new TableIndex(labels, { name: this.index.name }), name: this.name === other.name ? this.name : null, dtype });
    }
    if (typeof other !== 'number' && typeof other !== 'bigint') throw new TypeError('Series arithmetic requires a numeric scalar or Series');
    const values = this.toArray().map(value => value == null ? value : operation(value, other));
    return new Series(values, { index: this.index, name: this.name, dtype: options.dtype || (isNumericDType(this.dtype) ? this.dtype : undefined) });
  }

  add(other, options) { return this._binary(other, (a, b) => a + b, options); }
  subtract(other, options) { return this._binary(other, (a, b) => a - b, options); }
  multiply(other, options) { return this._binary(other, (a, b) => a * b, options); }
  divide(other, options) { return this._binary(other, (a, b) => a / b, options); }

  toJSON() {
    const values = this.toArray().map(value => value instanceof Date ? { __crossjsDate: value.toISOString() }
      : value === undefined ? { __crossjsMissing: true }
        : typeof value === 'number' && !Number.isFinite(value) ? { __crossjsNumber: String(value) }
          : typeof value === 'bigint' ? { __crossjsBigInt: String(value) } : value);
    return { type: 'crossjs.series', version: 1, name: this.name, dtype: this.dtype, index: this.index.toJSON(), values };
  }
}
module.exports = { Series };
