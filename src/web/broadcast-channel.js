/**
 * @module broadcast-channel
 */
/** BroadcastChannel pure-JS (same-realm / process bus) */
const buses = new Map();

export function createBroadcastChannel(name) {
  const channel = String(name);
  if (!buses.has(channel)) buses.set(channel, new Set());
  const peers = buses.get(channel);
  const bc = {
    name: channel,
    onmessage: null,
    onmessageerror: null,
    _listeners: new Set(),
    postMessage(data) {
      const event = { data, origin: "", lastEventId: "", source: null };
      for (const p of peers) {
        if (p === bc) continue;
        queueMicrotask(() => {
          p.onmessage && p.onmessage(event);
          for (const fn of p._listeners) fn(event);
        });
      }
    },
    addEventListener(type, fn) {
      if (type === "message") this._listeners.add(fn);
    },
    removeEventListener(type, fn) {
      this._listeners.delete(fn);
    },
    close() {
      peers.delete(bc);
    }
  };
  peers.add(bc);
  return bc;
}

export function installBroadcastChannel(target = globalThis) {
  if (typeof target.BroadcastChannel === "function") return { installed: [] };
  target.BroadcastChannel = function BroadcastChannel(name) {
    return createBroadcastChannel(name);
  };
  return { installed: ["BroadcastChannel"] };
}
