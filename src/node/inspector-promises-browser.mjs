function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
export function open() { throw unavailable('inspector/promises.open'); }
export function close() { throw unavailable('inspector/promises.close'); }
export function url() { throw unavailable('inspector/promises.url'); }
export function waitForDebugger() { throw unavailable('inspector/promises.waitForDebugger'); }
export function Session() { throw unavailable('inspector/promises.Session'); }
const api = { open, close, url, waitForDebugger, Session };
export default api;
