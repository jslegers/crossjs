/** Explicitly unavailable deprecated Node sys alias for browser runtimes. */
function unavailable(name) { return Object.assign(new Error('sys.' + name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
const api = new Proxy({}, { get(_target, key) { if (key === 'then') return undefined; return unsupported(String(key)); } });
export default api;
export const inspect=unsupported('inspect'), format=unsupported('format'), debug=unsupported('debug'),
  error=unsupported('error'), puts=unsupported('puts'), print=unsupported('print'),
  log=unsupported('log'), inherits=unsupported('inherits');
