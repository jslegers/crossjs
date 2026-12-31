/** Host-console forwarding for browser and worker runtimes. */
function unavailable(name) {
  return Object.assign(new Error('console.' + name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
const host = globalThis.console || {};
const forward = name => typeof host[name] === 'function' ? host[name].bind(host) : function noop() {};
export const log=forward('log'), info=forward('info'), debug=forward('debug'), warn=forward('warn'),
  error=forward('error'), dir=forward('dir'), time=forward('time'), timeEnd=forward('timeEnd'),
  timeLog=forward('timeLog'), trace=forward('trace'), assert=forward('assert'), clear=forward('clear'),
  count=forward('count'), countReset=forward('countReset'), group=forward('group'),
  groupEnd=forward('groupEnd'), table=forward('table'), dirxml=forward('dirxml'),
  groupCollapsed=forward('groupCollapsed'), profile=forward('profile'), profileEnd=forward('profileEnd'),
  timeStamp=forward('timeStamp');
export const Console=unsupported('Console'), createTask=unsupported('createTask'), context=unsupported('context');
const api={log,info,debug,warn,error,dir,time,timeEnd,timeLog,trace,assert,clear,count,countReset,
  group,groupEnd,table,dirxml,groupCollapsed,profile,profileEnd,timeStamp,Console,createTask,context};
export default api;
