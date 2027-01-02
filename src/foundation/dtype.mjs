// GENERATED from src/foundation/dtype.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {


const NUMERIC_DTYPES = Object.freeze({
  float64: Float64Array,
  float32: Float32Array,
  int32: Int32Array,
  uint32: Uint32Array,
  int16: Int16Array,
  uint16: Uint16Array,
  int8: Int8Array,
  uint8: Uint8Array,
  uint8clamped: Uint8ClampedArray
});
const ARRAY_DTYPES = new Map(Object.entries(NUMERIC_DTYPES).map(([name, Type]) => [Type.name, name]));
const TYPED_ARRAY_TAG = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Int8Array.prototype), Symbol.toStringTag).get;
const DTYPE_INFO = Object.freeze(Object.fromEntries([
  ...Object.entries(NUMERIC_DTYPES).map(([name, Type]) => [name, Object.freeze({
    name, kind: name.startsWith('float') ? 'float' : 'integer',
    bits: Type.BYTES_PER_ELEMENT * 8, bytesPerElement: Type.BYTES_PER_ELEMENT,
    signed: name.startsWith('int'),
    clamped: name === 'uint8clamped', numeric: true, typedArray: Type
  })]),
  ['bigint', Object.freeze({ name: 'bigint', kind: 'integer', bits: 64, bytesPerElement: 8, signed: null, numeric: false, typedArray: null })],
  ['string', Object.freeze({ name: 'string', kind: 'string', bits: null, bytesPerElement: null, signed: null, numeric: false, typedArray: null })],
  ['boolean', Object.freeze({ name: 'boolean', kind: 'boolean', bits: 1, bytesPerElement: null, signed: null, numeric: false, typedArray: null })],
  ['date', Object.freeze({ name: 'date', kind: 'timestamp', bits: 64, bytesPerElement: 8, signed: true, numeric: false, typedArray: null })],
  ['mixed', Object.freeze({ name: 'mixed', kind: 'mixed', bits: null, bytesPerElement: null, signed: null, numeric: false, typedArray: null })]
]));
function getDTypeInfo(dtype) {
  const info = Object.prototype.hasOwnProperty.call(DTYPE_INFO, dtype) ? DTYPE_INFO[dtype] : null;
  if (!info) throw new TypeError('unsupported dtype: ' + dtype);
  return info;
}
function isNumericDType(dtype) { return Object.prototype.hasOwnProperty.call(NUMERIC_DTYPES, dtype); }
function dtypeForTypedArray(value) {
  if (!ArrayBuffer.isView(value)) return undefined;
  try { return ARRAY_DTYPES.get(TYPED_ARRAY_TAG.call(value)); }
  catch { return undefined; }
}
function inferNumericDType(value, fallback = 'float64') {
  if (value && typeof value.dtype === 'string') {
    if (!isNumericDType(value.dtype)) throw new TypeError('unsupported numeric dtype: ' + value.dtype);
    return value.dtype;
  }
  if (!isNumericDType(fallback)) throw new TypeError('unsupported fallback dtype: ' + fallback);
  return dtypeForTypedArray(value) || fallback;
}

/**
 * Deterministic promotion for CrossJS numeric storage types.
 * This is an explicit CrossJS policy, not a claim of full NumPy promotion parity.
 */
