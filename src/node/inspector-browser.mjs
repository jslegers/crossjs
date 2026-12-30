/** Explicitly unavailable Node inspector APIs for browser and worker runtimes. */
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
export class Session { constructor() { throw unavailable('Session'); } }
export const open = unsupported('open');
export const close = unsupported('close');
export const url = unsupported('url');
export const waitForDebugger = unsupported('waitForDebugger');
const api = { Session, open, close, url, waitForDebugger };
export default api;
