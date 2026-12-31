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
function valueToken(value) {
  if (value === null) return ['null'];
  if (Number.isNaN(value)) return ['nan'];
  if (value === Infinity) return ['infinity'];
  if (value === -Infinity) return ['-infinity'];
  return ['number', value];
}

class ValueColumn {
  constructor(values, options = {}) {
    this.values = Array.from(values);
    this.name = options.name || null;
    this.length = this.values.length;
    this.dtype = options.dtype || inferValueType(this.values);
    this.readonly = options.readonly === true;
  }
  get(i) { if (!Number.isInteger(i)) throw new TypeError('index must be an integer'); const n=i<0?i+this.length:i; if(n<0||n>=this.length) throw new RangeError('index out of range'); return this.values[n]; }
  set(i,v) { if(this.readonly) throw new TypeError('column is read-only'); const n=i<0?i+this.length:i; if(n<0||n>=this.length) throw new RangeError('index out of range'); this.values[n]=v; return this; }
  toArray() { return this.values.slice(); }
  slice(start=0,end=this.length,step=1) { if(![start,end,step].every(Number.isInteger)||step<=0) throw new RangeError('invalid slice'); start=start<0?Math.max(this.length+start,0):Math.min(start,this.length); end=end<0?Math.max(this.length+end,0):Math.min(end,this.length); const out=[]; for(let i=start;i<end;i+=step) out.push(this.values[i]); return new ValueColumn(out,{name:this.name,dtype:this.dtype}); }
  get nullCount() { return this.values.reduce((n,v)=>n+(v===null?1:0),0); }

