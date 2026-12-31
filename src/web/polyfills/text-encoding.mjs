// GENERATED from src/web/polyfills/text-encoding.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * TextEncoder and TextDecoder fallback.
 *
 * Exports UTF-8 encoding and decoding with streaming, fatal and BOM options, plus supported legacy decode labels.
 * @module web.text-encoding
 * @publicApi
 */

// CrossJS text encoding fallback. UTF-8 is implemented directly; UTF-16 and
// single-byte legacy labels are supported by the decoder for common WPT cases.
function TextEncoder() { this.encoding = 'utf-8'; }
function scalarAt(s, i) {
  var c = s.charCodeAt(i), read = 1;
  if (c >= 0xD800 && c <= 0xDBFF) {
    var d = s.charCodeAt(i + 1);
    if (d >= 0xDC00 && d <= 0xDFFF) { c = 0x10000 + ((c - 0xD800) << 10) + d - 0xDC00; read = 2; }
    else c = 0xFFFD;
  } else if (c >= 0xDC00 && c <= 0xDFFF) c = 0xFFFD;
  return { codePoint: c, read: read };
}
function utf8Width(cp) { return cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4; }
function writeUtf8(cp, out, offset) {
  if (cp < 0x80) out[offset++] = cp;
  else if (cp < 0x800) { out[offset++] = 0xC0 | (cp >> 6); out[offset++] = 0x80 | (cp & 63); }
  else if (cp < 0x10000) { out[offset++] = 0xE0 | (cp >> 12); out[offset++] = 0x80 | ((cp >> 6) & 63); out[offset++] = 0x80 | (cp & 63); }
  else { out[offset++] = 0xF0 | (cp >> 18); out[offset++] = 0x80 | ((cp >> 12) & 63); out[offset++] = 0x80 | ((cp >> 6) & 63); out[offset++] = 0x80 | (cp & 63); }
  return offset;
}
TextEncoder.prototype.encode = function (input) {
  var s = input === undefined ? '' : String(input), length = 0, i = 0, scalar;
  // Two linear passes avoid a growable JS array and its second allocation/copy.
  while (i < s.length) { scalar = scalarAt(s, i); length += utf8Width(scalar.codePoint); i += scalar.read; }
  var out = new Uint8Array(length), offset = 0; i = 0;
  while (i < s.length) { scalar = scalarAt(s, i); offset = writeUtf8(scalar.codePoint, out, offset); i += scalar.read; }
  return out;
};
TextEncoder.prototype.encodeInto = function (source, destination) {
  if (!(destination instanceof Uint8Array)) throw new TypeError('destination must be a Uint8Array');
  var s = String(source), read = 0, written = 0, scalar, width;
  while (read < s.length) {
    scalar = scalarAt(s, read); width = utf8Width(scalar.codePoint);
    if (written + width > destination.length) break;
    written = writeUtf8(scalar.codePoint, destination, written); read += scalar.read;
  }
  return { read: read, written: written };
};
function TextDecoder(label, options) {
  label = label === undefined ? 'utf-8' : String(label).trim().toLowerCase();
  var aliases = { 'utf8':'utf-8', 'unicode-1-1-utf-8':'utf-8', 'utf-16':'utf-16le', 'utf-16le':'utf-16le', 'utf-16be':'utf-16be', 'latin1':'windows-1252', 'iso-8859-1':'windows-1252', 'ascii':'windows-1252', 'us-ascii':'windows-1252' };
  this.encoding = aliases[label] || label;
  if (['utf-8','utf-16le','utf-16be','windows-1252'].indexOf(this.encoding) < 0) throw new RangeError('Unsupported encoding: ' + label);
  options = options || {}; this.fatal = !!options.fatal; this.ignoreBOM = !!options.ignoreBOM; this._pending = new Uint8Array(0); this._bomSeen = false;
}
TextDecoder.prototype.decode = function (input, options) {
  options = options || {}; var pending = this._pending, bytes;
  var view = input == null ? null : input instanceof ArrayBuffer ? new Uint8Array(input) : ArrayBuffer.isView(input) ? new Uint8Array(input.buffer, input.byteOffset, input.byteLength) : null;
  if (input != null && !view) throw new TypeError('The input must be an ArrayBuffer or an ArrayBufferView');
  // Decode directly from the caller's view in the common case. Allocate only
  // when a previous streaming call left an incomplete code unit/sequence.
  if (pending && pending.length) {
    bytes = new Uint8Array(pending.length + (view ? view.length : 0));
    bytes.set(pending, 0); if (view) bytes.set(view, pending.length);
  } else bytes = view || new Uint8Array(0);
  this._pending = new Uint8Array(0);
  var stream = !!options.stream, out = '', i = 0, enc = this.encoding, self = this;
  function error() { if (self.fatal) throw new TypeError('The encoded data was not valid'); return '\uFFFD'; }
  if (enc === 'utf-8') {
    while (i < bytes.length) {
      var b = bytes[i++], cp, need, min;
      if (b < 0x80) { out += String.fromCharCode(b); continue; }
      if (b >= 0xC2 && b <= 0xDF) { cp=b&31;need=1;min=0x80; }
      else if (b >= 0xE0 && b <= 0xEF) { cp=b&15;need=2;min=0x800; }
      else if (b >= 0xF0 && b <= 0xF4) { cp=b&7;need=3;min=0x10000; }
      else { out += error(); continue; }
      var start=i-1, consumed=0, bad=false;
      while (consumed < need && i < bytes.length) { var x=bytes[i]; if ((x&0xC0)!==0x80) { bad=true; break; } cp=(cp<<6)|(x&63);i++;consumed++; }
      if (bad) { out += error(); continue; }
      if (consumed < need) { if (stream) { this._pending = bytes.slice(start); break; } out += error(); continue; }
      if (cp < min || cp > 0x10FFFF || (cp >= 0xD800 && cp <= 0xDFFF)) out += error();
      else if (cp <= 0xFFFF) out += String.fromCharCode(cp);
      else { cp -= 0x10000; out += String.fromCharCode(0xD800+(cp>>10),0xDC00+(cp&1023)); }
    }
  } else if (enc === 'utf-16le' || enc === 'utf-16be') {
    var be=enc==='utf-16be';
    while(i+1<bytes.length){var u=be?(bytes[i]<<8|bytes[i+1]):(bytes[i]|bytes[i+1]<<8);i+=2;out+=String.fromCharCode(u);}
    if(i<bytes.length){if(stream)this._pending=bytes.slice(i);else out+=error();}
  } else {
    var map={0x80:0x20AC,0x82:0x201A,0x83:0x0192,0x84:0x201E,0x85:0x2026,0x86:0x2020,0x87:0x2021,0x88:0x02C6,0x89:0x2030,0x8A:0x0160,0x8B:0x2039,0x8C:0x0152,0x8E:0x017D,0x91:0x2018,0x92:0x2019,0x93:0x201C,0x94:0x201D,0x95:0x2022,0x96:0x2013,0x97:0x2014,0x98:0x02DC,0x99:0x2122,0x9A:0x0161,0x9B:0x203A,0x9C:0x0153,0x9E:0x017E,0x9F:0x0178};
    for(;i<bytes.length;i++){var legacy=bytes[i];if(legacy===0x81||legacy===0x8D||legacy===0x8F||legacy===0x90||legacy===0x9D)out+=error();else out+=String.fromCharCode(map[legacy]||legacy);}
  }
  if (!this._bomSeen && out.length) { this._bomSeen=true; if (!this.ignoreBOM && out.charCodeAt(0)===0xFEFF) out=out.slice(1); }
  if (!stream) { this._pending=new Uint8Array(0); this._bomSeen=false; }
  return out;
};
exports.detect = function (g) { return !!(g.TextEncoder && g.TextDecoder); };
exports.install = function (g) { if (!g.TextEncoder) g.TextEncoder=TextEncoder; if (!g.TextDecoder) g.TextDecoder=TextDecoder; };
exports.TextEncoder=TextEncoder; exports.TextDecoder=TextDecoder;
})(module, module.exports);

export default module.exports;
export const { TextDecoder, TextEncoder, detect, install } = module.exports;
