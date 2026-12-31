/** Explicitly unavailable Node stream promise helpers for browser and worker runtimes. */
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
export function finished() { throw unavailable('stream-promises.finished'); }
export function pipeline() { throw unavailable('stream-promises.pipeline'); }

const api = { finished, pipeline };
export default api;