  toCSV(options = {}) {
    const delimiter = options.delimiter || ',';
    const quote = (value) => {
      const s = value == null ? '' : value instanceof Date ? value.toISOString() : String(value);
      return /[\\r\\n\\\"]/.test(s) || s.includes(delimiter) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    return [this.names.map(quote).join(delimiter), ...this.toRows().map(row => this.names.map(name => quote(row[name])).join(delimiter))].join(options.lineEnding || '\\n');
  }

  static fromCSV(text, options = {}) {
    if (typeof text !== 'string') throw new TypeError('CSV input must be a string');
    const delimiter = options.delimiter || ',';
    if (delimiter.length !== 1) throw new TypeError('delimiter must be one character');
    const rows = []; let row = [], field = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (ch === '"') quoted = false;
        else field += ch;
      } else if (ch === '"' && field === '') quoted = true;
      else if (ch === delimiter) { row.push(field); field = ''; }
      else if (ch === '\\n' || ch === '\\r') { if (ch === '\\r' && text[i + 1] === '\\n') i++; row.push(field); rows.push(row); row = []; field = ''; }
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

  toArrowData() {
    return { format: 'crossjs.arrow-data', version: 1, schema: this.names.map(name => ({ name, type: this.column(name).dtype, nullable: this.column(name).nullCount > 0 })), rowCount: this.rowCount, columns: this.names.map(name => ({ name, values: this.column(name).toArray() })) };
  }

  toJSON() { return { name:this.name, dtype:this.dtype, values:this.values.map(v=>v instanceof Date?{__crossjsDate:v.toISOString()}:v) }; }
}
function inferValueType(values) {
  const types = new Set(values.filter(v=>v!==null).map(v=>v instanceof Date?'date':typeof v));
  if (!types.size) return 'float64';
  if (types.size===1 && types.has('number')) return 'float64';
  if (types.size===1 && ['string','boolean','bigint','date'].includes([...types][0])) return [...types][0];
  return 'mixed';
}
function makeColumn(values, name, dtype) {
  const list=Array.from(values);
  const numeric=list.every(v=>v===null||typeof v==='number');
  return numeric ? Column.from(list,{name,dtype:dtype||'float64'}) : new ValueColumn(list,{name,dtype});
}

function normalizeName(name) {
  if (typeof name !== 'string' || name.length === 0) throw new TypeError('column names must be non-empty strings');
  return name;
}
function asColumn(value, name, dtype) {
  if (value instanceof ValueColumn) {
    if (value.name === name && (!dtype || value.dtype === dtype)) return value;
    return new ValueColumn(value.toArray(), { name, dtype: dtype || value.dtype, readonly: value.readonly });
  }
  if (value instanceof Column) {
    if (value.name === name) return value;
    return new Column(value.storage, {
      name, offset: value.offset, stride: value.stride, length: value.length,
      nullMask: value.nullMask, maskOffset: value.maskOffset, maskStride: value.maskStride,
      readonly: value.readonly
    });
  }
  if (value == null || typeof value[Symbol.iterator] !== 'function') throw new TypeError('column ' + name + ' must be a Column or iterable');
  const values = Array.from(value);
  return values.every((item) => item === null || typeof item === 'number') ? Column.from(values, { name, dtype }) : new ValueColumn(values, { name, dtype });
}

/**
 * Column-oriented table composed of nullable numeric and primitive-value columns.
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
      if (entry.values) columns.set(entry.name, new ValueColumn(entry.values.map(v=>v && v.__crossjsDate ? new Date(v.__crossjsDate) : v), { name: entry.name, dtype: entry.dtype }));
      else columns.set(entry.name, Column.fromJSON(entry, options));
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
      columns.set(name, makeColumn(indices.map((index) => source.get(index)), name, source.dtype));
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
        const values = column.toArray().filter((value) => value !== null);
        if (op === 'count') row[output] = values.length;
        else if (op === 'sum') row[output] = values.reduce((sum, value) => sum + value, 0);
        else if (op === 'mean') row[output] = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
        else if (op === 'min') row[output] = values.length ? Math.min(...values) : null;
        else if (op === 'max') row[output] = values.length ? Math.max(...values) : null;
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
        if (av === null || bv === null) {
          if (av === bv) continue;
          const first = (spec.nulls || options.nulls || 'last') === 'first';
          return av === null ? (first ? -1 : 1) : (first ? 1 : -1);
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
    return new Table(columns, { rowCount: normalized.length });
  }

  join(other, options = {}) {
    if (!(other instanceof Table)) throw new TypeError('other must be a Table');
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
      if (keys.some((name) => row[name] === null)) return;
      const token = keyOf(row);
      if (!buckets.has(token)) buckets.set(token, []);
      buckets.get(token).push(index);
    });
    const matchedRight = new Set(), rows = [];
    const append = (left, right) => {
      const row = {};
      for (const name of this.names) row[name] = left ? left[name] : (keys.includes(name) && right ? right[name] : null);
      for (const name of rightNames) row[this.has(name) ? name + suffixes[1] : name] = right ? right[name] : null;
      rows.push(row);
    };
    for (const left of leftRows) {
      const matches = keys.some((name) => left[name] === null) ? [] : (buckets.get(keyOf(left)) || []);
      if (!matches.length && (how === 'left' || how === 'full')) append(left, null);
      for (const index of matches) { matchedRight.add(index); append(left, rightRows[index]); }
    }
    if (how === 'right' || how === 'full') rightRows.forEach((right, index) => { if (!matchedRight.has(index)) append(null, right); });
    return Table.fromRows(rows.map((row) => Object.fromEntries(outputNames.map((name) => [name, row[name]]))));
  }


  toCSV(options = {}) {
    const delimiter = options.delimiter || ',';
    if (typeof delimiter !== 'string' || delimiter.length !== 1) throw new TypeError('delimiter must be one character');
    const quote = (value) => {
      const s = value == null ? '' : value instanceof Date ? value.toISOString() : String(value);
      return /[\\r\\n\\"]/.test(s) || s.includes(delimiter) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    return [this.names.map(quote).join(delimiter), ...this.toRows().map(row => this.names.map(name => quote(row[name])).join(delimiter))].join(options.lineEnding || '\\n');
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
      else if (ch === '\\n' || ch === '\\r') { if (ch === '\\r' && text[i + 1] === '\\n') i++; row.push(field); rows.push(row); row = []; field = ''; }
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

  toArrowData() {
    return { format: 'crossjs.arrow-data', version: 1, schema: this.names.map(name => ({ name, type: this.column(name).dtype, nullable: this.column(name).nullCount > 0 })), rowCount: this.rowCount, columns: this.names.map(name => ({ name, values: this.column(name).toArray() })) };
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
