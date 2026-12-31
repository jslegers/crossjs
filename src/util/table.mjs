// GENERATED from src/util/table.cjs by scripts/generate-esm.cjs. Do not edit.
import ____column from './column.mjs';
const module = { exports: {} };
(function (module, exports) {

const { Column } = ____column;

function entriesOf(columns) {
  if (columns instanceof Map) return Array.from(columns.entries());
  if (!columns || typeof columns !== 'object' || Array.isArray(columns)) throw new TypeError('columns must be an object or Map');
  return Object.keys(columns).map((name) => [name, columns[name]]);
}
function normalizeName(name) {
  if (typeof name !== 'string' || name.length === 0) throw new TypeError('column names must be non-empty strings');
  return name;
}
function asColumn(value, name, dtype) {
  if (value instanceof Column) {
    if (value.name === name) return value;
    return new Column(value.storage, {
      name, offset: value.offset, stride: value.stride, length: value.length,
      nullMask: value.nullMask, maskOffset: value.maskOffset, maskStride: value.maskStride,
      readonly: value.readonly
    });
  }
  if (value == null || typeof value[Symbol.iterator] !== 'function') throw new TypeError('column ' + name + ' must be a Column or iterable');
  return Column.from(value, { name, dtype });
}

/**
 * Column-oriented table composed of nullable typed numeric Columns.
 * Operations preserve column storage where a view is possible.
 * @publicApi
 * @module util.table
 */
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
    this._columns = normalized;
    this.rowCount = rowCount;
    this.columnCount = normalized.size;
    this.names = Object.freeze(Array.from(normalized.keys()));
    this.readonly = Array.from(normalized.values()).some((column) => column.readonly);
  }

  static fromColumns(columns, options = {}) {
    return new Table(columns, options);
  }

  static fromRows(rows, options = {}) {
    if (!Array.isArray(rows)) throw new TypeError('rows must be an array');
    if (rows.length === 0) return new Table({}, { rowCount: 0 });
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
    return Table.fromColumns(values, { ...options, rowCount: rows.length });
  }

  static fromJSON(value, options = {}) {
    if (!value || value.type !== 'crossjs.table' || value.version !== 1 || !Array.isArray(value.columns)) {
      throw new TypeError('invalid table JSON');
    }
    const columns = new Map();
    for (const entry of value.columns) {
      if (!entry || typeof entry.name !== 'string' || columns.has(entry.name)) throw new TypeError('invalid table column entry');
      columns.set(entry.name, Column.fromJSON(entry, options));
    }
    return new Table(columns, { rowCount: value.rowCount });
  }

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
    return new Table(selected, { rowCount: this.rowCount });
  }

  drop(names) {
    const removed = new Set(Array.isArray(names) ? names : [names]);
    for (const name of removed) if (!this.has(name)) throw new RangeError('unknown column: ' + name);
    return new Table(new Map(this.names.filter((name) => !removed.has(name)).map((name) => [name, this.column(name)])), { rowCount: this.rowCount });
  }

  slice(start = 0, end = this.rowCount, step = 1) {
    if (![start, end, step].every(Number.isInteger) || step <= 0) throw new RangeError('invalid table slice');
    start = start < 0 ? Math.max(this.rowCount + start, 0) : Math.min(start, this.rowCount);
    end = end < 0 ? Math.max(this.rowCount + end, 0) : Math.min(end, this.rowCount);
    const columns = new Map(this.names.map((name) => [name, this.column(name).slice(start, end, step)]));
    return new Table(columns, { rowCount: Math.max(0, Math.ceil((end - start) / step)) });
  }

  filter(predicate) {
    if (typeof predicate !== 'function') throw new TypeError('predicate must be a function');
    const indices = [];
    for (let index = 0; index < this.rowCount; index++) if (predicate(this.row(index), index)) indices.push(index);
    const columns = new Map();
    for (const name of this.names) {
      const source = this.column(name);
      columns.set(name, Column.from(indices.map((index) => source.get(index)), { name, dtype: source.dtype }));
    }
    return new Table(columns, { rowCount: indices.length });
  }

  withColumn(name, values, options = {}) {
    normalizeName(name);
    if (this.has(name)) throw new TypeError('column already exists: ' + name);
    const column = asColumn(values, name, options.dtype);
    if (column.length !== this.rowCount) throw new RangeError('new column length must match table rowCount');
    const columns = new Map(this.names.map((key) => [key, this.column(key)]));
    columns.set(name, column);
    return new Table(columns, { rowCount: this.rowCount });
  }

  rename(mapping) {
    if (!mapping || typeof mapping !== 'object' || Array.isArray(mapping)) throw new TypeError('mapping must be an object');
    const columns = new Map();
    for (const name of this.names) {
      const next = Object.prototype.hasOwnProperty.call(mapping, name) ? normalizeName(mapping[name]) : name;
      if (columns.has(next)) throw new TypeError('renaming creates duplicate column: ' + next);
      columns.set(next, this.column(name));
    }
    return new Table(columns, { rowCount: this.rowCount });
  }

  toJSON() {
    return {
      type: 'crossjs.table',
      version: 1,
      rowCount: this.rowCount,
      columns: this.names.map((name) => this.column(name).toJSON())
    };
  }
}

module.exports = { Table };
})(module, module.exports);

export default module.exports;
export const { Table } = module.exports;
