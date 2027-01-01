import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
import {
  realDOMSupport,
  loadRealDOM,
  installRealDOM,
  getRealDOM,
  destroyRealDOM
} from '../../src/web/dom-realtime.js';

function createTarget() {
  let nextFrame = 0;
  const frames = new Map();
  const target = {
    webqit: undefined,
    document: {
      readyState: 'complete',
      querySelector(selector) { return selector === 'p' ? { tagName: 'P' } : null; },
      querySelectorAll(selector) { return selector === 'p' ? [{ tagName: 'P' }] : []; },
      addEventListener() {}
    },
    MutationObserver: class {
      constructor(callback) { this.callback = callback; }
      observe() {}
      disconnect() {}
      takeRecords() { return []; }
    },
    requestAnimationFrame(callback) {
      const id = ++nextFrame;
      frames.set(id, callback);
      return id;
    },
    cancelAnimationFrame(id) { frames.delete(id); },
    flushFrame(id = frames.keys().next().value) {
      const callback = frames.get(id);
      if (!callback) return false;
      frames.delete(id);
      callback(0);
      return true;
    },
    frameCount() { return frames.size; },
    frames
  };
  return target;
}

test('RealDOM support detection is side-effect free and requires a real DOM observer', () => {
  const target = createTarget();
  assert.equal(realDOMSupport(target).available, true);
  assert.equal(realDOMSupport(target).version, '2.1.40');
  assert.equal(target.webqit, undefined);
  assert.equal(realDOMSupport({ document: target.document }).available, false);
});

test('loadRealDOM is lazy and supports an injected importer', async () => {
  let requested;
  const module = { default() {} };
  const loaded = await loadRealDOM({
    importer: async (specifier) => {
      requested = specifier;
      return module;
    }
  });
  assert.equal(loaded, module);
  assert.match(requested, /vendor\/node_modules\/@webqit\/realdom\/src\/index\.js$/);
});

test('installRealDOM loads the source-internalized package without patching host prototypes', async () => {
  const target = createTarget();
  const nodePrototype = {};
  const elementPrototype = {};
  target.Node = function Node() {};
  target.Node.prototype = nodePrototype;
  target.Element = function Element() {};
  target.Element.prototype = elementPrototype;

  const result = await installRealDOM(target);
  assert.deepEqual(result.installed, ['webqit.realdom']);
  assert.equal(result.reused, false);
  assert.equal(getRealDOM(target), result.realdom);
  assert.equal(typeof result.realdom.realtime, 'function');
  assert.equal(typeof result.realdom.querySelector, 'function');
  assert.equal(typeof result.realdom.schedule, 'function');
  assert.equal(typeof result.realdom.destroy, 'function');
  assert.equal(target.requestAnimationFrame ? target.frameCount() : 0, 0);
  assert.deepEqual(Object.keys(nodePrototype), []);
  assert.deepEqual(Object.keys(elementPrototype), []);
  assert.equal(result.realdom.querySelector.call(target.document, 'p').tagName, 'P');
  assert.equal(result.realdom.querySelectorAll.call(target.document, 'p').length, 1);

  const reused = await installRealDOM(target);
  assert.equal(reused.reused, true);
  assert.equal(reused.realdom, result.realdom);
  assert.equal(result.destroy(), true);
  assert.equal(getRealDOM(target), null);
  assert.equal(destroyRealDOM(target), false);
});

test('RealDOM scheduler requests frames only while work is pending and batches reads before writes', async () => {
  const target = createTarget();
  const { realdom, destroy } = await installRealDOM(target);
  const order = [];
  realdom.schedule('read', () => {
    order.push('read');
    realdom.schedule('write', () => order.push('write'));
  });
  assert.equal(target.frameCount(), 1);
  assert.equal(target.flushFrame(), true);
  assert.deepEqual(order, ['read', 'write']);
  assert.equal(target.frameCount(), 0);

  let cancelled = false;
  realdom.schedule('read', () => order.push('cancelled'));
  const pendingId = target.frames.keys().next().value;
  const originalCancel = target.cancelAnimationFrame;
  target.cancelAnimationFrame = (id) => {
    cancelled = id === pendingId;
    originalCancel(id);
  };
  assert.equal(destroy(), true);
  assert.equal(cancelled, true);
  assert.equal(target.frameCount(), 0);
  assert.equal(order.includes('cancelled'), false);
});

test('RealDOM installation rejects hosts without the required native DOM primitives', async () => {
  await assert.rejects(installRealDOM({ document: {} }), /real Document.*MutationObserver/);
  await assert.rejects(installRealDOM(null), /target must be an object/);
});

test('CommonJS RealDOM bridge resolves to the same asynchronous Web API', async () => {
  const bridge = require('../../src/web/cjs/dom-realtime.cjs');
  assert.equal(typeof bridge.then, 'function');
  const api = await bridge;
  assert.equal(typeof api.realDOMSupport, 'function');
  assert.equal(typeof api.installRealDOM, 'function');
  assert.equal(typeof api.destroyRealDOM, 'function');
});
