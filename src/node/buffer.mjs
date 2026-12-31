// GENERATED from src/node/buffer.cjs by scripts/generate-esm.cjs. Do not edit.
import _____util_bytes from '../util/bytes.mjs';
const module = { exports: {} };
(function (module, exports) {
/**
 * Node Buffer compatibility implementation.
 *
 * Provides Node-style typed-array-backed construction, shared ArrayBuffer views,
 * typed-array element copies, common encodings, numeric and BigInt accessors,
 * searching, copying, transcode and custom inspection.
 * @module node.buffer
 * @publicApi
 */

var __crossjsBytes = _____util_bytes;
function hexNibble(code) { return code >= 48 && code <= 57 ? code - 48 : code >= 65 && code <= 70 ? code - 55 : code >= 97 && code <= 102 ? code - 87 : -1; }
function bytesFromString(s, enc) {
 enc=(enc||'utf8').toLowerCase().replace(/[-_]/g,''); var i,c,out;
 if(enc==='hex'){out=new Uint8Array(Math.floor(s.length/2));for(i=0;i<out.length;i++){var hi=hexNibble(s.charCodeAt(i*2)),lo=hexNibble(s.charCodeAt(i*2+1));if(hi<0||lo<0)return out.slice(0,i);out[i]=(hi<<4)|lo;}return out;}
 if(enc==='base64'||enc==='base64url'){
  var clean=s.replace(/[^A-Za-z0-9+/_-]/g,'').replace(/-/g,'+').replace(/_/g,'/');
  return __crossjsBytes.decodeBase64(clean);
 }
 if(enc==='ascii'||enc==='latin1'||enc==='binary'){out=new Uint8Array(s.length);for(i=0;i<s.length;i++)out[i]=s.charCodeAt(i)&255;return out;}
 if(enc==='ucs2'||enc==='utf16le'){out=new Uint8Array(s.length*2);for(i=0;i<s.length;i++){c=s.charCodeAt(i);out[i*2]=c&255;out[i*2+1]=c>>>8;}return out;}
 if(enc!=='utf8')throw new TypeError('Unknown encoding: '+enc);
 if(typeof TextEncoder!=='undefined')return (utf8Encoder||(utf8Encoder=new TextEncoder())).encode(s);
 var u=unescape(encodeURIComponent(s));out=new Uint8Array(u.length);for(i=0;i<u.length;i++)out[i]=u.charCodeAt(i);return out;
}
var utf8Encoder = null;
var hexTable = []; for (var h = 0; h < 256; h++) hexTable.push((h < 16 ? '0' : '') + h.toString(16));
// Chunked to stay under engine argument limits.
function fromCodes(a){var s='',i;for(i=0;i<a.length;i+=0x8000)s+=String.fromCharCode.apply(null,Uint8Array.prototype.subarray.call(a,i,i+0x8000));return s;}
var utf8Decoder = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8') : null;
function BufferCompat(value,encoding){if(!(this instanceof BufferCompat))return BufferCompat.from(value,encoding);var b=BufferCompat.from(value,encoding);return make(b);}
function make(b){var u=new Uint8Array(b);if(Object.setPrototypeOf)Object.setPrototypeOf(u,BufferCompat.prototype);return u;}
function makeView(u){if(Object.setPrototypeOf)Object.setPrototypeOf(u,BufferCompat.prototype);return u;}
BufferCompat.prototype=Object.create(Uint8Array.prototype);BufferCompat.prototype.constructor=BufferCompat;
BufferCompat.from=function(v,e){if(typeof v==='string')return makeView(bytesFromString(v,e));if(typeof v==='number')throw new TypeError('Buffer.from does not accept a number');if(v&&v.type==='Buffer'&&Array.isArray(v.data))return make(v.data);if(v instanceof ArrayBuffer)return makeView(new Uint8Array(v));if(v&&v.buffer instanceof ArrayBuffer)return make(new Uint8Array(v.buffer,v.byteOffset||0,v.byteLength));return make(v);};
BufferCompat.alloc=function(n,fill,enc){if(!Number.isInteger(n)||n<0)throw new RangeError('Invalid buffer size');var b=make(new Uint8Array(n));if(fill!==undefined)b.fill(typeof fill==='string'?BufferCompat.from(fill,enc):fill);return b;};
BufferCompat.allocUnsafe=function(n){return BufferCompat.alloc(n);}; BufferCompat.allocUnsafeSlow=BufferCompat.allocUnsafe;
BufferCompat.isBuffer=function(v){return v instanceof Uint8Array&&v instanceof BufferCompat;}; BufferCompat.isEncoding=function(e){return /^(utf8|utf-8|hex|base64|base64url|ascii|latin1|binary|ucs2|ucs-2|utf16le)$/i.test(e||'');};
BufferCompat.byteLength=function(v,e){return typeof v==='string'?bytesFromString(v,e).length:v&&v.byteLength!==undefined?v.byteLength:0;}; BufferCompat.compare=function(a,b){for(var i=0,n=Math.min(a.length,b.length);i<n;i++)if(a[i]!==b[i])return a[i]<b[i]?-1:1;return a.length===b.length?0:a.length<b.length?-1:1;}; BufferCompat.concat=function(list,total){if(!Array.isArray(list))throw new TypeError('list must be an array');if(total===undefined)return make(__crossjsBytes.concatUint8Arrays(list));var out=BufferCompat.alloc(total),p=0;list.forEach(function(b){var view=__crossjsBytes.toUint8Array(b),n=Math.min(view.length,total-p);out.set(view.subarray(0,n),p);p+=n;});return out;};
BufferCompat.prototype.toString=function(enc,start,end){enc=(enc||'utf8').toLowerCase();start=start||0;end=end===undefined?this.length:end;var a=this.subarray(Math.max(0,start),Math.min(this.length,end)),s='',i;if(enc==='hex'){if(utf8Decoder){var hex=new Uint8Array(a.length*2);for(i=0;i<a.length;i++){var pair=hexTable[a[i]];hex[i*2]=pair.charCodeAt(0);hex[i*2+1]=pair.charCodeAt(1);}return utf8Decoder.decode(hex);}for(i=0;i<a.length;i++)s+=hexTable[a[i]];return s;}if(enc==='ascii'||enc==='latin1'||enc==='binary'){if(enc!=='ascii')return fromCodes(a);var seven=new Uint8Array(a.length);for(i=0;i<a.length;i++)seven[i]=a[i]&127;return fromCodes(seven);}if(enc==='utf16le'||enc==='ucs2'){var units=new Uint16Array(a.length>>1);for(i=0;i<units.length;i++)units[i]=a[i*2]|a[i*2+1]<<8;for(i=0;i<units.length;i+=0x8000)s+=String.fromCharCode.apply(null,units.subarray(i,i+0x8000));return s;}if(enc==='base64'||enc==='base64url'){return __crossjsBytes.encodeBase64(a,{urlSafe:enc==='base64url',padding:enc!=='base64url'});}if(typeof TextDecoder!=='undefined')return (utf8Decoder||(utf8Decoder=new TextDecoder('utf-8'))).decode(a);for(i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);try{return decodeURIComponent(escape(s));}catch(_){return s;}};
BufferCompat.prototype.equals=function(b){return BufferCompat.compare(this,b)===0;}; BufferCompat.prototype.compare=function(b){return BufferCompat.compare(this,b);}; BufferCompat.prototype.copy=function(target,ts,ss,se){ts=ts||0;ss=ss||0;se=se===undefined?this.length:se;var n=Math.min(se-ss,target.length-ts);if(n>0)target.set(this.subarray(ss,ss+n),ts);return Math.max(0,n);};
BufferCompat.prototype.write=function(str,offset,length,enc){if(typeof offset==='string'){enc=offset;offset=0;}offset=offset||0;var b=BufferCompat.from(str,enc),n=Math.min(length===undefined?b.length:length,b.length,this.length-offset);this.set(b.subarray(0,n),offset);return n;};
BufferCompat.prototype.fill=function(v,start,end,enc){if(typeof v==='string')v=BufferCompat.from(v,enc);if(typeof v==='number')return Uint8Array.prototype.fill.call(this,v,start,end);if(!v||!v.length)v=[0];start=start||0;end=end===undefined?this.length:end;for(var i=start;i<end;i++)this[i]=v[(i-start)%v.length];return this;};
['UInt8','Int8','UInt16LE','UInt16BE','Int16LE','Int16BE','UInt32LE','UInt32BE','Int32LE','Int32BE'].forEach(function(kind){var signed=kind.indexOf('Int')===0,le=kind.slice(-2)==='LE',bits=parseInt(kind.match(/8|16|32/)[0],10);BufferCompat.prototype['read'+kind]=function(o){o=o||0;var n=bits/8,v=0;if(o<0||o+n>this.length)throw new RangeError('Index out of range');for(var i=0;i<n;i++)v|=this[o+(le?i:n-1-i)]<<(8*i);if(signed&&bits===8&&v&128)v-=256;if(signed&&bits===16&&v&32768)v-=65536;return bits===32&&signed?v:v>>>0;};BufferCompat.prototype['write'+kind]=function(v,o){o=o||0;var n=bits/8;if(o<0||o+n>this.length)throw new RangeError('Index out of range');for(var i=0;i<n;i++)this[o+(le?i:n-1-i)]=(v>>>(8*i))&255;return o+n;};});
module.exports=BufferCompat;


// Additional Node-compatible numeric and utility operations.
function checkOffset(buf, offset, ext) {
  if (!Number.isInteger(offset) || offset < 0 || offset + ext > buf.length) throw new RangeError('Index out of range');
}
function readNumber(buf, offset, bytes, little, signed) {
  checkOffset(buf, offset, bytes); var n = 0, i;
  if (bytes <= 6) {
    if (little) for (i = bytes - 1; i >= 0; i--) n = n * 256 + buf[offset + i];
    else for (i = 0; i < bytes; i++) n = n * 256 + buf[offset + i];
    if (signed && n >= Math.pow(2, bytes * 8 - 1)) n -= Math.pow(2, bytes * 8);
    return n;
  }
  var view = new DataView(buf.buffer, buf.byteOffset + offset, bytes);
  if (bytes === 4) return little ? (signed ? view.getInt32(0, true) : view.getUint32(0, true)) : (signed ? view.getInt32(0, false) : view.getUint32(0, false));
}
function writeNumber(buf, value, offset, bytes, little, signed) {
  checkOffset(buf, offset, bytes);
  var min = signed ? -Math.pow(2, bytes * 8 - 1) : 0, max = signed ? Math.pow(2, bytes * 8 - 1) - 1 : Math.pow(2, bytes * 8) - 1;
  if (!Number.isInteger(value) || value < min || value > max) throw new RangeError('Value out of bounds');
  var n = value < 0 ? value + Math.pow(2, bytes * 8) : value, i;
  if (little) for (i = 0; i < bytes; i++) { buf[offset + i] = n % 256; n = Math.floor(n / 256); }
  else for (i = bytes - 1; i >= 0; i--) { buf[offset + i] = n % 256; n = Math.floor(n / 256); }
  return offset + bytes;
}
['UInt','Int'].forEach(function (sign) {
  var signed = sign === 'Int';
  [8,16,32].forEach(function(bits) {
    [true,false].forEach(function(le) {
      var suffix = bits === 8 ? '' : (le ? 'LE' : 'BE'), bytes = bits / 8;
      if (bits === 8 && !le) return;
      var name = sign + bits + suffix;
      BufferCompat.prototype['read'+name] = function(o) { return readNumber(this,o||0,bytes,le,signed); };
      BufferCompat.prototype['write'+name] = function(v,o) { return writeNumber(this,v,o||0,bytes,le,signed); };
    });
  });
});
['Float','Double'].forEach(function(kind) {
  var bytes = kind === 'Float' ? 4 : 8;
  [true,false].forEach(function(le) {
    var suffix = le ? 'LE' : 'BE', get = kind === 'Float' ? 'getFloat32' : 'getFloat64', set = kind === 'Float' ? 'setFloat32' : 'setFloat64';
    BufferCompat.prototype['read'+kind+suffix] = function(o) { o=o||0; checkOffset(this,o,bytes); return new DataView(this.buffer,this.byteOffset+o,bytes)[get](0,le); };
    BufferCompat.prototype['write'+kind+suffix] = function(v,o) { o=o||0; checkOffset(this,o,bytes); new DataView(this.buffer,this.byteOffset+o,bytes)[set](0,v,le); return o+bytes; };
  });
});
BufferCompat.prototype.swap16 = function(){ if(this.length%2)throw new RangeError('Buffer size must be a multiple of 16-bits'); for(var i=0;i<this.length;i+=2){var x=this[i];this[i]=this[i+1];this[i+1]=x;}return this; };
BufferCompat.prototype.swap32 = function(){ if(this.length%4)throw new RangeError('Buffer size must be a multiple of 32-bits'); for(var i=0;i<this.length;i+=4){var a=this[i],b=this[i+1];this[i]=this[i+3];this[i+1]=this[i+2];this[i+2]=b;this[i+3]=a;}return this; };
BufferCompat.prototype.swap64 = function(){ if(this.length%8)throw new RangeError('Buffer size must be a multiple of 64-bits'); for(var i=0;i<this.length;i+=8)for(var j=0;j<4;j++){var x=this[i+j];this[i+j]=this[i+7-j];this[i+7-j]=x;}return this; };
BufferCompat.prototype.toJSON = function(){var data=[];for(var i=0;i<this.length;i++)data.push(this[i]);return {type:'Buffer',data:data};};
BufferCompat.prototype.subarray = function(start,end){return makeView(Uint8Array.prototype.subarray.call(this,start,end));};
BufferCompat.prototype.slice = BufferCompat.prototype.subarray;
BufferCompat.prototype.indexOf = function(value, byteOffset, encoding){var needle=typeof value==='number'?[value&255]:BufferCompat.from(value,encoding);var start=byteOffset||0;if(start<0)start=Math.max(0,this.length+start);var len=needle.length,last=this.length-len;if(!len)return start<=last?start:-1;if(!Number.isInteger(start))return -1;var scan=Uint8Array.prototype.indexOf,first=needle[0];outer:for(var i=scan.call(this,first,start);i!==-1&&i<=last;i=scan.call(this,first,i+1)){for(var j=1;j<len;j++)if(this[i+j]!==needle[j])continue outer;return i;}return -1;};
BufferCompat.prototype.includes = function(v,o,e){return this.indexOf(v,o,e)!==-1;};
BufferCompat.prototype.lastIndexOf = function(value, byteOffset, encoding){var needle=typeof value==='number'?[value&255]:BufferCompat.from(value,encoding),start=byteOffset===undefined?this.length-needle.length:Math.min(byteOffset,this.length-needle.length);for(var i=start;i>=0;i--){var ok=true;for(var j=0;j<needle.length;j++)if(this[i+j]!==needle[j]){ok=false;break;}if(ok)return i;}return -1;};
BufferCompat.prototype.toLocaleString = BufferCompat.prototype.toString;
BufferCompat.prototype.inspect = function(){return '<Buffer '+Array.prototype.map.call(this,function(x){return ('0'+x.toString(16)).slice(-2);}).join(' ')+'>';};


// Variable-width integer operations and BigInt methods used by modern Node Buffer.
function checkVariable(buf, offset, byteLength) {
  if (!Number.isInteger(offset) || !Number.isInteger(byteLength) || byteLength < 1 || byteLength > 6 || offset < 0 || offset + byteLength > buf.length) throw new RangeError('Index out of range');
}
function readUIntLE(offset, byteLength) { checkVariable(this, offset, byteLength); var n=0; for(var i=byteLength-1;i>=0;i--) n=n*256+this[offset+i]; return n; }
function readUIntBE(offset, byteLength) { checkVariable(this, offset, byteLength); var n=0; for(var i=0;i<byteLength;i++) n=n*256+this[offset+i]; return n; }
function readIntLE(offset, byteLength) { var n=readUIntLE.call(this,offset,byteLength), limit=Math.pow(2,8*byteLength-1); return n>=limit?n-Math.pow(2,8*byteLength):n; }
function readIntBE(offset, byteLength) { var n=readUIntBE.call(this,offset,byteLength), limit=Math.pow(2,8*byteLength-1); return n>=limit?n-Math.pow(2,8*byteLength):n; }
function writeVar(value, offset, byteLength, little, signed) {
  checkVariable(this,offset,byteLength); var limit=Math.pow(2,8*byteLength), min=signed?-limit/2:0, max=signed?limit/2-1:limit-1;
  if(!Number.isInteger(value)||value<min||value>max) throw new RangeError('Value out of bounds');
  var n=value<0?value+limit:value;
  for(var i=0;i<byteLength;i++){var ix=little?i:byteLength-1-i;this[offset+ix]=n%256;n=Math.floor(n/256);}
  return offset+byteLength;
}
BufferCompat.prototype.readUIntLE=readUIntLE; BufferCompat.prototype.readUIntBE=readUIntBE;
BufferCompat.prototype.readIntLE=readIntLE; BufferCompat.prototype.readIntBE=readIntBE;
BufferCompat.prototype.writeUIntLE=function(v,o,n){return writeVar.call(this,v,o,n,true,false);};
BufferCompat.prototype.writeUIntBE=function(v,o,n){return writeVar.call(this,v,o,n,false,false);};
BufferCompat.prototype.writeIntLE=function(v,o,n){return writeVar.call(this,v,o,n,true,true);};
BufferCompat.prototype.writeIntBE=function(v,o,n){return writeVar.call(this,v,o,n,false,true);};
if(typeof BigInt==='function') {
  function readBig(offset, little, signed) { checkOffset(this,offset,8); var v=0n; for(var i=0;i<8;i++){var ix=little?7-i:i;v=(v<<8n)|BigInt(this[offset+ix]);} if(signed&&(v&(1n<<63n)))v-=1n<<64n; return v; }
  function writeBig(value, offset, little, signed) { checkOffset(this,offset,8); var v=BigInt(value), min=signed?-(1n<<63n):0n,max=signed?(1n<<63n)-1n:(1n<<64n)-1n; if(v<min||v>max)throw new RangeError('Value out of bounds');if(v<0)v+=(1n<<64n);for(var i=0;i<8;i++){var ix=little?i:7-i;this[offset+ix]=Number(v&255n);v>>=8n;}return offset+8; }
  BufferCompat.prototype.readBigUInt64LE=function(o){return readBig.call(this,o||0,true,false);};
  BufferCompat.prototype.readBigUInt64BE=function(o){return readBig.call(this,o||0,false,false);};
  BufferCompat.prototype.readBigInt64LE=function(o){return readBig.call(this,o||0,true,true);};
  BufferCompat.prototype.readBigInt64BE=function(o){return readBig.call(this,o||0,false,true);};
  BufferCompat.prototype.writeBigUInt64LE=function(v,o){return writeBig.call(this,v,o||0,true,false);};
  BufferCompat.prototype.writeBigUInt64BE=function(v,o){return writeBig.call(this,v,o||0,false,false);};
  BufferCompat.prototype.writeBigInt64LE=function(v,o){return writeBig.call(this,v,o||0,true,true);};
  BufferCompat.prototype.writeBigInt64BE=function(v,o){return writeBig.call(this,v,o||0,false,true);};
}
BufferCompat.prototype.readUint8=BufferCompat.prototype.readUInt8;
BufferCompat.prototype.readUint16LE=BufferCompat.prototype.readUInt16LE;
BufferCompat.prototype.readUint16BE=BufferCompat.prototype.readUInt16BE;
BufferCompat.prototype.readUint32LE=BufferCompat.prototype.readUInt32LE;
BufferCompat.prototype.readUint32BE=BufferCompat.prototype.readUInt32BE;
BufferCompat.prototype.writeUint8=BufferCompat.prototype.writeUInt8;
BufferCompat.prototype.writeUint16LE=BufferCompat.prototype.writeUInt16LE;
BufferCompat.prototype.writeUint16BE=BufferCompat.prototype.writeUInt16BE;
BufferCompat.prototype.writeUint32LE=BufferCompat.prototype.writeUInt32LE;
BufferCompat.prototype.writeUint32BE=BufferCompat.prototype.writeUInt32BE;
BufferCompat.prototype.toString = (function(original){ return function(enc,start,end){ if(enc && !BufferCompat.isEncoding(enc)) throw new TypeError('Unknown encoding: '+enc); return original.call(this,enc,start,end); }; })(BufferCompat.prototype.toString);


BufferCompat.poolSize = 8192;
BufferCompat.constants = { MAX_LENGTH: 0x7fffffff, MAX_STRING_LENGTH: 0x1fffffe8 };
BufferCompat.kMaxLength = BufferCompat.constants.MAX_LENGTH;
function normalizeEncoding(encoding) {
  if (encoding === undefined || encoding === null || encoding === '') return 'utf8';
  if (typeof encoding !== 'string') throw new TypeError('The "encoding" argument must be a string');
  var e = encoding.toLowerCase().replace(/[-_]/g, '');
  var aliases = { utf8: 'utf8', hex: 'hex', base64: 'base64', base64url: 'base64url', ascii: 'ascii', latin1: 'latin1', binary: 'latin1', ucs2: 'utf16le', utf16le: 'utf16le' };
  if (!aliases[e]) throw new TypeError('Unknown encoding: ' + encoding);
  return aliases[e];
}
function toInteger(value, fallback) {
  if (value === undefined) return fallback;
  var n = Number(value);
  if (!Number.isFinite(n)) return n === Infinity ? Number.MAX_SAFE_INTEGER : n === -Infinity ? Number.MIN_SAFE_INTEGER : 0;
  return Math.trunc(n);
}
function clampIndex(value, length, fallback) {
  var n = toInteger(value, fallback);
  if (n < 0) return Math.max(length + n, 0);
  return Math.min(n, length);
}
function isArrayBuffer(value) { return typeof ArrayBuffer !== 'undefined' && value instanceof ArrayBuffer; }
function isSharedArrayBuffer(value) { return typeof SharedArrayBuffer !== 'undefined' && value instanceof SharedArrayBuffer; }
function fromArrayLike(value) {
  var length = Number(value.length);
  if (!Number.isFinite(length) || length <= 0) return BufferCompat.alloc(0);
  length = Math.min(Math.floor(length), BufferCompat.constants.MAX_LENGTH);
  var out = BufferCompat.alloc(length);
  for (var i = 0; i < length; i++) out[i] = Number(value[i]) & 255;
  return out;
}
BufferCompat.from = function(value, encodingOrOffset, length) {
  if (typeof value === 'string') return makeView(bytesFromString(value, normalizeEncoding(encodingOrOffset)));
  if (typeof value === 'number') throw new TypeError('Buffer.from does not accept a number');
  if (typeof value === 'bigint') throw new TypeError('The first argument must be a string, Buffer, ArrayBuffer, Array, or array-like object.');
  if (value && value.type === 'Buffer' && Array.isArray(value.data)) return fromArrayLike(value.data);
  if (isArrayBuffer(value) || isSharedArrayBuffer(value)) {
    var offset = encodingOrOffset === undefined ? 0 : Number(encodingOrOffset);
    var size = value.byteLength;
    if (!Number.isInteger(offset) || offset < 0 || offset > size) throw new RangeError('"offset" is outside of buffer bounds');
    var available = size - offset;
    var byteLength = length === undefined ? available : Number(length);
    if (!Number.isInteger(byteLength) || byteLength < 0 || byteLength > available) throw new RangeError('"length" is outside of buffer bounds');
    return makeView(new Uint8Array(value, offset, byteLength));
  }
  if (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView && ArrayBuffer.isView(value)) {
    if (value instanceof DataView) return BufferCompat.alloc(0);
    return fromArrayLike(value);
  }
  if (value && typeof value === 'object' && typeof value.length === 'number') return fromArrayLike(value);
  throw new TypeError('The first argument must be a string, Buffer, ArrayBuffer, Array, or array-like object.');
};
BufferCompat.isEncoding = function(encoding) {
  if (typeof encoding !== 'string') return false;
  try { normalizeEncoding(encoding); return true; } catch (_) { return false; }
};
BufferCompat.byteLength = function(value, encoding) {
  if (typeof value !== 'string') {
    if (value && typeof value.byteLength === 'number' && (isArrayBuffer(value) || isSharedArrayBuffer(value) || (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView && ArrayBuffer.isView(value)))) return value.byteLength;
    throw new TypeError('The "string" argument must be of type string or an instance of Buffer, ArrayBuffer, or ArrayBufferView.');
  }
  var enc;
  try { enc = normalizeEncoding(encoding); } catch (_) { enc = 'utf8'; }
  if (enc === 'utf8') return bytesFromString(value, enc).length;
  if (enc === 'utf16le') return value.length * 2;
  if (enc === 'hex') return Math.floor(value.length / 2);
  if (enc === 'base64' || enc === 'base64url') return __crossjsBytes.decodeBase64(value.replace(/[^A-Za-z0-9+/_-]/g, '').replace(/-/g, '+').replace(/_/g, '/')).length;
  return value.length;
};
BufferCompat.alloc = function(size, fill, encoding) {
  if (!Number.isInteger(size) || size < 0 || size > BufferCompat.constants.MAX_LENGTH) throw new RangeError('"size" argument is out of range');
  var out = make(new Uint8Array(size));
  if (fill !== undefined) out.fill(fill, 0, out.length, encoding);
  return out;
};
BufferCompat.allocUnsafe = function(size) { return BufferCompat.alloc(size); };
BufferCompat.allocUnsafeSlow = BufferCompat.allocUnsafe;
BufferCompat.concat = function(list, totalLength) {
  if (!Array.isArray(list)) throw new TypeError('"list" must be an array of Buffers or Uint8Arrays.');
  var total = totalLength === undefined ? list.reduce(function(n, item) { return n + item.length; }, 0) : totalLength;
  if (!Number.isInteger(total) || total < 0 || total > BufferCompat.constants.MAX_LENGTH) throw new RangeError('"length" is out of range.');
  var out = BufferCompat.alloc(total), offset = 0;
  for (var i = 0; i < list.length && offset < total; i++) {
    if (!(list[i] instanceof Uint8Array)) throw new TypeError('list elements must be Buffers or Uint8Arrays');
    var count = Math.min(list[i].length, total - offset);
    out.set(list[i].subarray(0, count), offset); offset += count;
  }
  return out;
};
BufferCompat.compare = function(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) throw new TypeError('The "buf1" and "buf2" arguments must be Buffer or Uint8Array instances.');
  for (var i = 0, n = Math.min(a.length, b.length); i < n; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  return a.length === b.length ? 0 : a.length < b.length ? -1 : 1;
};
BufferCompat.copyBytesFrom = function(view, offset, length) {
  if (typeof ArrayBuffer === 'undefined' || !ArrayBuffer.isView(view) || view instanceof DataView) throw new TypeError('"view" argument must be a typed array');
  var start = offset === undefined ? 0 : Number(offset);
  var count = length === undefined ? view.length - start : Number(length);
  if (!Number.isInteger(start) || start < 0 || start > view.length) throw new RangeError('"offset" is out of range');
  if (!Number.isInteger(count) || count < 0 || start + count > view.length) throw new RangeError('"length" is out of range');
  return make(new Uint8Array(new Uint8Array(view.buffer, view.byteOffset + start * view.BYTES_PER_ELEMENT, count * view.BYTES_PER_ELEMENT)));
};
BufferCompat.isAscii = function(input) {
  if (!(input instanceof Uint8Array)) throw new TypeError('The "input" argument must be a Buffer or Uint8Array.');
  for (var i = 0; i < input.length; i++) if (input[i] > 0x7f) return false;
  return true;
};
BufferCompat.isUtf8 = function(input) {
  if (!(input instanceof Uint8Array)) throw new TypeError('The "input" argument must be a Buffer or Uint8Array.');
  var i = 0, c, c2, c3, c4;
  while (i < input.length) {
    c = input[i++];
    if (c <= 0x7f) continue;
    if (c >= 0xc2 && c <= 0xdf) {
      if (i >= input.length || (input[i++] & 0xc0) !== 0x80) return false;
    } else if (c >= 0xe0 && c <= 0xef) {
      if (i + 1 >= input.length) return false;
      c2 = input[i++]; c3 = input[i++];
      if ((c2 & 0xc0) !== 0x80 || (c3 & 0xc0) !== 0x80 || (c === 0xe0 && c2 < 0xa0) || (c === 0xed && c2 >= 0xa0)) return false;
    } else if (c >= 0xf0 && c <= 0xf4) {
      if (i + 2 >= input.length) return false;
      c2 = input[i++]; c3 = input[i++]; c4 = input[i++];
      if ((c2 & 0xc0) !== 0x80 || (c3 & 0xc0) !== 0x80 || (c4 & 0xc0) !== 0x80 || (c === 0xf0 && c2 < 0x90) || (c === 0xf4 && c2 >= 0x90)) return false;
    } else return false;
  }
  return true;
};
BufferCompat.transcode = function(source, fromEncoding, toEncoding) {
  if (!(source instanceof Uint8Array)) throw new TypeError('"source" must be a Buffer or Uint8Array');
  var from = normalizeEncoding(fromEncoding), to = normalizeEncoding(toEncoding);
  if (['utf8', 'utf16le', 'latin1'].indexOf(from) === -1 || ['utf8', 'utf16le', 'latin1', 'ascii'].indexOf(to) === -1) throw new TypeError('Unsupported encoding for transcode');
  var text = BufferCompat.from(source).toString(from);
  if (to === 'ascii' || to === 'latin1') {
    var out = BufferCompat.alloc(text.length);
    for (var i = 0; i < text.length; i++) out[i] = text.charCodeAt(i) <= (to === 'ascii' ? 0x7f : 0xff) ? text.charCodeAt(i) : 0x3f;
    return out;
  }
  return BufferCompat.from(text, to);
};
Object.defineProperty(BufferCompat.prototype, 'parent', { configurable: true, get: function() { return this.buffer; } });
Object.defineProperty(BufferCompat.prototype, 'offset', { configurable: true, get: function() { return this.byteOffset; } });
BufferCompat.prototype.toString = function(encoding, start, end) {
  var enc = normalizeEncoding(encoding);
  var from = clampIndex(start, this.length, 0), to = clampIndex(end, this.length, this.length);
  if (to <= from) return '';
  var view = Uint8Array.prototype.subarray.call(this, from, to), s = '', i;
  if (enc === 'hex') { for (i = 0; i < view.length; i++) s += hexTable[view[i]]; return s; }
  if (enc === 'base64' || enc === 'base64url') return __crossjsBytes.encodeBase64(view, { urlSafe: enc === 'base64url', padding: enc === 'base64' });
  if (enc === 'ascii' || enc === 'latin1') {
    var chars = new Uint8Array(view.length);
    for (i = 0; i < view.length; i++) chars[i] = enc === 'ascii' ? view[i] & 0x7f : view[i];
    return fromCodes(chars);
  }
  if (enc === 'utf16le') {
    for (i = 0; i + 1 < view.length; i += 2) s += String.fromCharCode(view[i] | view[i + 1] << 8);
    return s;
  }
  if (typeof TextDecoder !== 'undefined') return (utf8Decoder || (utf8Decoder = new TextDecoder('utf-8'))).decode(view);
  for (i = 0; i < view.length; i++) s += String.fromCharCode(view[i]);
  try { return decodeURIComponent(escape(s)); } catch (_) { return s; }
};
BufferCompat.prototype.write = function(string, offset, length, encoding) {
  if (typeof offset === 'string') { encoding = offset; offset = 0; length = undefined; }
  else if (typeof length === 'string') { encoding = length; length = undefined; }
  if (typeof string !== 'string') throw new TypeError('"string" argument must be of type string');
  var start = offset === undefined ? 0 : Number(offset);
  if (!Number.isInteger(start) || start < 0 || start > this.length) throw new RangeError('"offset" is out of range');
  var max = length === undefined ? this.length - start : Number(length);
  if (!Number.isInteger(max) || max < 0) throw new RangeError('"length" is out of range');
  max = Math.min(max, this.length - start);
  var bytes = BufferCompat.from(String(string), normalizeEncoding(encoding));
  var count = Math.min(max, bytes.length);
  this.set(bytes.subarray(0, count), start);
  return count;
};
BufferCompat.prototype.fill = function(value, start, end, encoding) {
  if (typeof start === 'string') { encoding = start; start = 0; end = this.length; }
  else if (typeof end === 'string') { encoding = end; end = this.length; }
  var rawStart = toInteger(start, 0), rawEnd = toInteger(end, this.length);
  if (rawStart < 0 || rawStart > this.length || rawEnd < 0) throw new RangeError('"start" or "end" is out of range');
  var from = Math.min(rawStart, this.length), to = Math.min(rawEnd, this.length);
  if (to < from) throw new RangeError('"end" is out of range');
  if (typeof value === 'number') { Uint8Array.prototype.fill.call(this, value, from, to); return this; }
  var pattern;
  if (typeof value === 'string') pattern = BufferCompat.from(value, normalizeEncoding(encoding));
  else if (value instanceof Uint8Array) pattern = value;
  else if (value === undefined || value === null) pattern = BufferCompat.from([0]);
  else throw new TypeError('"value" argument must be a string, number, Buffer or Uint8Array');
  if (!pattern.length) pattern = BufferCompat.from([0]);
  for (var i = from; i < to; i++) this[i] = pattern[(i - from) % pattern.length];
  return this;
};
BufferCompat.prototype.copy = function(target, targetStart, sourceStart, sourceEnd) {
  if (!(target instanceof Uint8Array)) throw new TypeError('"target" must be a Buffer or Uint8Array');
  var rawTs = toInteger(targetStart, 0), rawSs = toInteger(sourceStart, 0), rawSe = toInteger(sourceEnd, this.length);
  if (rawTs < 0 || rawSs < 0 || rawSe < 0) throw new RangeError('source and target offsets must be non-negative');
  var ts = Math.min(rawTs, target.length);
  var ss = Math.min(rawSs, this.length);
  var se = Math.min(rawSe, this.length);
  var count = Math.max(0, Math.min(se - ss, target.length - ts));
  if (count) target.set(Uint8Array.prototype.subarray.call(this, ss, ss + count), ts);
  return count;
};
BufferCompat.prototype.compare = function(target, targetStart, targetEnd, sourceStart, sourceEnd) {
  if (!(target instanceof Uint8Array)) throw new TypeError('"target" must be a Buffer or Uint8Array');
  var rawTs = toInteger(targetStart, 0), rawTe = toInteger(targetEnd, target.length);
  var rawSs = toInteger(sourceStart, 0), rawSe = toInteger(sourceEnd, this.length);
  if (rawTs < 0 || rawTe < 0 || rawSs < 0 || rawSe < 0) throw new RangeError('comparison offsets must be non-negative');
  var ts = Math.min(rawTs, target.length), te = Math.min(rawTe, target.length);
  var ss = Math.min(rawSs, this.length), se = Math.min(rawSe, this.length);
  return BufferCompat.compare(Uint8Array.prototype.subarray.call(this, ss, se), target.subarray(ts, te));
};
BufferCompat.prototype.indexOf = function(value, byteOffset, encoding) {
  if (typeof byteOffset === 'string') { encoding = byteOffset; byteOffset = 0; }
  if (typeof value === 'number' && !Number.isInteger(value)) return -1;
  var needle = typeof value === 'number' ? BufferCompat.from([value]) : BufferCompat.from(value, encoding);
  var start = toInteger(byteOffset, 0);
  if (start < 0) start = Math.max(this.length + start, 0);
  if (!needle.length) return Math.min(start, this.length);
  outer: for (var i = start; i <= this.length - needle.length; i++) {
    for (var j = 0; j < needle.length; j++) if (this[i + j] !== needle[j]) continue outer;
    return i;
  }
  return -1;
};
BufferCompat.prototype.includes = function(value, offset, encoding) { return this.indexOf(value, offset, encoding) !== -1; };
BufferCompat.prototype.lastIndexOf = function(value, byteOffset, encoding) {
  if (typeof byteOffset === 'string') { encoding = byteOffset; byteOffset = undefined; }
  if (typeof value === 'number' && !Number.isInteger(value)) return -1;
  var needle = typeof value === 'number' ? BufferCompat.from([value]) : BufferCompat.from(value, encoding);
  var start = byteOffset === undefined ? this.length - needle.length : toInteger(byteOffset, 0);
  if (start < 0) start = this.length + start;
  start = Math.min(start, this.length - needle.length);
  if (!needle.length) return Math.max(0, Math.min(start, this.length));
  outer: for (var i = start; i >= 0; i--) {
    for (var j = 0; j < needle.length; j++) if (this[i + j] !== needle[j]) continue outer;
    return i;
  }
  return -1;
};
BufferCompat.prototype.inspect = function() {
  var limit = 50, parts = [];
  for (var i = 0; i < Math.min(this.length, limit); i++) parts.push(hexTable[this[i]]);
  return '<Buffer ' + parts.join(' ') + (this.length > limit ? ' ... ' : '') + '>';
};
BufferCompat.prototype.toLocaleString = BufferCompat.prototype.toString;
BufferCompat.prototype.toJSON = function() { return { type: 'Buffer', data: Array.prototype.slice.call(this) }; };
if (typeof Symbol === 'function' && Symbol.for) {
  BufferCompat.prototype[Symbol.for('nodejs.util.inspect.custom')] = function() { return this.inspect(); };
}
BufferCompat.isBuffer = function(value) { return value instanceof Uint8Array && value instanceof BufferCompat; };

BufferCompat.Buffer = BufferCompat;
BufferCompat.BufferCompat = BufferCompat;
BufferCompat.SlowBuffer = function(size) { return BufferCompat.alloc(size); };
BufferCompat.INSPECT_MAX_BYTES = 50;
BufferCompat.kStringMaxLength = BufferCompat.constants.MAX_STRING_LENGTH;
BufferCompat.transcode = BufferCompat.transcode;
BufferCompat.isUtf8 = BufferCompat.isUtf8;
BufferCompat.isAscii = BufferCompat.isAscii;
})(module, module.exports);

export default module.exports;
export const BufferCompat = module.exports;
export const { Buffer, SlowBuffer, constants, INSPECT_MAX_BYTES, kMaxLength, kStringMaxLength, transcode, isUtf8, isAscii } = module.exports;
