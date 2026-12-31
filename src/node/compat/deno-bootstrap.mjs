// GENERATED from src/node/compat/deno-bootstrap.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
// The parts of Deno's internal runtime that the adapted Node component implementations rely on.
const uncurry = fn => Function.prototype.call.bind(fn);
function fail(Type, code, message) { const e = new Type(message); e.code = code; return e; }
const invalidType = (name, expected, value) => fail(TypeError, 'ERR_INVALID_ARG_TYPE', 'The "' + name + '" argument must be of type ' + [].concat(expected).join(' or ') + '. Received ' + (value === null ? 'null' : typeof value));
const invalidValue = (name, value, reason) => fail(TypeError, 'ERR_INVALID_ARG_VALUE', "The argument '" + name + "' " + (reason || 'is invalid') + '. Received ' + String(value));

function expect(ok, name, type, value) { if (!ok) throw invalidType(name, type, value); }
const validators = {
  validateFunction: (v, n) => expect(typeof v === 'function', n, 'function', v),
  validateString: (v, n) => expect(typeof v === 'string', n, 'string', v),
  validateBoolean: (v, n) => expect(typeof v === 'boolean', n, 'boolean', v),
  validateObject: (v, n) => expect(v !== null && typeof v === 'object' && !Array.isArray(v), n, 'object', v),
  validateArray: (v, n) => expect(Array.isArray(v), n, 'Array', v),
  validateStringArray: (v, n) => { validators.validateArray(v, n); v.forEach((x, i) => validators.validateString(x, n + '[' + i + ']')); },
  validateBooleanArray: (v, n) => { validators.validateArray(v, n); v.forEach((x, i) => validators.validateBoolean(x, n + '[' + i + ']')); },
  validateUnion: (v, n, union) => { if (union.indexOf(v) < 0) throw invalidValue(n, v, 'must be one of ' + union.join(', ')); }
};

const codes = {
  ERR_INVALID_ARG_VALUE: class { constructor(n, v, r) { return invalidValue(n, v, r); } },
  ERR_PARSE_ARGS_INVALID_OPTION_VALUE: class { constructor(m) { return fail(TypeError, 'ERR_PARSE_ARGS_INVALID_OPTION_VALUE', m); } },
  ERR_PARSE_ARGS_UNKNOWN_OPTION: class { constructor(option, allowPositionals) { return fail(TypeError, 'ERR_PARSE_ARGS_UNKNOWN_OPTION', "Unknown option '" + option + "'" + (allowPositionals ? '. To specify a positional argument starting with a \'-\', place it at the end of the command after \'--\'' : '')); } },
  ERR_PARSE_ARGS_UNEXPECTED_POSITIONAL: class { constructor(x) { return fail(TypeError, 'ERR_PARSE_ARGS_UNEXPECTED_POSITIONAL', "Unexpected argument '" + x + "'. This command does not take positional arguments"); } }
};

// Without WeakRef, references are held strongly.
class WeakReference {
  constructor(value) { this.ref = typeof WeakRef === 'function' ? new WeakRef(value) : { deref: () => value }; this.strong = null; this.count = 0; }
  get() { return this.ref.deref(); }
  incRef() { if (++this.count === 1) this.strong = this.ref.deref(); }
  decRef() { if (--this.count === 0) this.strong = null; }
}

const special = {
  SafeMap: Map,
  SafeRegExp: RegExp,
  SafeFinalizationRegistry: typeof FinalizationRegistry === 'function' ? FinalizationRegistry : class { register() {} },
  SafeArrayIterator: function (iterable) { return iterable[Symbol.iterator](); },
  SafeMapIterator: function (iterator) { return iterator; },
  SymbolIterator: Symbol.iterator,
  SymbolHasInstance: Symbol.hasInstance,
  PromisePrototype: Promise.prototype,
  PromiseReject: v => Promise.reject(v),
  PromiseResolve: v => Promise.resolve(v),
  ArrayPrototypePushApply: (array, items) => Array.prototype.push.apply(array, items),
  ArrayPrototypeUnshiftApply: (array, items) => Array.prototype.unshift.apply(array, items)
};
// Deno's naming convention: ArrayPrototypeSlice is an uncurried method, ObjectEntries a static.
const primordials = new Proxy(special, {
  get(target, name) {
    if (name in target) return target[name];
    const method = /^(\w+?)Prototype(\w+)$/.exec(name);
    const owner = method ? globalThis[method[1]] : null;
    if (method && owner) {
      const key = method[2][0].toLowerCase() + method[2].slice(1);
      return uncurry(owner.prototype[key]);
    }
    const stat = /^(Array|Object|Reflect|String|Number|Math|JSON)(\w+)$/.exec(name);
    if (stat) return globalThis[stat[1]][stat[2][0].toLowerCase() + stat[2].slice(1)];
    return undefined;
  }
});

const modules = {
  'ext:deno_node/internal/validators.mjs': validators,
  'ext:deno_node/internal/error_codes.ts': { codes },
  'ext:deno_node/internal/util.mjs': { kEmptyObject: Object.freeze(Object.create(null)), WeakReference },
  'ext:deno_node/internal/errors.ts': {
    ERR_INVALID_ARG_TYPE: class { constructor(n, t, v) { return invalidType(n, t, v); } },
    ERR_INVALID_MIME_SYNTAX: class { constructor(production, str, index) { return fail(TypeError, 'ERR_INVALID_MIME_SYNTAX', 'The MIME syntax for a ' + production + ' in "' + str + '" is invalid at ' + index); } }
  },
  'ext:deno_node/_next_tick.ts': { nextTick: (fn, ...args) => queueMicrotask(() => fn(...args)) }
};

const factories = {};
const core = {
  loadExtScript(id) {
    if (!(id in modules)) {
      if (!factories[id]) throw new Error('Unsupported Deno internal: ' + id);
      modules[id] = factories[id](bootstrap);
    }
    return modules[id];
  },
  createLazyLoader: () => () => (typeof process === 'object' ? process : { argv: [], execArgv: [] })
};
const bootstrap = { core, primordials };
exports.register = (id, factory) => { factories[id] = factory; };
exports.load = factory => factory(bootstrap);
})(module, module.exports);

export default module.exports;
export const { register, load } = module.exports;
