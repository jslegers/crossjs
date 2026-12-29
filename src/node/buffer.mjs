// GENERATED from src/node/buffer.cjs by scripts/generate-esm.cjs. Do not edit.
import _____util_bytes from '../util/bytes.mjs';
const module = { exports: {} };
(function (module, exports) {
/**
 * Buffer compatibility subset.
 *
 * Exports a Uint8Array-backed Buffer-like class with encodings, concatenation, comparison, numeric reads/writes and JSON support.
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
  if(typeof atob==='function'){var bin=atob(clean);out=new Uint8Array(bin.length);for(i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out;}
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
BufferCompat.prototype.toString=function(enc,start,end){enc=(enc||'utf8').toLowerCase();start=start||0;end=end===undefined?this.length:end;var a=this.subarray(Math.max(0,start),Math.min(this.length,end)),s='',i;if(enc==='hex'){if(utf8Decoder){var hex=new Uint8Array(a.length*2);for(i=0;i<a.length;i++){var pair=hexTable[a[i]];hex[i*2]=pair.charCodeAt(0);hex[i*2+1]=pair.charCodeAt(1);}return utf8Decoder.decode(hex);}for(i=0;i<a.length;i++)s+=hexTable[a[i]];return s;}if(enc==='ascii'||enc==='latin1'||enc==='binary'){if(enc!=='ascii')return fromCodes(a);var seven=new Uint8Array(a.length);for(i=0;i<a.length;i++)seven[i]=a[i]&127;return fromCodes(seven);}if(enc==='utf16le'||enc==='ucs2'){var units=new Uint16Array(a.length>>1);for(i=0;i<units.length;i++)units[i]=a[i*2]|a[i*2+1]<<8;for(i=0;i<units.length;i+=0x8000)s+=String.fromCharCode.apply(null,units.subarray(i,i+0x8000));return s;}if(enc==='base64'||enc==='base64url'){var encoded=typeof btoa==='function'?btoa(fromCodes(a)):'';return enc==='base64url'?encoded.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''):encoded;}if(typeof TextDecoder!=='undefined')return (utf8Decoder||(utf8Decoder=new TextDecoder('utf-8'))).decode(a);for(i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);try{return decodeURIComponent(escape(s));}catch(_){return s;}};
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
})(module, module.exports);

export default module.exports;
export const BufferCompat = module.exports;
