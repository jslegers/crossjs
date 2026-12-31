// GENERATED from src/web/polyfills/blob.cjs by scripts/generate-esm.cjs. Do not edit.
import ____streams from './streams.mjs';
import ____text_encoding from './text-encoding.mjs';
const module = { exports: {} };
(function (module, exports) {
/**
 * Blob and File data models.
 *
 * Exports byte-backed Blob and File classes with slicing, text, arrayBuffer and stream methods.
 * @module web.blob
 * @publicApi
 */

const {ReadableStream}=____streams;
const te = ____text_encoding.TextEncoder;
function bytes(part) {
  if (part == null) return new Uint8Array(0);
  if (part instanceof Blob) return part._bytes;
  if (typeof ArrayBuffer !== 'undefined' && part instanceof ArrayBuffer) return new Uint8Array(part);
  if (ArrayBuffer.isView(part)) return new Uint8Array(part.buffer, part.byteOffset, part.byteLength);
  return new te().encode(String(part).replace(/\r\n|\r|\n/g, '\n'));
}
function Blob(parts, options) {
  parts = parts == null ? [] : Array.from(parts); options = options || {};
  const chunks = parts.map(bytes); let size = 0; for (let i = 0; i < chunks.length; i++) size += chunks[i].length;
  this._bytes = new Uint8Array(size); let off = 0; for (let i = 0; i < chunks.length; i++) { const b = chunks[i]; this._bytes.set(b, off); off += b.length; }
  this.size = size; this.type = String(options.type || '').toLowerCase();
  if (/[\x00-\x1f\x7f-\uffff]/.test(this.type)) this.type = '';
}
Blob.prototype.arrayBuffer = async function () { return this._bytes.slice().buffer; };
Blob.prototype.stream = function () { const bytes=this._bytes;let offset=0;return new ReadableStream({type:'bytes',pull(controller){if(offset>=bytes.length){controller.close();return;}const end=Math.min(offset+65536,bytes.length);controller.enqueue(bytes.slice(offset,end));offset=end;}}); };
Blob.prototype.text = async function () { return new (____text_encoding.TextDecoder)().decode(this._bytes); };
Blob.prototype.slice = function (start, end, type) { const n=this.size, s=start===undefined?0:Number(start), e=end===undefined?n:Number(end); const a=s<0?Math.max(n+s,0):Math.min(s,n), b=e<0?Math.max(n+e,0):Math.min(e,n); return new Blob([this._bytes.slice(a,Math.max(a,b))],{type:type||''}); };
Object.defineProperty(Blob.prototype, Symbol.toStringTag, {value:'Blob'});
function File(parts, name, options) { options=options||{}; Blob.call(this,parts,options); this.name=String(name).replace(/[\\/]/g,'').replace(/[\r\n]/g,''); this.lastModified=options.lastModified===undefined?Date.now():Number(options.lastModified); }
File.prototype=Object.create(Blob.prototype); File.prototype.constructor=File; Object.defineProperty(File.prototype,Symbol.toStringTag,{value:'File'});
module.exports={Blob,File,available:true,install(g){if(!g.Blob)g.Blob=Blob;if(!g.File)g.File=File;},detect(){return false;}};
})(module, module.exports);

export default module.exports;
export const { Blob, File, available, detect, install } = module.exports;
