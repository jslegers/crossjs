/** Explicitly unavailable async_hooks APIs for browser and worker runtimes. */
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
export class AsyncResource { constructor() { throw unavailable('AsyncResource'); } }
export class AsyncLocalStorage { constructor() { throw unavailable('AsyncLocalStorage'); } }
export const createHook = unsupported('createHook');
export const executionAsyncId = unsupported('executionAsyncId');
export const triggerAsyncId = unsupported('triggerAsyncId');
export const executionAsyncResource = unsupported('executionAsyncResource');
const api = { AsyncResource, AsyncLocalStorage, createHook, executionAsyncId, triggerAsyncId, executionAsyncResource };
export default api;
