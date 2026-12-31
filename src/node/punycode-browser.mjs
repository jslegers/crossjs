/** Explicitly unavailable deprecated Node punycode built-in for browser runtimes. */
function unavailable(name) { return Object.assign(new Error('punycode.' + name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
export const version='unavailable';
export const ucs2=Object.freeze({decode:unsupported('ucs2.decode'),encode:unsupported('ucs2.encode')});
export const decode=unsupported('decode'), encode=unsupported('encode'),
  toASCII=unsupported('toASCII'), toUnicode=unsupported('toUnicode');
const api={version,ucs2,decode,encode,toASCII,toUnicode};
export default api;
