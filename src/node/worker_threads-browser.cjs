/**
 * Limited Web Worker facade for the Node worker_threads surface.
 * It does not emulate shared process state, thread addressing or VM contexts.
 * @module node.worker_threads-browser
 */
'use strict';
const g = typeof globalThis !== 'undefined' ? globalThis : self;
const env = new Map();
const isWorkerScope = typeof g.WorkerGlobalScope === 'function' && g instanceof g.WorkerGlobalScope;
const MessageChannelCtor = typeof g.MessageChannel === 'function' ? g.MessageChannel : undefined;
let MessagePortCtor;
if (MessageChannelCtor) {
  try {
    const channel = new MessageChannelCtor();
    MessagePortCtor = channel.port1 && channel.port1.constructor;
    channel.port1 && channel.port1.close && channel.port1.close();
    channel.port2 && channel.port2.close && channel.port2.close();
  } catch (_) {}
}
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function createParentPort() {
  if (!isWorkerScope || typeof g.addEventListener !== 'function') return null;
  const listeners = new Map();
  const port = {
    postMessage(value, transferList) { return g.postMessage(value, transferList || []); },
    on(type, listener) {
      if (typeof listener !== 'function') throw new TypeError('listener must be a function');
      const wrapper = event => listener(type === 'message' ? event.data : event);
      const set = listeners.get(type) || new Map();
      set.set(listener, wrapper); listeners.set(type, set);
      g.addEventListener(type, wrapper);
      return port;
    },
    addListener(type, listener) { return port.on(type, listener); },
    once(type, listener) {
      const wrapped = value => { port.off(type, wrapped); listener(value); };
      return port.on(type, wrapped);
    },
    off(type, listener) {
      const set = listeners.get(type), wrapper = set && set.get(listener);
      if (wrapper) { g.removeEventListener(type, wrapper); set.delete(listener); }
      return port;
    },
    removeListener(type, listener) { return port.off(type, listener); },
    removeAllListeners(type) {
      const types = type === undefined ? Array.from(listeners.keys()) : [type];
      for (const key of types) {
        const set = listeners.get(key);
        if (set) for (const wrapper of set.values()) g.removeEventListener(key, wrapper);
        listeners.delete(key);
      }
      return port;
    },
    start() { return port; },
    close() { if (typeof g.close === 'function') g.close(); },
    ref() { return port; },
    unref() { return port; },
    hasRef() { return true; }
  };
  return port;
}
const api = {
  Worker: typeof g.Worker === 'function' ? g.Worker : undefined,
  MessageChannel: MessageChannelCtor,
  MessagePort: MessagePortCtor,
  BroadcastChannel: typeof g.BroadcastChannel === 'function' ? g.BroadcastChannel : undefined,
  isMainThread: !isWorkerScope,
  parentPort: createParentPort(),
  workerData: g.__crossjsWorkerData,
  threadId: isWorkerScope ? 1 : 0,
  resourceLimits: Object.freeze({}),
  SHARE_ENV: Symbol.for('crossjs.worker_threads.SHARE_ENV'),
  isInternalThread: false,
  getEnvironmentData(key) { return env.get(key); },
  setEnvironmentData(key, value) { env.set(key, value); },
  isMarkedAsUntransferable() { return false; },
  markAsUntransferable() { throw unavailable('markAsUntransferable'); },
  markAsUncloneable() { throw unavailable('markAsUncloneable'); },
  moveMessagePortToContext() { throw unavailable('moveMessagePortToContext'); },
  receiveMessageOnPort() { throw unavailable('receiveMessageOnPort'); },
  postMessageToThread() { throw unavailable('postMessageToThread'); }
};
module.exports = api;
