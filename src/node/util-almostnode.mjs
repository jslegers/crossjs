// GENERATED from src/node/util-almostnode.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
// GENERATED from src/node/internal/util-compat.ts by scripts/build-node-components.cjs. Do not edit.
// Copyright the almostnode authors. MIT license: see src/node/licenses.
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// <stdin>
var stdin_exports = {};
__export(stdin_exports, {
  callbackify: () => callbackify,
  inspect: () => inspect,
  isBoolean: () => isBoolean,
  isDate: () => isDate,
  isError: () => isError,
  isFunction: () => isFunction,
  isNull: () => isNull,
  isNullOrUndefined: () => isNullOrUndefined,
  isNumber: () => isNumber,
  isObject: () => isObject,
  isPrimitive: () => isPrimitive,
  isRegExp: () => isRegExp,
  isString: () => isString,
  isUndefined: () => isUndefined,
  promisify: () => promisify,
  stripVTControlCharacters: () => stripVTControlCharacters
});
module.exports = __toCommonJS(stdin_exports);

// src/node/internal/util-compat.ts
function inspect(obj, options) {
  const seen = /* @__PURE__ */ new WeakSet();
  const depth = options?.depth ?? 2;
  function inspectValue(value, currentDepth) {
    if (value === null) return "null";
    if (value === void 0) return "undefined";
    const type = typeof value;
    if (type === "string") {
      return `'${value}'`;
    }
    if (type === "number" || type === "boolean" || type === "bigint") {
      return String(value);
    }
    if (type === "symbol") {
      return value.toString();
    }
    if (type === "function") {
      const name = value.name || "anonymous";
      return `[Function: ${name}]`;
    }
    if (type !== "object") {
      return String(value);
    }
    if (seen.has(value)) {
      return "[Circular]";
    }
    seen.add(value);
    if (currentDepth > depth) {
      return Array.isArray(value) ? "[Array]" : "[Object]";
    }
    if (Array.isArray(value)) {
      if (value.length === 0) return "[]";
      const items = value.map((v) => inspectValue(v, currentDepth + 1));
      return `[ ${items.join(", ")} ]`;
    }
    if (value instanceof Date) {
      return value.toISOString();
    }
    if (value instanceof RegExp) {
      return value.toString();
    }
    if (value instanceof Error) {
      return `${value.name}: ${value.message}`;
    }
    if (value instanceof Map) {
      const entries2 = [...value.entries()].map(
        ([k, v]) => `${inspectValue(k, currentDepth + 1)} => ${inspectValue(v, currentDepth + 1)}`
      );
      return `Map(${value.size}) { ${entries2.join(", ")} }`;
    }
    if (value instanceof Set) {
      const items = [...value].map((v) => inspectValue(v, currentDepth + 1));
      return `Set(${value.size}) { ${items.join(", ")} }`;
    }
    const keys = Object.keys(value);
    if (keys.length === 0) return "{}";
    const entries = keys.map((key) => {
      const val = value[key];
      return `${key}: ${inspectValue(val, currentDepth + 1)}`;
    });
    return `{ ${entries.join(", ")} }`;
  }
  return inspectValue(obj, 0);
}
function promisify(fn) {
  return (...args) => {
    return new Promise((resolve, reject) => {
      fn(...args, (err, result) => {
        if (err) {
          reject(err);
        } else {
          resolve(result);
        }
      });
    });
  };
}
function callbackify(fn) {
  return (...args) => {
    const callback = args.pop();
    fn(...args).then((result) => callback(null, result)).catch((err) => callback(err, void 0));
  };
}
function isBoolean(value) {
  return typeof value === "boolean";
}
function isNull(value) {
  return value === null;
}
function isNullOrUndefined(value) {
  return value === null || value === void 0;
}
function isNumber(value) {
  return typeof value === "number";
}
function isString(value) {
  return typeof value === "string";
}
function isUndefined(value) {
  return value === void 0;
}
function isRegExp(value) {
  return value instanceof RegExp;
}
function isObject(value) {
  return typeof value === "object" && value !== null;
}
function isDate(value) {
  return value instanceof Date;
}
function isError(value) {
  return value instanceof Error;
}
function isFunction(value) {
  return typeof value === "function";
}
function isPrimitive(value) {
  return value === null || typeof value !== "object" && typeof value !== "function";
}
function stripVTControlCharacters(str) {
  return str.replace(/\x1B\[[0-9;]*[a-zA-Z]|\x1B\].*?(\x07|\x1B\\)|\x1B[()][A-Z0-9]|\x1B[#=]|\x1B./g, "");
}
var TextEncoder = globalThis.TextEncoder;
var TextDecoder = globalThis.TextDecoder;
})(module, module.exports);

export default module.exports;
