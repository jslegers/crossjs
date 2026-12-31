/** Explicitly unavailable async_hooks APIs for browser and worker runtimes. */
'use strict';
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
class AsyncResource { constructor() { throw unavailable('AsyncResource'); } }
class AsyncLocalStorage { constructor() { throw unavailable('AsyncLocalStorage'); } }
module.exports = { AsyncResource, AsyncLocalStorage, createHook: unsupported('createHook'),
  executionAsyncId: unsupported('executionAsyncId'), triggerAsyncId: unsupported('triggerAsyncId'),
  executionAsyncResource: unsupported('executionAsyncResource') };
