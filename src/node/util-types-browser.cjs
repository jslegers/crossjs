/** Explicitly unavailable V8-backed util/types predicates for browser and worker runtimes. */
'use strict';
function unavailable(name) {
  return Object.assign(new Error('util/types.' + name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function utilTypeUnavailable() { throw unavailable(name); }; }
module.exports = {
  isExternal: unsupported('isExternal'),
  isDate: unsupported('isDate'),
  isArgumentsObject: unsupported('isArgumentsObject'),
  isBigIntObject: unsupported('isBigIntObject'),
  isBooleanObject: unsupported('isBooleanObject'),
  isNumberObject: unsupported('isNumberObject'),
  isStringObject: unsupported('isStringObject'),
  isSymbolObject: unsupported('isSymbolObject'),
  isNativeError: unsupported('isNativeError'),
  isRegExp: unsupported('isRegExp'),
  isAsyncFunction: unsupported('isAsyncFunction'),
  isGeneratorFunction: unsupported('isGeneratorFunction'),
  isGeneratorObject: unsupported('isGeneratorObject'),
  isPromise: unsupported('isPromise'),
  isMap: unsupported('isMap'),
  isSet: unsupported('isSet'),
  isMapIterator: unsupported('isMapIterator'),
  isSetIterator: unsupported('isSetIterator'),
  isWeakMap: unsupported('isWeakMap'),
  isWeakSet: unsupported('isWeakSet'),
  isArrayBuffer: unsupported('isArrayBuffer'),
  isDataView: unsupported('isDataView'),
  isSharedArrayBuffer: unsupported('isSharedArrayBuffer'),
  isProxy: unsupported('isProxy'),
  isModuleNamespaceObject: unsupported('isModuleNamespaceObject'),
  isAnyArrayBuffer: unsupported('isAnyArrayBuffer'),
  isBoxedPrimitive: unsupported('isBoxedPrimitive'),
  isArrayBufferView: unsupported('isArrayBufferView'),
  isTypedArray: unsupported('isTypedArray'),
  isUint8Array: unsupported('isUint8Array'),
  isUint8ClampedArray: unsupported('isUint8ClampedArray'),
  isUint16Array: unsupported('isUint16Array'),
  isUint32Array: unsupported('isUint32Array'),
  isInt8Array: unsupported('isInt8Array'),
  isInt16Array: unsupported('isInt16Array'),
  isInt32Array: unsupported('isInt32Array'),
  isFloat16Array: unsupported('isFloat16Array'),
  isFloat32Array: unsupported('isFloat32Array'),
  isFloat64Array: unsupported('isFloat64Array'),
  isBigInt64Array: unsupported('isBigInt64Array'),
  isBigUint64Array: unsupported('isBigUint64Array'),
  isKeyObject: unsupported('isKeyObject'),
  isCryptoKey: unsupported('isCryptoKey')
};