function promoteNumericDTypes(...dtypes) {
  if (dtypes.length === 1 && Array.isArray(dtypes[0])) dtypes = dtypes[0];
  if (!dtypes.length) throw new TypeError('at least one dtype is required');
  for (const dtype of dtypes) if (!isNumericDType(dtype)) throw new TypeError('unsupported numeric dtype: ' + dtype);
  const floats = dtypes.filter(dtype => dtype.startsWith('float'));
  if (floats.length) {
    if (floats.includes('float64')) return 'float64';
    const integers = dtypes.filter(dtype => !dtype.startsWith('float'));
    // float32 exactly represents every value in <=16-bit integer domains.
    return integers.some(dtype => DTYPE_INFO[dtype].bits > 16) ? 'float64' : 'float32';
  }
  const signed = dtypes.filter(dtype => DTYPE_INFO[dtype].kind === 'integer' && DTYPE_INFO[dtype].signed === true);
  const unsigned = dtypes.filter(dtype => DTYPE_INFO[dtype].kind === 'integer' && DTYPE_INFO[dtype].signed === false);
  const signedBits = signed.length ? Math.max(...signed.map(dtype => DTYPE_INFO[dtype].bits)) : 0;
  const unsignedBits = unsigned.length ? Math.max(...unsigned.map(dtype => DTYPE_INFO[dtype].bits)) : 0;
  if (!signed.length) return unsignedBits > 16 ? 'uint32' : unsignedBits > 8 ? 'uint16' : 'uint8';
  if (!unsigned.length) return signedBits > 16 ? 'int32' : signedBits > 8 ? 'int16' : 'int8';
  if (signedBits > unsignedBits) return signedBits > 16 ? 'int32' : signedBits > 8 ? 'int16' : 'int8';
  if (unsignedBits < 32) return unsignedBits === 8 ? 'int16' : 'int32';
  return 'float64';
}

const CASTING_RULES = Object.freeze(['no', 'safe', 'same-kind', 'unsafe']);
function numericDomain(dtype) {
  const info = getDTypeInfo(dtype);
  if (info.kind === 'float') return { kind: 'float', precision: info.bits === 32 ? 24 : 53 };
  const bits = info.bits, signed = info.signed === true;
  return { kind: 'integer', signed, min: signed ? -(2 ** (bits - 1)) : 0, max: signed ? (2 ** (bits - 1)) - 1 : (2 ** bits) - 1 };
}
/** Return whether a dtype-level conversion is permitted by a named casting policy. */
function canCastNumericDType(sourceDType, targetDType, casting = 'safe') {
  if (!isNumericDType(sourceDType)) throw new TypeError('unsupported source numeric dtype: ' + sourceDType);
  if (!isNumericDType(targetDType)) throw new TypeError('unsupported target numeric dtype: ' + targetDType);
  if (!CASTING_RULES.includes(casting)) throw new TypeError('unsupported casting rule: ' + casting);
  if (casting === 'unsafe') return true;
  if (casting === 'no') return sourceDType === targetDType;
  const source = numericDomain(sourceDType), target = numericDomain(targetDType);
  if (casting === 'same-kind') return (source.kind === target.kind && (source.kind !== 'integer' || !source.signed || target.signed)) || (source.kind === 'integer' && target.kind === 'float');
  if (source.kind === 'float') return target.kind === 'float' && target.precision >= source.precision;
  if (target.kind === 'float') return target.precision >= Math.ceil(Math.log2(Math.max(Math.abs(source.min), Math.abs(source.max)) + 1));
  return target.min <= source.min && target.max >= source.max;
}
/** Materialize numeric values in a target dtype after validating the dtype-level casting rule. */
function castNumericArray(values, targetDType, options = {}) {
  if (!values || typeof values.length !== 'number' || !Number.isSafeInteger(values.length) || values.length < 0) throw new TypeError('values must be an array-like numeric sequence');
  const sourceDType = options.sourceDType || dtypeForTypedArray(values) || 'float64';
  const casting = options.casting === undefined ? 'unsafe' : options.casting;
  if (!canCastNumericDType(sourceDType, targetDType, casting)) throw new TypeError('cannot cast ' + sourceDType + ' to ' + targetDType + ' under ' + casting + ' casting');
  return new NUMERIC_DTYPES[targetDType](values);
}

module.exports = { NUMERIC_DTYPES, DTYPE_INFO, getDTypeInfo, isNumericDType, dtypeForTypedArray, inferNumericDType, promoteNumericDTypes, canCastNumericDType, castNumericArray };
})(module, module.exports);

export default module.exports;
export const { NUMERIC_DTYPES, DTYPE_INFO, getDTypeInfo, isNumericDType, dtypeForTypedArray, inferNumericDType, promoteNumericDTypes, canCastNumericDType, castNumericArray } = module.exports;
