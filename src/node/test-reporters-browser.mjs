function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
export function dot() { throw unavailable('test/reporters.dot'); }
export function junit() { throw unavailable('test/reporters.junit'); }
export function spec() { throw unavailable('test/reporters.spec'); }
export function tap() { throw unavailable('test/reporters.tap'); }
export function lcov() { throw unavailable('test/reporters.lcov'); }
const api = { dot, junit, spec, tap, lcov };
export default api;
