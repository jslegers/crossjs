'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function open() { throw unavailable('inspector/promises.open'); }
function close() { throw unavailable('inspector/promises.close'); }
function url() { throw unavailable('inspector/promises.url'); }
function waitForDebugger() { throw unavailable('inspector/promises.waitForDebugger'); }
function Session() { throw unavailable('inspector/promises.Session'); }
module.exports = { open, close, url, waitForDebugger, Session };
