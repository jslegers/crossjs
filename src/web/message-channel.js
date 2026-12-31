/**
 * @module message-channel
 * MessageChannel / MessagePort pure-JS (same realm).
 */

/**
 * @returns {{ port1: object, port2: object }}
 */
export function createMessageChannel() {
  const port1 = { onmessage: null, _other: null, _listeners: new Set() };
  const port2 = { onmessage: null, _other: null, _listeners: new Set() };
  port1._other = port2;
  port2._other = port1;
  const wire = (port) => {
    port.postMessage = (data) => {
      const other = port._other;
      const ev = { data };
      queueMicrotask(() => {
        other.onmessage && other.onmessage(ev);
        for (const fn of other._listeners) fn(ev);
      });
    };
    port.addEventListener = (type, fn) => {
      if (type === "message") port._listeners.add(fn);
    };
    port.removeEventListener = (type, fn) => port._listeners.delete(fn);
    port.start = () => {};
    port.close = () => {
      port._other = null;
    };
  };
  wire(port1);
  wire(port2);
  return { port1, port2 };
}

/**
 * @param {typeof globalThis} [target]
 */
export function installMessageChannel(target = globalThis) {
  if (typeof target.MessageChannel === "function") return { installed: [] };
  target.MessageChannel = function MessageChannel() {
    return createMessageChannel();
  };
  return { installed: ["MessageChannel"] };
}
