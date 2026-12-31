// Generated ESM counterpart of compute.cjs.
const KINDS = new Set(['javascript', 'wasm', 'webgpu', 'webgl', 'native', 'custom']);

function stringList(value, label, required = false) {
  if (value === undefined && !required) return [];
  if (!Array.isArray(value) || (required && value.length === 0) || value.some(item => typeof item !== 'string' || item.length === 0)) {
    throw new TypeError(label + ' must be a ' + (required ? 'non-empty ' : '') + 'array of non-empty strings');
  }
  return Array.from(new Set(value));
}

/**
 * Deterministic capability registry for pluggable numerical and ML kernels.
 * It selects only explicitly compatible providers and never silently falls
 * back after a backend execution error.
 * @publicApi
 * @class ComputeRegistry
 * @module util.ml
 */
class ComputeRegistry {
  constructor() {
    this._backends = new Map();
    this._sequence = 0;
  }

  register(backend) {
    if (!backend || typeof backend !== 'object') throw new TypeError('backend must be an object');
    const { name, kind = 'custom' } = backend;
    if (typeof name !== 'string' || !name.trim()) throw new TypeError('backend name must be a non-empty string');
    if (!KINDS.has(kind)) throw new TypeError('unsupported backend kind: ' + kind);
    if (this._backends.has(name)) throw new Error('backend is already registered: ' + name);
    const handlers = backend.operations === undefined ? {} : backend.operations;
    if (!handlers || typeof handlers !== 'object' || Array.isArray(handlers)) throw new TypeError('backend operations must be an object');
    for (const [operation, handler] of Object.entries(handlers)) {
      if (!operation || typeof handler !== 'function') throw new TypeError('each backend operation must map a name to a function');
    }
    if (typeof backend.execute !== 'undefined' && typeof backend.execute !== 'function') throw new TypeError('backend execute must be a function');
    if (!Object.keys(handlers).length && typeof backend.execute !== 'function') throw new TypeError('backend must provide operation handlers or execute()');
    const input = backend.capabilities || {};
    const operations = stringList(input.operations === undefined ? Object.keys(handlers) : input.operations, 'capabilities.operations', true);
    const dtypes = stringList(input.dtypes, 'capabilities.dtypes');
    const memoryDomains = stringList(input.memoryDomains, 'capabilities.memoryDomains', true);
    const capabilities = Object.freeze({ operations: Object.freeze(operations), dtypes: Object.freeze(dtypes), memoryDomains: Object.freeze(memoryDomains) });
    const priority = backend.priority === undefined ? 0 : backend.priority;
    if (typeof priority !== 'number' || !Number.isFinite(priority)) throw new TypeError('backend priority must be a finite number');
    const record = Object.freeze({
      name, kind, priority, sequence: this._sequence++, capabilities,
      operations: Object.freeze({ ...handlers }), execute: backend.execute
    });
    this._backends.set(name, record);
    return this;
  }

  unregister(name) { return this._backends.delete(name); }
  clear() { this._backends.clear(); return this; }
  has(name) { return this._backends.has(name); }
  list() { return Array.from(this._backends.values(), record => this._describe(record)); }

  _describe(record) {
    return Object.freeze({ name: record.name, kind: record.kind, priority: record.priority, capabilities: record.capabilities });
  }

  select(operation, options = {}) {
    if (typeof operation !== 'string' || !operation) throw new TypeError('operation must be a non-empty string');
    const dtype = options.dtype;
    const memoryDomain = options.memoryDomain === undefined ? 'cpu' : options.memoryDomain;
    if (dtype !== undefined && (typeof dtype !== 'string' || !dtype)) throw new TypeError('dtype must be a non-empty string');
    if (typeof memoryDomain !== 'string' || !memoryDomain) throw new TypeError('memoryDomain must be a non-empty string');
    const preferred = options.preference === undefined ? [] : stringList(options.preference, 'preference');
    const excluded = new Set(options.exclude === undefined ? [] : stringList(options.exclude, 'exclude'));
    const matches = [];
    for (const record of this._backends.values()) {
      const caps = record.capabilities;
      if (excluded.has(record.name) || !caps.operations.includes(operation)) continue;
      if (dtype !== undefined && caps.dtypes.length && !caps.dtypes.includes('*') && !caps.dtypes.includes(dtype)) continue;
      if (!caps.memoryDomains.includes('*') && !caps.memoryDomains.includes(memoryDomain)) continue;
      matches.push(record);
    }
    matches.sort((a, b) => {
      const ai = preferred.indexOf(a.name), bi = preferred.indexOf(b.name);
      const ar = ai < 0 ? Number.MAX_SAFE_INTEGER : ai, br = bi < 0 ? Number.MAX_SAFE_INTEGER : bi;
      return ar - br || b.priority - a.priority || a.sequence - b.sequence;
    });
    return matches.length ? this._describe(matches[0]) : null;
  }

  async execute(operation, inputs, options = {}) {
    const selected = this.select(operation, options);
    if (!selected) throw new Error('no compute backend supports operation "' + operation + '" for the requested dtype and memory domain');
    const record = this._backends.get(selected.name);
    const handler = record.operations[operation] || record.execute;
    if (typeof handler !== 'function') throw new Error('backend "' + record.name + '" declares "' + operation + '" but provides no handler');
    const result = await handler(inputs, Object.freeze({
      operation,
      dtype: options.dtype,
      memoryDomain: options.memoryDomain === undefined ? 'cpu' : options.memoryDomain,
      options: options.kernelOptions || {},
      backend: selected
    }));
    return Object.freeze({ backend: record.name, result });
  }
}

export { ComputeRegistry };
