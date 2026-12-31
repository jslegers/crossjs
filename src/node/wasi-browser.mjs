function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
export class WASI { constructor() { throw unavailable('WASI'); } }
const api = { WASI };
export default api;
