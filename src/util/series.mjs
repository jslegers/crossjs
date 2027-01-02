// GENERATED from src/util/series.cjs by scripts/generate-esm.cjs. Do not edit.
import ____table from './table.mjs';
import ____dtype from './dtype.mjs';
const module = { exports: {} };
(function (module, exports) {

const { Table, TableIndex } = ____table;
const { isNumericDType, promoteNumericDTypes } = ____dtype;

const SERIES_COLUMN = '__crossjs_series_value__';
const SERIES_BRAND = Symbol.for('crossjs.Series');
function isSeries(value) { return value instanceof Series || Boolean(value && value[SERIES_BRAND] === true); }
function labelKey(value) {
  if (value instanceof Date) return 'date:' + value.getTime();
  return typeof value + ':' + String(value);
}
function groupPositions(labels) {
  const groups = new Map();
  labels.forEach((label, position) => {
    const key = labelKey(label);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(position);
  });
  return groups;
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
  at(label) {
    const positions = this.index.positionsOf(label);
    if (positions.length !== 1) throw new RangeError('Series.at requires exactly one matching index label');
    return this._column.get(positions[0]);
  }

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
    if (isSeries(other)) {
      const leftLabels = this.index.toArray();
      const rightLabels = other.index.toArray();
      const sameIndex = leftLabels.length === rightLabels.length
        && leftLabels.every((label, position) => labelKey(label) === labelKey(rightLabels[position]));
      const labels = [];
      const values = [];
      const appendPair = (leftPosition, rightPosition, label) => {
        const a = this._column.get(leftPosition), b = other._column.get(rightPosition);
        labels.push(label);
        values.push(a === undefined || b === undefined ? undefined
          : a === null || b === null ? null : operation(a, b));
      };

      if (sameIndex) {
        // pandas pairs values positionally when the complete indexes are equal,
        // including duplicate labels.
        for (let i = 0; i < leftLabels.length; i++) appendPair(i, i, leftLabels[i]);
      } else {
        // Otherwise alignment is an outer join. Duplicate labels form the
        // Cartesian product of their matching positions, as in pandas Index.join.
        const leftGroups = groupPositions(leftLabels);
        const rightGroups = groupPositions(rightLabels);
        for (const [key, leftPositions] of leftGroups) {
          const rightPositions = rightGroups.get(key);
          if (!rightPositions) {
            for (const leftPosition of leftPositions) {
              labels.push(leftLabels[leftPosition]);
              values.push(undefined);
            }
            continue;
          }
          for (const leftPosition of leftPositions) {
            for (const rightPosition of rightPositions) {
              appendPair(leftPosition, rightPosition, leftLabels[leftPosition]);
            }
          }
        }
        for (const [key, rightPositions] of rightGroups) {
          if (leftGroups.has(key)) continue;
          for (const rightPosition of rightPositions) {
            labels.push(rightLabels[rightPosition]);
            values.push(undefined);
          }
        }
      }
      const dtype = options.dtype || (isNumericDType(this.dtype) && isNumericDType(other.dtype)
        ? promoteNumericDTypes(this.dtype, other.dtype)
        : this.dtype === 'bigint' && other.dtype === 'bigint' ? 'bigint' : undefined);
      return new Series(values, { index: new TableIndex(labels, { name: this.index.name }), name: this.name === other.name ? this.name : null, dtype });
    }
    if (typeof other !== 'number' && typeof other !== 'bigint') throw new TypeError('Series arithmetic requires a numeric scalar or Series');
    const values = this.toArray().map(value => value == null ? value : operation(value, other));
    return new Series(values, { index: this.index, name: this.name, dtype: options.dtype || (isNumericDType(this.dtype) || this.dtype === 'bigint' ? this.dtype : undefined) });
  }

  add(other, options) { return this._binary(other, (a, b) => a + b, options); }
  subtract(other, options) { return this._binary(other, (a, b) => a - b, options); }
  multiply(other, options) { return this._binary(other, (a, b) => a * b, options); }
  divide(other, options = {}) {
    const integerDivision = this.dtype !== 'float32' && this.dtype !== 'float64';
    const resultDType = this.dtype === 'bigint' ? 'bigint' : integerDivision ? 'float64' : undefined;
    return this._binary(other, (a, b) => a / b, { ...options, dtype: options.dtype || resultDType });
  }

  toJSON() {
    const values = this.toArray().map(value => value instanceof Date ? { __crossjsDate: value.toISOString() }
      : value === undefined ? { __crossjsMissing: true }
        : typeof value === 'number' && !Number.isFinite(value) ? { __crossjsNumber: String(value) }
          : typeof value === 'bigint' ? { __crossjsBigInt: String(value) } : value);
    return { type: 'crossjs.series', version: 1, name: this.name, dtype: this.dtype, index: this.index.toJSON(), values };
  }
}
Object.defineProperty(Series.prototype, SERIES_BRAND, { value: true });
module.exports = { Series };
})(module, module.exports);

export default module.exports;
export const { Series } = module.exports;
