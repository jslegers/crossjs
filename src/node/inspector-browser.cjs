/** Explicitly unavailable Node inspector APIs for browser and worker runtimes. */
'use strict';
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
class Session { constructor() { throw unavailable('Session'); } }
module.exports = { Session, open: unsupported('open'), close: unsupported('close'),
  url: unsupported('url'), waitForDebugger: unsupported('waitForDebugger') };
