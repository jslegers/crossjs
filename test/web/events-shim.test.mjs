import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
  CustomEvent, Event, EventTarget, createEvent, createEventTarget,
  defineCustomEventTarget, defineEventAttribute, eventTargetSupport,
  getEventAttributeValue, installEventTarget, setEventAttributeValue, setWarningHandler
} from '../../src/web/events.js';

test('Event exposes WHATWG initialization and cancellation semantics', () => {
  const event = new Event('ready', { bubbles: true, cancelable: true, composed: true });
  assert.equal(event.type, 'ready');
  assert.equal(event.bubbles, true);
  assert.equal(event.cancelable, true);
  assert.equal(event.composed, true);
  assert.equal(event.defaultPrevented, false);
  event.preventDefault();
  assert.equal(event.defaultPrevented, true);
});

test('EventTarget supports once, listener objects, removal and dispatch return values', () => {
  const target = new EventTarget();
  let calls = 0;
  const listener = { handleEvent(event) { calls++; assert.equal(event.currentTarget, target); } };
  target.addEventListener('tick', listener, { once: true });
  assert.equal(target.dispatchEvent(new Event('tick')), true);
  assert.equal(target.dispatchEvent(new Event('tick')), true);
  assert.equal(calls, 1);

  const removable = () => { calls++; };
  target.addEventListener('tick', removable);
  target.removeEventListener('tick', removable);
  target.dispatchEvent(new Event('tick'));
  assert.equal(calls, 1);
});

test('EventTarget supports AbortSignal listener removal', () => {
  const target = new EventTarget();
  const controller = new AbortController();
  let calls = 0;
  target.addEventListener('abortable', () => calls++, { signal: controller.signal });
  controller.abort();
  target.dispatchEvent(new Event('abortable'));
  assert.equal(calls, 0);
});

test('passive listeners cannot cancel a cancelable event', () => {
  const target = new EventTarget();
  const event = new Event('passive', { cancelable: true });
  setWarningHandler(() => {});
  try {
    target.addEventListener('passive', value => value.preventDefault(), { passive: true });
    assert.equal(target.dispatchEvent(event), true);
    assert.equal(event.defaultPrevented, false);
  } finally {
    setWarningHandler(undefined);
  }
});

test('event attributes and custom EventTarget subclasses share shim listener state', () => {
  class RequestTarget extends EventTarget {}
  defineEventAttribute(RequestTarget.prototype, 'success');
  const target = new RequestTarget();
  let calls = 0;
  target.onsuccess = () => calls++;
  assert.equal(getEventAttributeValue(target, 'success'), target.onsuccess);
  target.dispatchEvent(new Event('success'));
  assert.equal(calls, 1);
  setEventAttributeValue(target, 'success', null);
  target.dispatchEvent(new Event('success'));
  assert.equal(calls, 1);

  const CustomTarget = defineCustomEventTarget('complete');
  const custom = new CustomTarget();
  assert.equal('oncomplete' in custom, true);
});

test('CustomEvent preserves detail and createEvent returns an Event', () => {
  const event = new CustomEvent('data', { detail: { id: 7 }, cancelable: true });
  assert.deepEqual(event.detail, { id: 7 });
  assert.equal(createEvent('plain') instanceof Event, true);
  assert.equal(createEvent('plain').type, 'plain');
});

test('factory prefers native EventTarget and installer never replaces native APIs', () => {
  const nativeTarget = createEventTarget();
  if (typeof globalThis.EventTarget === 'function') {
    assert.equal(nativeTarget instanceof globalThis.EventTarget, true);
  }
  const nativeEvent = createEvent('native');
  if (typeof globalThis.Event === 'function') {
    assert.equal(nativeEvent instanceof globalThis.Event, true);
  }
  const native = { Event, EventTarget, CustomEvent };
  assert.deepEqual(installEventTarget(native), { installed: [] });
  assert.equal(native.Event, Event);
  assert.equal(eventTargetSupport(native).EventTarget, true);
});

test('installer fills only missing constructors on a custom global', () => {
  const target = {};
  const result = installEventTarget(target);
  assert.deepEqual(result.installed, ['EventTarget', 'Event', 'CustomEvent']);
  assert.equal(typeof target.Event, 'function');
  assert.equal(typeof target.EventTarget, 'function');
  assert.equal(typeof target.CustomEvent, 'function');
  assert.equal(new target.CustomEvent('x', { detail: 1 }).detail, 1);
});

test('CommonJS entry point resolves the same event API', async () => {
  const require = createRequire(import.meta.url);
  const cjs = await require('../../src/web/cjs/events.cjs');
  assert.equal(typeof cjs.Event, 'function');
  assert.equal(typeof cjs.EventTarget, 'function');
  assert.equal(typeof cjs.createEventTarget, 'function');
});

test('event-target-shim is internalized and absent from vendor/node_modules', async () => {
  const fs = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const vendorPackage = new URL('../../vendor/node_modules/event-target-shim/', import.meta.url);
  const internalSource = new URL('../../src/web/events/upstream.cjs', import.meta.url);
  assert.equal(fs.existsSync(fileURLToPath(vendorPackage)), false);
  assert.equal(fs.existsSync(fileURLToPath(internalSource)), true);
});

test('listener identity, capture flags and immediate propagation follow upstream semantics', () => {
  const target = new EventTarget();
  const calls = [];
  const first = event => {
    calls.push('first');
    assert.equal(event.eventPhase, Event.AT_TARGET);
    assert.deepEqual(event.composedPath(), [target]);
    event.stopImmediatePropagation();
  };
  setWarningHandler(() => {});
  try {
    target.addEventListener('ordered', first, { capture: false });
    target.addEventListener('ordered', first, { capture: false, once: true });
    target.addEventListener('ordered', () => calls.push('later'));
    const event = new Event('ordered');
    assert.equal(target.dispatchEvent(event), true);
    assert.deepEqual(calls, ['first']);
    assert.equal(event.eventPhase, Event.NONE);
    assert.deepEqual(event.composedPath(), []);
  } finally {
    setWarningHandler(undefined);
  }
});

test('pre-aborted signals do not register listeners and Event constants match WHATWG values', () => {
  const target = new EventTarget();
  const controller = new AbortController();
  controller.abort();
  let calls = 0;
  target.addEventListener('never', () => calls++, { signal: controller.signal });
  target.dispatchEvent(new Event('never'));
  assert.equal(calls, 0);
  assert.equal(Event.NONE, 0);
  assert.equal(Event.CAPTURING_PHASE, 1);
  assert.equal(Event.AT_TARGET, 2);
  assert.equal(Event.BUBBLING_PHASE, 3);
});
