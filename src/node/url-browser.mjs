/** Browser URL primitives; standards-based domain handling uses WHATWG URL. */
import punycode from './punycode-core.mjs';
function unavailable(name) {
  return Object.assign(new Error('url.' + name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' });
}
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
export const URL = globalThis.URL;
export const URLSearchParams = globalThis.URLSearchParams;
export const Url = unsupported('Url');
export const parse = unsupported('parse');
export const resolve = unsupported('resolve');
export const resolveObject = unsupported('resolveObject');
export const format = unsupported('format');
export function domainToASCII(domain) {
  try { return new URL('http://' + String(domain)).hostname; } catch { return ''; }
}
export function domainToUnicode(domain) {
  const ascii = domainToASCII(domain);
  return ascii ? punycode.toUnicode(ascii) : '';
}
export const pathToFileURL = unsupported('pathToFileURL');
export const fileURLToPath = unsupported('fileURLToPath');
export const urlToHttpOptions = unsupported('urlToHttpOptions');
const api = { URL, URLSearchParams, Url, parse, resolve, resolveObject, format, domainToASCII, domainToUnicode, pathToFileURL, fileURLToPath, urlToHttpOptions };
export default api;
