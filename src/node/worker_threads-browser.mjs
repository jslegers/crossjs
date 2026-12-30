/**
 * Limited Web Worker facade for the Node worker_threads surface.
 * It does not emulate shared process state, thread addressing or VM contexts.
 * @module node.worker_threads-browser
 */
const g = globalThis;
const env = new Map();
const isWorkerScope = typeof g.WorkerGlobalScope === 'function' && g instanceof g.WorkerGlobalScope;
export const MessageChannel = typeof g.MessageChannel === 'function' ? g.MessageChannel : undefined;
let MessagePortCtor;
if (MessageChannel) {
  try {
    const channel = new MessageChannel();
    MessagePortCtor = channel.port1 && channel.port1.constructor;
    channel.port1 && channel.port1.close && channel.port1.close();
    channel.port2 && channel.port2.close && channel.port2.close();
  } catch {}
}
export const MessagePort = MessagePortCtor;
export const Worker = typeof g.Worker === 'function' ? g.Worker : undefined;
export const BroadcastChannel = typeof g.BroadcastChannel === 'function' ? g.BroadcastChannel : undefined;
export const isMainThread = !isWorkerScope;
export const threadId = isWorkerScope ? 1 : 0;
export const workerData = g.__crossjsWorkerData;
export const parentPort = (() => {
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
    once(type, listener) { const wrapped = value => { port.off(type, wrapped); listener(value); }; return port.on(type, wrapped); },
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
})();
export const resourceLimits = Object.freeze({});
export const SHARE_ENV = Symbol.for('crossjs.worker_threads.SHARE_ENV');
export const isInternalThread = false;
export function getEnvironmentData(key) { return env.get(key); }
export function setEnvironmentData(key, value) { env.set(key, value); }
export function isMarkedAsUntransferable() { return false; }
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
export function markAsUntransferable() { throw unavailable('markAsUntransferable'); }
export function markAsUncloneable() { throw unavailable('markAsUncloneable'); }
export function moveMessagePortToContext() { throw unavailable('moveMessagePortToContext'); }
export function receiveMessageOnPort() { throw unavailable('receiveMessageOnPort'); }
export function postMessageToThread() { throw unavailable('postMessageToThread'); }
const api = { Worker, MessageChannel, MessagePort, BroadcastChannel, isMainThread, parentPort, workerData, threadId, resourceLimits, SHARE_ENV, isInternalThread, getEnvironmentData, setEnvironmentData, isMarkedAsUntransferable, markAsUntransferable, markAsUncloneable, moveMessagePortToContext, receiveMessageOnPort, postMessageToThread };
export default api;
