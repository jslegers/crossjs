// CrossJS-owned RFC 3492 implementation. Kept independent of node:punycode so
// the compatibility API remains available in browsers and future Node releases.
const BASE = 36, TMIN = 1, TMAX = 26, SKEW = 38, DAMP = 700, INITIAL_BIAS = 72, INITIAL_N = 128;
const MAX_INT = Number.MAX_SAFE_INTEGER;
function fail(message) { throw new RangeError(message); }
function adapt(delta, numPoints, firstTime) {
  delta = firstTime ? Math.floor(delta / DAMP) : Math.floor(delta / 2);
  delta += Math.floor(delta / numPoints);
  let k = 0;
  while (delta > Math.floor(((BASE - TMIN) * TMAX) / 2)) {
    delta = Math.floor(delta / (BASE - TMIN));
    k += BASE;
  }
  return k + Math.floor(((BASE - TMIN + 1) * delta) / (delta + SKEW));
}
function digitToBasic(digit) { return String.fromCharCode(digit + 22 + 75 * (digit < 26)); }
function basicToDigit(code) {
  if (code - 48 < 10) return code - 22;
  if (code - 65 < 26) return code - 65;
  if (code - 97 < 26) return code - 97;
  return BASE;
}
function ucs2decode(input) {
  const output = [];
  for (let i = 0; i < input.length; i++) {
    let value = input.charCodeAt(i);
    if (value >= 0xD800 && value <= 0xDBFF && i + 1 < input.length) {
      const extra = input.charCodeAt(i + 1);
      if ((extra & 0xFC00) === 0xDC00) {
        output.push(((value & 0x3FF) << 10) + (extra & 0x3FF) + 0x10000);
        i++;
        continue;
      }
    }
    output.push(value);
  }
  return output;
}
function ucs2encode(array) {
  return array.map(value => {
    if (value > 0xFFFF) {
      value -= 0x10000;
      return String.fromCharCode((value >>> 10) + 0xD800, (value & 0x3FF) + 0xDC00);
    }
    return String.fromCharCode(value);
  }).join('');
}
function encode(input) {
  const codePoints = ucs2decode(String(input));
  const output = [];
  let n = INITIAL_N, delta = 0, bias = INITIAL_BIAS;
  for (const cp of codePoints) if (cp < 0x80) output.push(String.fromCharCode(cp));
  let basicLength = output.length, handled = basicLength;
  if (basicLength) output.push('-');
  while (handled < codePoints.length) {
    let m = MAX_INT;
    for (const cp of codePoints) if (cp >= n && cp < m) m = cp;
    if (m - n > Math.floor((MAX_INT - delta) / (handled + 1))) fail('Overflow: input needs wider integers to process');
    delta += (m - n) * (handled + 1);
    n = m;
    for (const cp of codePoints) {
      if (cp < n && ++delta > MAX_INT) fail('Overflow: input needs wider integers to process');
      if (cp === n) {
        let q = delta;
        for (let k = BASE; ; k += BASE) {
          const t = k <= bias ? TMIN : k >= bias + TMAX ? TMAX : k - bias;
          if (q < t) break;
          const qDigit = t + ((q - t) % (BASE - t));
          output.push(digitToBasic(qDigit));
          q = Math.floor((q - t) / (BASE - t));
        }
        output.push(digitToBasic(q));
        bias = adapt(delta, handled + 1, handled === basicLength);
        delta = 0;
        handled++;
      }
    }
    delta++;
    n++;
  }
  return output.join('');
}
function decode(input) {
  const output = [], inputString = String(input);
  const delimiter = inputString.lastIndexOf('-');
  let inputIndex = 0, i = 0, n = INITIAL_N, bias = INITIAL_BIAS;
  if (delimiter >= 0) {
    for (let j = 0; j < delimiter; j++) {
      const cp = inputString.charCodeAt(j);
      if (cp >= 0x80) fail('Invalid input');
      output.push(cp);
    }
    inputIndex = delimiter + 1;
  }
  while (inputIndex < inputString.length) {
    const oldi = i;
    let weight = 1;
    for (let k = BASE; ; k += BASE) {
      if (inputIndex >= inputString.length) fail('Invalid input');
      const digit = basicToDigit(inputString.charCodeAt(inputIndex++));
      if (digit >= BASE || digit > Math.floor((MAX_INT - i) / weight)) fail('Invalid input');
      i += digit * weight;
      const t = k <= bias ? TMIN : k >= bias + TMAX ? TMAX : k - bias;
      if (digit < t) break;
      const baseMinusT = BASE - t;
      if (weight > Math.floor(MAX_INT / baseMinusT)) fail('Overflow: input needs wider integers to process');
      weight *= baseMinusT;
    }
    const length = output.length + 1;
    bias = adapt(i - oldi, length, oldi === 0);
    const increment = Math.floor(i / length);
    if (increment > 0x10FFFF - n) fail('Invalid input');
    n += increment;
    i %= length;
    if (n > 0x10FFFF || (n >= 0xD800 && n <= 0xDFFF)) fail('Invalid input');
    output.splice(i, 0, n);
    i++;
  }
  return ucs2encode(output);
}
function mapDomain(input, fn) {
  return String(input).split('.').map(label => label ? fn(label) : label).join('.');
}
function toASCII(input) {
  return mapDomain(input, label => /[^\x00-\x7F]/.test(label) ? 'xn--' + encode(label) : label);
}
function toUnicode(input) {
  return mapDomain(input, label => /^xn--/i.test(label) ? decode(label.slice(4)) : label);
}
export const version = '2.1.0';
export const ucs2 = Object.freeze({ decode: ucs2decode, encode: ucs2encode });
export { decode, encode, toASCII, toUnicode };
const api = Object.freeze({ version, ucs2, decode, encode, toASCII, toUnicode });
export default api;
