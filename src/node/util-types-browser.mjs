/** Explicitly unavailable V8-backed util/types predicates for browser and worker runtimes. */
function unavailable(name) {
  return Object.assign(new Error('util/types.' + name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function utilTypeUnavailable() { throw unavailable(name); }; }
export const isExternal = unsupported('isExternal');
export const isDate = unsupported('isDate');
export const isArgumentsObject = unsupported('isArgumentsObject');
export const isBigIntObject = unsupported('isBigIntObject');
export const isBooleanObject = unsupported('isBooleanObject');
export const isNumberObject = unsupported('isNumberObject');
export const isStringObject = unsupported('isStringObject');
export const isSymbolObject = unsupported('isSymbolObject');
export const isNativeError = unsupported('isNativeError');
export const isRegExp = unsupported('isRegExp');
export const isAsyncFunction = unsupported('isAsyncFunction');
export const isGeneratorFunction = unsupported('isGeneratorFunction');
export const isGeneratorObject = unsupported('isGeneratorObject');
export const isPromise = unsupported('isPromise');
export const isMap = unsupported('isMap');
export const isSet = unsupported('isSet');
export const isMapIterator = unsupported('isMapIterator');
export const isSetIterator = unsupported('isSetIterator');
export const isWeakMap = unsupported('isWeakMap');
export const isWeakSet = unsupported('isWeakSet');
export const isArrayBuffer = unsupported('isArrayBuffer');
export const isDataView = unsupported('isDataView');
export const isSharedArrayBuffer = unsupported('isSharedArrayBuffer');
export const isProxy = unsupported('isProxy');
export const isModuleNamespaceObject = unsupported('isModuleNamespaceObject');
export const isAnyArrayBuffer = unsupported('isAnyArrayBuffer');
export const isBoxedPrimitive = unsupported('isBoxedPrimitive');
export const isArrayBufferView = unsupported('isArrayBufferView');
export const isTypedArray = unsupported('isTypedArray');
export const isUint8Array = unsupported('isUint8Array');
export const isUint8ClampedArray = unsupported('isUint8ClampedArray');
export const isUint16Array = unsupported('isUint16Array');
export const isUint32Array = unsupported('isUint32Array');
export const isInt8Array = unsupported('isInt8Array');
export const isInt16Array = unsupported('isInt16Array');
export const isInt32Array = unsupported('isInt32Array');
export const isFloat16Array = unsupported('isFloat16Array');
export const isFloat32Array = unsupported('isFloat32Array');
export const isFloat64Array = unsupported('isFloat64Array');
export const isBigInt64Array = unsupported('isBigInt64Array');
export const isBigUint64Array = unsupported('isBigUint64Array');
export const isKeyObject = unsupported('isKeyObject');
export const isCryptoKey = unsupported('isCryptoKey');
const api = { isExternal, isDate, isArgumentsObject, isBigIntObject, isBooleanObject, isNumberObject, isStringObject, isSymbolObject, isNativeError, isRegExp, isAsyncFunction, isGeneratorFunction, isGeneratorObject, isPromise, isMap, isSet, isMapIterator, isSetIterator, isWeakMap, isWeakSet, isArrayBuffer, isDataView, isSharedArrayBuffer, isProxy, isModuleNamespaceObject, isAnyArrayBuffer, isBoxedPrimitive, isArrayBufferView, isTypedArray, isUint8Array, isUint8ClampedArray, isUint16Array, isUint32Array, isInt8Array, isInt16Array, isInt32Array, isFloat16Array, isFloat32Array, isFloat64Array, isBigInt64Array, isBigUint64Array, isKeyObject, isCryptoKey };
export default api;
