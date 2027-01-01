// GENERATED from src/util/column.cjs by scripts/generate-esm.cjs. Do not edit.
import ____storage from './storage.mjs';
import ____nd_array from './nd-array.mjs';
import ____dtype from './dtype.mjs';
const module = { exports: {} };
(function (module, exports) {
const {NumericStorage}=____storage;
const {NDArray}=____nd_array;
const {castNumericArray}=____dtype;
function indexOf(i,n){if(!Number.isInteger(i))throw new TypeError('index must be an integer');i=i<0?i+n:i;if(i<0||i>=n)throw new RangeError('index out of range');return i;}
/**
 * Nullable typed column with a separate null mask and zero-copy NDArray interop.
 * @publicApi
 * @module util.column
 */
const COLUMN_BRAND = Symbol.for('crossjs.Column');
class Column {
  constructor(storage,options={}) {
    this.storage=storage instanceof NumericStorage?storage:new NumericStorage(storage,options);
    this.name=options.name==null?null:String(options.name); this.offset=options.offset||0; this.stride=options.stride===undefined?1:options.stride;
    this.length=options.length===undefined?Math.max(0,Math.floor((this.storage.length-1-this.offset)/Math.max(1,this.stride))+1):options.length;
    if(!Number.isSafeInteger(this.offset)||this.offset<0||!Number.isSafeInteger(this.stride)||this.stride<0||!Number.isSafeInteger(this.length)||this.length<0||(this.length&&this.offset+(this.length-1)*this.stride>=this.storage.length))throw new RangeError('invalid column view');
    this.nullMask=options.nullMask||new Uint8Array(this.storage.length); this.maskOffset=options.maskOffset===undefined?this.offset:options.maskOffset; this.maskStride=options.maskStride===undefined?this.stride:options.maskStride;
    this.missingMask=options.missingMask||new Uint8Array(this.storage.length); this.missingOffset=options.missingOffset===undefined?this.offset:options.missingOffset; this.missingStride=options.missingStride===undefined?this.stride:options.missingStride;
    if(!(this.nullMask instanceof Uint8Array)||!Number.isSafeInteger(this.maskOffset)||this.maskOffset<0||!Number.isSafeInteger(this.maskStride)||this.maskStride<0||(this.length&&this.maskOffset+(this.length-1)*this.maskStride>=this.nullMask.length))throw new RangeError('invalid null mask');
    if(!(this.missingMask instanceof Uint8Array)||!Number.isSafeInteger(this.missingOffset)||this.missingOffset<0||!Number.isSafeInteger(this.missingStride)||this.missingStride<0||(this.length&&this.missingOffset+(this.length-1)*this.missingStride>=this.missingMask.length))throw new RangeError('invalid missing mask');
    for(let i=0;i<this.length;i++)if(this.nullMask[this.maskOffset+i*this.maskStride]&&this.missingMask[this.missingOffset+i*this.missingStride])throw new TypeError('a column value cannot be both null and missing');
    this.readonly=options.readonly===true||this.storage.readonly;
  }
  static from(values,options={}) { const a=Array.from(values),s=NumericStorage.allocate(a.length,{dtype:options.dtype||'float64'}),mask=new Uint8Array(a.length),missing=new Uint8Array(a.length); for(let i=0;i<a.length;i++){if(a[i]===null)mask[i]=1;else if(a[i]===undefined)missing[i]=1;else s.data[i]=a[i];} return new Column(s,{name:options.name,nullMask:mask,missingMask:missing}); }
  static fromNDArray(a,options={}) { if(!(a instanceof NDArray)||a.rank!==1)throw new TypeError('expected a one-dimensional NDArray'); return new Column(a.storage,{name:options.name,offset:a.offset,stride:a.strides[0],length:a.shape[0],readonly:a.readonly}); }
  get dtype(){return this.storage.dtype;} get data(){return this.storage.data;} get memoryDomain(){return this.storage.memoryDomain;} get ownership(){return this.storage.ownership;}
  get(i){i=indexOf(i,this.length);if(this.nullMask[this.maskOffset+i*this.maskStride])return null;if(this.missingMask[this.missingOffset+i*this.missingStride])return undefined;return this.data[this.offset+i*this.stride];}
  set(i,v){if(this.readonly)throw new TypeError('column is read-only');i=indexOf(i,this.length);const m=this.maskOffset+i*this.maskStride,missing=this.missingOffset+i*this.missingStride;if(v===null){this.nullMask[m]=1;this.missingMask[missing]=0;}else if(v===undefined){this.nullMask[m]=0;this.missingMask[missing]=1;}else{this.data[this.offset+i*this.stride]=v;this.nullMask[m]=0;this.missingMask[missing]=0;}return this;}
  get nullCount(){let n=0;for(let i=0;i<this.length;i++)n+=this.nullMask[this.maskOffset+i*this.maskStride]?1:0;return n;}
  get missingCount(){let n=0;for(let i=0;i<this.length;i++)n+=this.missingMask[this.missingOffset+i*this.missingStride]?1:0;return n;}
  slice(start=0,end=this.length,step=1){if(![start,end,step].every(Number.isInteger)||step<=0)throw new RangeError('invalid slice');start=start<0?Math.max(this.length+start,0):Math.min(start,this.length);end=end<0?Math.max(this.length+end,0):Math.min(end,this.length);const length=Math.max(0,Math.ceil((end-start)/step));return new Column(this.storage,{name:this.name,offset:this.offset+start*this.stride,stride:this.stride*step,length,nullMask:this.nullMask,maskOffset:this.maskOffset+start*this.maskStride,maskStride:this.maskStride*step,missingMask:this.missingMask,missingOffset:this.missingOffset+start*this.missingStride,missingStride:this.missingStride*step,readonly:this.readonly});}
  astype(dtype,options={}) {
    if(!options||typeof options!=='object'||Array.isArray(options))throw new TypeError('options must be an object');
    const values=new this.data.constructor(this.length),mask=new Uint8Array(this.length),missing=new Uint8Array(this.length);
    for(let i=0;i<this.length;i++){const value=this.get(i);if(value===null)mask[i]=1;else if(value===undefined)missing[i]=1;else values[i]=value;}
    const converted=castNumericArray(values,dtype,{sourceDType:this.dtype,casting:options.casting===undefined?'unsafe':options.casting});
    return new Column(converted,{name:this.name,nullMask:mask,missingMask:missing});
  }
  toNDArray(options={}){if((this.nullCount||this.missingCount)&&options.nulls!=='zero')throw new TypeError('column contains nulls or missing values; use { nulls: "zero" }');if(!this.nullCount&&!this.missingCount&&!options.copy)return new NDArray(this.storage,[this.length],{offset:this.offset,strides:[this.stride],readonly:this.readonly});const out=NumericStorage.allocate(this.length,{dtype:this.dtype});for(let i=0;i<this.length;i++)out.data[i]=this.get(i)??(options.fillValue??0);return new NDArray(out,[this.length]);}
  toArray(){return Array.from({length:this.length},(_,i)=>this.get(i));}
  toJSON(){return {name:this.name,dtype:this.dtype,values:this.toArray().map(value=>value===undefined?{__crossjsMissing:true}:typeof value==='number'&&!Number.isFinite(value)?{__crossjsNumber:String(value)}:value)};}
  static fromJSON(v,options={}){if(!v||!Array.isArray(v.values))throw new TypeError('invalid column JSON');return Column.from(v.values.map(value=>value&&value.__crossjsMissing===true?undefined:value&&value.__crossjsNumber?Number(value.__crossjsNumber):value),{dtype:options.dtype||v.dtype,name:options.name??v.name});}
}
Object.defineProperty(Column.prototype, COLUMN_BRAND, { value: true });
module.exports={Column};
})(module, module.exports);

export default module.exports;
export const { Column } = module.exports;
