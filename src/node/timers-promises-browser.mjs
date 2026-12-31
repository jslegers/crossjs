/** Explicitly unavailable Node timer promise helpers for browser and worker runtimes. */
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
export const setTimeout = unsupported('setTimeout');
export const setImmediate = unsupported('setImmediate');
export const setInterval = unsupported('setInterval');
export const scheduler = Object.freeze({ wait: unsupported('scheduler.wait'), yield: unsupported('scheduler.yield') });
const api = { setTimeout, setImmediate, setInterval, scheduler };
export default api;
