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

'use strict';

function decodeUtf8(bytes, final) {
  var output = '';
  var i = 0;

  while (i < bytes.length) {
    var first = bytes[i];
    var needed = first >= 0xc2 && first <= 0xdf ? 2 :
      first >= 0xe0 && first <= 0xef ? 3 :
      first >= 0xf0 && first <= 0xf4 ? 4 : 0;

    if (!needed) {
      output += '\ufffd';
      i++;
      continue;
    }

    if (i + needed > bytes.length) {
      var complete = true;
      for (var j = i + 1; j < bytes.length; j++) {
        if ((bytes[j] & 0xc0) !== 0x80) {
          complete = false;
          break;
        }
      }
      if (!final && complete) return { text: output, pending: bytes.slice(i) };
      output += '\ufffd';
      i++;
      continue;
    }

    var valid = true;
    for (var k = 1; k < needed; k++) {
      if ((bytes[i + k] & 0xc0) !== 0x80) {
        valid = false;
        break;
      }
    }

    var second = bytes[i + 1];
    if (valid && ((first === 0xe0 && second < 0xa0) ||
        (first === 0xed && second > 0x9f) ||
        (first === 0xf0 && second < 0x90) ||
        (first === 0xf4 && second > 0x8f))) valid = false;

    if (!valid) {
      output += '\ufffd';
      i++;
      continue;
    }

    var point = first & (needed === 2 ? 0x1f : needed === 3 ? 0x0f : 0x07);
    for (var n = 1; n < needed; n++) point = (point << 6) | (bytes[i + n] & 0x3f);

    if (point <= 0xffff) {
      output += String.fromCharCode(point);
    } else {
      point -= 0x10000;
      output += String.fromCharCode(0xd800 + (point >> 10), 0xdc00 + (point & 0x3ff));
    }
    i += needed;
  }

  return { text: output, pending: [] };
}

function StringDecoder(enc) {
  this.encoding = (enc || 'utf8').toLowerCase();
  this._pending = [];
}

StringDecoder.prototype.write = function (buf) {
  if (this.encoding !== 'utf8' && this.encoding !== 'utf-8') {
    var plain = '';
    for (var p = 0; p < buf.length; p++) plain += String.fromCharCode(buf[p]);
    return plain;
  }

  var bytes = this._pending.concat(Array.prototype.slice.call(buf));
  var result = decodeUtf8(bytes, false);
  this._pending = result.pending;
  return result.text;
};

StringDecoder.prototype.end = function (buf) {
  var output = buf ? this.write(buf) : '';
  if (this._pending.length) {
    this._pending = [];
    output += '\ufffd';
  }
  return output;
};

StringDecoder.prototype.text = function (buf) {
  return this.write(buf);
};

module.exports = { StringDecoder: StringDecoder };

})(module, module.exports);

export default module.exports;
