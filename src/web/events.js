/**
 * WHATWG Event and EventTarget support.
 * Internalized from mysticatea/event-target-shim 6.0.2.
 */
import shim from "./events/upstream.mjs";

const ShimEvent = shim.Event;
const ShimEventTarget = shim.EventTarget;
const NativeEvent = typeof globalThis.Event === "function" ? globalThis.Event : null;
const NativeEventTarget = typeof globalThis.EventTarget === "function" ? globalThis.EventTarget : null;
const NativeCustomEvent = typeof globalThis.CustomEvent === "function" ? globalThis.CustomEvent : null;

export const Event = NativeEvent || ShimEvent;
export const EventTarget = ShimEventTarget;
export const CustomEvent = NativeCustomEvent || class CustomEvent extends Event {
  constructor(type, init = {}) {
    super(String(type), init);
    Object.defineProperty(this, "detail", {
      configurable: false, enumerable: true,
      value: init.detail === undefined ? null : init.detail, writable: false
    });
  }
};

export const defineCustomEventTarget = shim.defineCustomEventTarget;
export const defineEventAttribute = shim.defineEventAttribute;
export const getEventAttributeValue = shim.getEventAttributeValue;
export const setEventAttributeValue = shim.setEventAttributeValue;
export const setErrorHandler = shim.setErrorHandler;
export const setWarningHandler = shim.setWarningHandler;

export function eventTargetSupport(target = globalThis) {
  return {
    EventTarget: typeof target?.EventTarget === "function",
    Event: typeof target?.Event === "function",
    CustomEvent: typeof target?.CustomEvent === "function"
  };
}

export function createEventTarget() {
  const Target = NativeEventTarget || ShimEventTarget;
  return new Target();
}

export function createEvent(type, init = {}) {
  const Constructor = NativeEvent || ShimEvent;
  return new Constructor(String(type), init);
}

export function installEventTarget(target = globalThis) {
  const installed = [];
  if (typeof target.EventTarget !== "function") {
    target.EventTarget = ShimEventTarget;
    installed.push("EventTarget");
  }
  if (typeof target.Event !== "function") {
    target.Event = ShimEvent;
    installed.push("Event");
  }
  if (typeof target.CustomEvent !== "function") {
    const BaseEvent = target.Event;
    target.CustomEvent = class CustomEvent extends BaseEvent {
      constructor(type, init = {}) {
        super(String(type), init);
        Object.defineProperty(this, "detail", {
          configurable: false, enumerable: true,
          value: init.detail === undefined ? null : init.detail, writable: false
        });
      }
    };
    installed.push("CustomEvent");
  }
  return { installed };
}

export default EventTarget;
