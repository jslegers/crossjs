// GENERATED from src/foundation/storage.cjs by scripts/generate-esm.cjs. Do not edit.
import ____dtype from './dtype.mjs';
const module = { exports: {} };
(function (module, exports) {
const { NUMERIC_DTYPES, DTYPE_INFO, getDTypeInfo, isNumericDType, dtypeForTypedArray, inferNumericDType, promoteNumericDTypes, canCastNumericDType, castNumericArray } = ____dtype;
const TYPES = NUMERIC_DTYPES;
const ARRAY_BUFFER_BYTE_LENGTH = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, 'byteLength').get;
const isArrayBuffer = b => {
  try { ARRAY_BUFFER_BYTE_LENGTH.call(b); return true; } catch { return false; }
};
const SHARED_ARRAY_BUFFER_BYTE_LENGTH = typeof SharedArrayBuffer === 'undefined'
  ? null
  : Object.getOwnPropertyDescriptor(SharedArrayBuffer.prototype, 'byteLength').get;
const isShared = b => {
  if (!SHARED_ARRAY_BUFFER_BYTE_LENGTH) return false;
  try { SHARED_ARRAY_BUFFER_BYTE_LENGTH.call(b); return true; } catch { return false; }
};
function dtypeOf(value, dtype) {
  if (dtype !== undefined) { if (!isNumericDType(dtype)) throw new TypeError('unsupported dtype: '+dtype); return dtype; }
  return inferNumericDType(value);
}
/**
 * Shared typed numerical memory with explicit copy, ownership and transfer semantics.
 * @publicApi
 * @module util.storage
 */
class NumericStorage {
  constructor(source, options={}) {
    const dtype=dtypeOf(source,options.dtype), Type=TYPES[dtype]; let data;
    const sourceBuffer = source instanceof NumericStorage ? source.data.buffer
      : ArrayBuffer.isView(source) && dtypeForTypedArray(source) !== undefined ? source.buffer
      : isArrayBuffer(source) || isShared(source) ? source : null;
    if (source instanceof NumericStorage) {
      if (options.dtype && options.dtype!==source.dtype) throw new TypeError('cannot reinterpret storage with another dtype');
      data=options.copy ? new Type(source.data) : source.data;
    } else if (isArrayBuffer(source) || isShared(source)) {
      const offset=options.byteOffset===undefined?0:options.byteOffset, length=options.length===undefined?(source.byteLength-offset)/Type.BYTES_PER_ELEMENT:options.length;
      if (!Number.isSafeInteger(offset)||offset<0||offset%Type.BYTES_PER_ELEMENT||!Number.isSafeInteger(length)||length<0||offset+length*Type.BYTES_PER_ELEMENT>source.byteLength) throw new RangeError('invalid buffer view');
      const view = new Type(source,offset,length);
      data=options.copy ? new Type(view) : view;
    } else if (ArrayBuffer.isView(source) && dtypeForTypedArray(source) !== undefined) data=source.constructor===Type&&!options.copy?source:new Type(source);
    else if (Array.isArray(source)) data=new Type(source);
    else if (source==null) { const n=options.length===undefined?0:options.length; if(!Number.isSafeInteger(n)||n<0) throw new RangeError('invalid storage length'); data=new Type(n); }
    else throw new TypeError('unsupported numeric storage source');
    const shared=isShared(data.buffer), aliasesSource=sourceBuffer!==null&&data.buffer===sourceBuffer;
    const inferredOwnership=source instanceof NumericStorage&&!options.copy?source.ownership:aliasesSource?(shared?'shared':'borrowed'):'owned'; const ownership=options.ownership===undefined?inferredOwnership:options.ownership;
    if(!['owned','borrowed','shared'].includes(ownership)||(ownership==='shared'&&!shared)) throw new TypeError('invalid storage ownership');
    this.data=data; this.dtype=dtype; this.ownership=ownership; this.readonly=options.readonly===true||(source instanceof NumericStorage&&source.readonly); this.memoryDomain=shared?'shared':'host';
  }
  static allocate(length,options={}) { if(!Number.isSafeInteger(length)||length<0) throw new RangeError('invalid storage length'); return new NumericStorage(null,{...options,length,ownership:options.ownership===undefined?'owned':options.ownership}); }
  static from(source,options={}) { return source instanceof NumericStorage&&!Object.keys(options).length?source:new NumericStorage(source,options); }
  static fromTransferable(d) {
    if(!d||d.type!=='crossjs.numeric-storage'||d.version!==1||!isNumericDType(d.dtype)||(!isArrayBuffer(d.buffer)&&!isShared(d.buffer))||!Number.isSafeInteger(d.byteOffset)||d.byteOffset<0||!Number.isSafeInteger(d.length)||d.length<0||(d.readonly!==undefined&&typeof d.readonly!=='boolean')) throw new TypeError('invalid storage descriptor');
    return new NumericStorage(d.buffer,{dtype:d.dtype,byteOffset:d.byteOffset,length:d.length,ownership:isShared(d.buffer)?'shared':'borrowed',readonly:d.readonly===true});
  }
  get length(){return this.data.length;} get byteLength(){return this.data.byteLength;} get byteOffset(){return this.data.byteOffset;} get buffer(){return this.data.buffer;} get shared(){return isShared(this.data.buffer);} get contiguous(){return true;} get alignment(){return this.data.byteOffset % this.data.BYTES_PER_ELEMENT === 0;}
  view(offset=0,length=this.length-offset) { if(!Number.isSafeInteger(offset)||!Number.isSafeInteger(length)||offset<0||length<0||offset+length>this.length) throw new RangeError('view out of bounds'); return new NumericStorage(this.data.subarray(offset,offset+length),{dtype:this.dtype,ownership:this.ownership,readonly:this.readonly}); }
  toTypedArray(options={}) { return options.copy?new this.data.constructor(this.data):this.data; }
  clone(){return new NumericStorage(this.data,{dtype:this.dtype,copy:true,ownership:'owned'});}
  toTransferable(options={}) { const data=options.copy===false?this.data:new this.data.constructor(this.data); const descriptor=Object.freeze({type:'crossjs.numeric-storage',version:1,dtype:this.dtype,buffer:data.buffer,byteOffset:data.byteOffset,length:data.length,readonly:this.readonly}); return {descriptor,transferList:isShared(data.buffer)?[]:[data.buffer]}; }
}
module.exports={NumericStorage,NUMERIC_STORAGE_DTYPES:TYPES,NUMERIC_DTYPES,DTYPE_INFO,getDTypeInfo,isNumericDType,dtypeForTypedArray,inferNumericDType,promoteNumericDTypes,canCastNumericDType,castNumericArray};
})(module, module.exports);

export default module.exports;
export const { NumericStorage, NUMERIC_STORAGE_DTYPES, NUMERIC_DTYPES, DTYPE_INFO, getDTypeInfo, isNumericDType, dtypeForTypedArray, inferNumericDType, promoteNumericDTypes, canCastNumericDType, castNumericArray } = module.exports;
