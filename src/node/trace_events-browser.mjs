function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
export function createTracing() { throw unavailable('trace_events.createTracing'); }
export function getEnabledCategories() { throw unavailable('trace_events.getEnabledCategories'); }
const api = { createTracing, getEnabledCategories };
export default api;
