// GENERATED from src/polyfills/node/string-decoder.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * StringDecoder compatibility subset.
 *
 * Exports incremental decoding helpers for supported text encodings.
 * @module node.string_decoder
 * @publicApi
 */

function StringDecoder(enc){this.encoding=(enc||'utf8').toLowerCase();this._pending='';}
StringDecoder.prototype.write=function(buf){var s='';for(var i=0;i<buf.length;i++)s+=String.fromCharCode(buf[i]);if(this.encoding==='utf8'||this.encoding==='utf-8'){try{return decodeURIComponent(escape(s));}catch(_){return s.replace(/[\u0080-\u00ff]/g,'�');}}return s;};StringDecoder.prototype.end=function(buf){return buf?this.write(buf):'';};StringDecoder.prototype.text=function(buf){return this.write(buf);};module.exports={StringDecoder:StringDecoder};
})(module, module.exports);

export default module.exports;
