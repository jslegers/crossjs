/**
 * Minimal EventTarget polyfill (pure JS).
 * Sufficient for basic addEventListener / dispatchEvent / removeEventListener.
 */
export function eventTargetSupport(target = globalThis) {
  return {
    EventTarget: typeof target.EventTarget === "function",
    Event: typeof target.Event === "function",
    CustomEvent: typeof target.CustomEvent === "function"
  };
}

export function createEventTarget() {
  const map = new Map(); // type -> Set<fn>

  return {
    addEventListener(type, listener, options) {
      if (typeof listener !== "function") return;
      let set = map.get(type);
      if (!set) {
        set = new Set();
        map.set(type, set);
      }
      set.add(listener);
      if (options && options.once) {
        const wrap = (ev) => {
          set.delete(wrap);
          listener.call(this, ev);
        };
        set.delete(listener);
        set.add(wrap);
      }
    },
    removeEventListener(type, listener) {
      const set = map.get(type);
      if (set) set.delete(listener);
    },
    dispatchEvent(event) {
      if (!event || typeof event.type !== "string") {
        throw new TypeError("Event must have a type string");
      }
      const set = map.get(event.type);
      if (!set) return true;
      for (const fn of [...set]) {
        try {
          fn.call(this, event);
        } catch {
          /* ignore */
        }
      }
      return !event.defaultPrevented;
    }
  };
}

export function createEvent(type, init = {}) {
  return {
    type: String(type),
    bubbles: !!init.bubbles,
    cancelable: !!init.cancelable,
    defaultPrevented: false,
    target: null,
    currentTarget: null,
    preventDefault() {
      if (this.cancelable) this.defaultPrevented = true;
    },
    stopPropagation() {},
    stopImmediatePropagation() {}
  };
}

export function installEventTarget(target = globalThis) {
  const installed = [];
  if (typeof target.EventTarget !== "function") {
    target.EventTarget = class EventTarget {
      #inner = createEventTarget();
      addEventListener(...args) {
        return this.#inner.addEventListener.apply(this, args);
      }
      removeEventListener(...args) {
        return this.#inner.removeEventListener.apply(this, args);
      }
      dispatchEvent(event) {
        if (event && event.target == null) event.target = this;
        return this.#inner.dispatchEvent.call(this, event);
      }
    };
    installed.push("EventTarget");
  }
  if (typeof target.Event !== "function") {
    target.Event = class Event {
      constructor(type, init) {
        Object.assign(this, createEvent(type, init));
      }
    };
    installed.push("Event");
  }
  if (typeof target.CustomEvent !== "function") {
    target.CustomEvent = class CustomEvent {
      constructor(type, init = {}) {
        Object.assign(this, createEvent(type, init));
        this.detail = init.detail;
      }
    };
    installed.push("CustomEvent");
  }
  return { installed };
}
