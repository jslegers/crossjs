/**
 * structuredClone helper with progressive fallbacks.
 * Prefer native structuredClone; otherwise use the synchronous in-package
 * clone for common structured-clone data types. Transfer lists and
 * platform-specific host objects still require the native implementation.
 */
export function structuredCloneSupport(target = globalThis) {
  return {
    native: typeof target.structuredClone === "function",
    messageChannel: typeof target.MessageChannel === "function"
  };
}

export function structuredClonePolyfill(value, options, target = globalThis) {
  if (typeof target.structuredClone === "function") {
    return target.structuredClone(value, options);
  }
  if (options && options.transfer && options.transfer.length) {
    throw cloneError("Transfer lists require native structuredClone");
  }
  return structuredCloneSync(value, target);
}

/**
 * Synchronous structured clone fallback for common built-in data types.
 * Supports cycles, repeated references, Date, RegExp, Map, Set, ArrayBuffer,
 * DataView, typed arrays, Blob, File, Error objects, and plain data objects.
 * Transfer lists and platform-specific host objects require native support.
 */
export function structuredCloneSync(value, target = globalThis) {
  if (typeof target.structuredClone === "function") {
    return target.structuredClone(value);
  }
  return cloneValue(value, new WeakMap());
}

function cloneError(message) {
  const error = new Error(message);
  error.name = "DataCloneError";
  return error;
}

function cloneValue(value, seen) {
  if (value === null || typeof value === "undefined" ||
      typeof value === "string" || typeof value === "number" ||
      typeof value === "boolean" || typeof value === "bigint") return value;
  if (typeof value === "symbol" || typeof value === "function") {
    throw cloneError("Value cannot be structured-cloned");
  }
  if (seen.has(value)) return seen.get(value);

  const tag = Object.prototype.toString.call(value);
  let result;

  if (tag === "[object Date]") {
    result = new Date(value.getTime());
    seen.set(value, result);
    return result;
  }
  if (tag === "[object RegExp]") {
    result = new RegExp(value.source, value.flags);
    result.lastIndex = value.lastIndex;
    seen.set(value, result);
    return result;
  }
  if (tag === "[object Map]") {
    result = new Map();
    seen.set(value, result);
    for (const [key, entry] of value) result.set(cloneValue(key, seen), cloneValue(entry, seen));
    return result;
  }
  if (tag === "[object Set]") {
    result = new Set();
    seen.set(value, result);
    for (const entry of value) result.add(cloneValue(entry, seen));
    return result;
  }
  if (tag === "[object ArrayBuffer]") {
    result = value.slice(0);
    seen.set(value, result);
    return result;
  }
  if (tag === "[object SharedArrayBuffer]") {
    // Shared memory must remain shared; returning the same backing object
    // preserves observable shared-memory semantics within this realm.
    return value;
  }
  if (tag === "[object DataView]") {
    const buffer = cloneValue(value.buffer, seen);
    result = new DataView(buffer, value.byteOffset, value.byteLength);
    seen.set(value, result);
    return result;
  }
  if (/^\[object (?:Int8|Uint8|Uint8Clamped|Int16|Uint16|Int32|Uint32|Float32|Float64|BigInt64|BigUint64)Array\]$/.test(tag)) {
    const Ctor = value.constructor;
    const buffer = cloneValue(value.buffer, seen);
    result = new Ctor(buffer, value.byteOffset, value.length);
    seen.set(value, result);
    return result;
  }
  if (tag === "[object Blob]" && typeof value.slice === "function") {
    result = value.slice(0, value.size, value.type);
    seen.set(value, result);
    return result;
  }
  if (tag === "[object File]" && typeof File === "function") {
    result = new File([value], value.name, { type: value.type, lastModified: value.lastModified });
    seen.set(value, result);
    return result;
  }
  if (tag === "[object Error]" || value instanceof Error) {
    const ErrorCtor = ({ Error, EvalError, RangeError, ReferenceError, SyntaxError, TypeError, URIError })[value.name] || Error;
    result = new ErrorCtor(value.message);
    seen.set(value, result);
    if ("cause" in value) result.cause = cloneValue(value.cause, seen);
    if (value.name) result.name = value.name;
    if (value.stack) result.stack = value.stack;
    if (value.name === "AggregateError" && value.errors && typeof AggregateError === "function") {
      result = new AggregateError(cloneValue(value.errors, seen), value.message);
      seen.set(value, result);
    }
    return result;
  }
  if (tag === "[object Number]" || tag === "[object String]" || tag === "[object Boolean]") {
    result = Object(value.valueOf());
    seen.set(value, result);
    return result;
  }
  if (tag === "[object BigInt]") {
    result = Object(value.valueOf());
    seen.set(value, result);
    return result;
  }
  if (tag === "[object WeakMap]" || tag === "[object WeakSet]" ||
      tag === "[object Promise]" || tag === "[object WeakRef]" ||
      tag === "[object FinalizationRegistry]") {
    throw cloneError("Value cannot be structured-cloned");
  }

  if (Array.isArray(value)) result = new Array(value.length);
  else {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw cloneError("Unsupported structured-clone object: " + tag);
    }
    result = Object.create(prototype);
  }
  seen.set(value, result);
  for (const key of Object.keys(value)) {
    Object.defineProperty(result, key, {
      value: cloneValue(value[key], seen),
      enumerable: true,
      configurable: true,
      writable: true
    });
  }
  return result;
}

export function installStructuredClone(target = globalThis) {
  if (typeof target.structuredClone === "function") return { installed: [] };
  target.structuredClone = function structuredClone(value, options) {
    if (options && options.transfer && options.transfer.length) {
      throw new DOMExceptionCompat("Transfer list requires native structuredClone", "DataCloneError");
    }
    try {
      return structuredCloneSync(value, target);
    } catch (error) {
      if (error && error.name === "DataCloneError") throw error;
      throw new DOMExceptionCompat("Failed to clone", "DataCloneError");
    }
  };
  return { installed: ["structuredClone"] };
}

function DOMExceptionCompat(message, name) {
  const e = new Error(message);
  e.name = name || "Error";
  return e;
}
