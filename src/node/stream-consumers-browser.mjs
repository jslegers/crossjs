function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
export function arrayBuffer() { throw unavailable('stream-consumers.arrayBuffer'); }
export function blob() { throw unavailable('stream-consumers.blob'); }
export function buffer() { throw unavailable('stream-consumers.buffer'); }
export function json() { throw unavailable('stream-consumers.json'); }
export function text() { throw unavailable('stream-consumers.text'); }
const api = { arrayBuffer, blob, buffer, json, text };
export default api;
