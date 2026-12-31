/** Host-console forwarding for browser and worker runtimes. */
'use strict';
function unavailable(name) {
  return Object.assign(new Error('console.' + name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
const host = typeof globalThis !== 'undefined' && globalThis.console ? globalThis.console : {};
const api = {};
for (const name of ['log','info','debug','warn','error','dir','time','timeEnd','timeLog','trace',
  'assert','clear','count','countReset','group','groupEnd','table','dirxml','groupCollapsed',
  'profile','profileEnd','timeStamp']) {
  api[name] = typeof host[name] === 'function' ? host[name].bind(host) : function noop() {};
}
api.Console = unsupported('Console');
api.createTask = unsupported('createTask');
api.context = unsupported('context');
module.exports = api;
