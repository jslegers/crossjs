'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const timers = require('../../src/node/timers.cjs');
const util = require('../../src/node/util.cjs');
const os = require('../../src/node/os.cjs');
const processAdapter = require('../../src/node/process.cjs');
const createProcessFacadeCjs = require('../../src/node/process-facade.cjs');

test('timer adapter validates callbacks, forwards arguments and clears handles', async () => {
  assert.throws(() => timers.setImmediate(null), TypeError);
  const immediate = await new Promise(resolve => timers.setImmediate(resolve, 'first', 2));
  assert.equal(immediate, 'first');
  const handle = timers.setImmediate(() => assert.fail('cleared immediate ran'));
  timers.clearImmediate(handle);
  assert.equal(await timers.delay(-10, 'clamped'), 'clamped');
  assert.equal(await timers.delay('not-a-number', 0), 0);
});

test('process adapter exposes the host process when available', () => {
  if (globalThis.process) {
    assert.equal(processAdapter, globalThis.process);
  } else {
    assert.equal(processAdapter.platform, 'browser');
  }
});

test('process facade factory covers timing, scheduling, events and unavailable operations in CJS and ESM', async () => {
  const { default: createProcessFacadeEsm } = await import('../../src/node/process-facade.mjs');
  for (const [kind, createProcessFacade] of [['cjs', createProcessFacadeCjs], ['esm', createProcessFacadeEsm]]) {
    const scheduledErrors = [];
    let now = 100;
    const facade = createProcessFacade({
      navigator: { userAgent: 'CrossJS test runtime' },
      performance: { now: () => ++now, memory: { totalJSHeapSize: 12, usedJSHeapSize: 5 } },
      queueMicrotask,
      setTimeout(fn) { scheduledErrors.push(fn); }
    });
    assert.equal(facade.browser, true, kind);
    assert.equal(facade.platform, 'browser', kind);
    assert.equal(facade.cwd(), '/', kind);
    assert.equal(Object.getPrototypeOf(facade.env), null, kind);
    assert.equal(facade.stdin, null, kind);
    assert.equal(facade.stdout, null, kind);
    assert.equal(facade.stderr, null, kind);
    assert.equal(facade.umask(), 0, kind);
    assert.equal(facade.cpuUsage().user, 0, kind);
    assert.equal(facade.cpuUsage().system, 0, kind);
    assert.equal(facade.resourceUsage().fsRead, 0, kind);
    assert.equal(facade.memoryUsage().heapTotal, 12, kind);
    assert.equal(facade.getActiveResourcesInfo().length, 0, kind);
    assert.equal(facade.hasUncaughtExceptionCaptureCallback(), false, kind);
    assert.equal(facade.setUncaughtExceptionCaptureCallback(null), undefined, kind);
    assert.equal(facade.getMaxListeners(), 0, kind);
    assert.strictEqual(facade.setMaxListeners(4), facade, kind);
    assert.throws(() => facade.chdir('/tmp'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }, kind);
    assert.throws(() => facade.exit(0), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }, kind);
    assert.throws(() => facade.abort(), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }, kind);
    assert.throws(() => facade.kill(1), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }, kind);
    assert.throws(() => facade.setUncaughtExceptionCaptureCallback(() => {}), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }, kind);
    assert.throws(() => facade.nextTick(null), TypeError, kind);
    assert.throws(() => facade.hrtime([1]), TypeError, kind);

    const ticks = [];
    facade.nextTick(value => { ticks.push(value); facade.nextTick(() => ticks.push('nested')); }, 'first');
    facade.nextTick(() => ticks.push('second'));
    facade.nextTick(() => { throw new Error('async tick failure'); });
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(ticks, ['first', 'second', 'nested'], kind);
    assert.equal(scheduledErrors.length, 1, kind);
    assert.throws(scheduledErrors[0], /async tick failure/, kind);

    const start = facade.hrtime();
    const elapsed = facade.hrtime(start);
    assert.ok(elapsed[0] >= 0 && elapsed[1] >= 0 && elapsed[1] < 1e9, kind);
    assert.equal(typeof facade.hrtime.bigint(), 'bigint', kind);
    assert.ok(facade.uptime() > 0, kind);

    const order = [];
    const regular = value => order.push('regular:' + value);
    facade.on('change', regular);
    facade.prependListener('change', value => order.push('prepend:' + value));
    facade.once('change', value => order.push('once:' + value));
    facade.prependOnceListener('change', value => order.push('prependOnce:' + value));
    assert.equal(facade.listenerCount('change'), 4, kind);
    assert.equal(facade.listenerCount('change', regular), 1, kind);
    assert.equal(facade.emit('change', 7), true, kind);
    assert.deepEqual(order, ['prependOnce:7', 'prepend:7', 'regular:7', 'once:7'], kind);
    assert.equal(facade.listenerCount('change'), 2, kind);
    assert.equal(facade.listeners('change').length, 2, kind);
    assert.equal(facade.rawListeners('change').length, 2, kind);
    facade.off('change', regular);
    assert.equal(facade.listenerCount('change'), 1, kind);
    facade.removeAllListeners('change');
    assert.equal(facade.listenerCount('change'), 0, kind);
    assert.equal(facade.removeListener('missing', regular), facade, kind);
    assert.equal(facade.eventNames().length, 0, kind);
    assert.equal(facade.emit('missing'), false, kind);
    assert.throws(() => facade.emit('error', new Error('unhandled')), /unhandled/, kind);

    const symbol = Symbol('process-event');
    const seen = [];
    facade.once(symbol, value => seen.push(value));
    assert.equal(facade.emit(symbol, 1), true, kind);
    assert.equal(facade.emit(symbol, 2), false, kind);
    assert.deepEqual(seen, [1], kind);
    assert.equal(facade.eventNames().length, 0, kind);

    const warnings = [];
    facade.on('warning', warning => warnings.push(warning));
    const previousWarn = console.warn;
    console.warn = () => {};
    try {
      facade.emitWarning('compat warning');
      const warning = new Error('warning object');
      facade.emitWarning(warning);
    } finally {
      console.warn = previousWarn;
    }
    assert.equal(warnings.length, 2, kind);
    assert.equal(warnings[0].message, 'compat warning', kind);
    assert.strictEqual(warnings[1], warning, kind);

    facade.on('removeListener', () => order.push('removed'));
    facade.on('one', regular);
    facade.on('two', regular);
    facade.removeAllListeners();
    assert.equal(facade.eventNames().length, 0, kind);
  }

  const promiseScheduled = [];
  const fallback = createProcessFacadeCjs({});
  fallback.nextTick(() => promiseScheduled.push('promise'));
  await Promise.resolve();
  assert.deepEqual(promiseScheduled, ['promise']);
  assert.equal(fallback.platform, 'unknown');
  assert.equal(fallback.memoryUsage().heapTotal, 0);
});

test('OS adapter exposes stable defaults and platform details', () => {
  assert.equal(os.EOL, '\n');
  assert.equal(os.arch(), 'unknown');
  assert.equal(os.release(), '');
  assert.equal(os.homedir(), '/');
  assert.equal(os.tmpdir(), '/tmp');
  assert.deepEqual(os.cpus(), []);
  assert.equal(os.totalmem(), 0);
  assert.equal(os.freemem(), 0);
  assert.equal(os.uptime(), 0);
  assert.deepEqual(os.networkInterfaces(), {});
  assert.deepEqual(os.constants, {});
  assert.ok(['LE', 'BE'].includes(os.endianness()));
  assert.equal(typeof os.platform(), 'string');
  assert.equal(typeof os.type(), 'string');
  assert.equal(typeof os.hostname(), 'string');
});

test('OS adapter reads navigator and location when present in its realm', () => {
  const source = require('node:fs').readFileSync(require.resolve('../../src/node/os.cjs'), 'utf8');
  const sandbox = {
    exports: {},
    navigator: { userAgent: 'CoverageOS/1.0' },
    location: { hostname: 'example.test' },
    process: { platform: 'test-platform' },
    ArrayBuffer, Uint32Array, Uint8Array
  };
  vm.runInNewContext(source, sandbox);
  assert.equal(sandbox.exports.type(), 'CoverageOS/1.0');
  assert.equal(sandbox.exports.hostname(), 'example.test');
  assert.equal(sandbox.exports.platform(), 'test-platform');
});

test('util adapter handles inheritance, predicates and deep equality', () => {
  function Parent() {}
  function Child() {}
  util.inherits(Child, Parent);
  assert.equal(Child.super_, Parent);
  assert.ok(new Child() instanceof Parent);
  assert.throws(() => util.inherits(Child, null), TypeError);
  assert.equal(util.isArray([]), true);
  assert.equal(util.isBuffer(Buffer.from('x')), true);
  assert.equal(util.isBuffer({}), false);
  assert.equal(util.isDeepStrictEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }), true);
  assert.equal(util.isDeepStrictEqual({ a: 1 }, { a: 2 }), false);
  assert.equal(util.isDeepStrictEqual(null, {}), false);
  assert.equal(util.isDeepStrictEqual(NaN, NaN), true);
});

test('util format covers placeholders, missing values, JSON and circular values', () => {
  const circular = {};
  circular.self = circular;
  assert.equal(util.format('%s %d %i %f', 'x', '2', '3', '4.5'), 'x 2 3 4.5');
  assert.equal(util.format('%% %j %o %O', { ok: true }, 'plain', 3), '% {"ok":true} plain 3');
  assert.equal(util.format('%s %d', 'only'), 'only %d');
  assert.equal(util.format('%j', circular), '[Circular]');
  assert.equal(util.format({ value: 1 }, 'tail'), '[object Object] tail');
  assert.equal(util.format('%s', 'a', 'b', 3), 'a b 3');
});

test('util deprecate warns once and preserves receiver and arguments', () => {
  const originalWarn = console.warn;
  const warnings = [];
  console.warn = message => warnings.push(message);
  try {
    const receiver = { value: 4, add(n) { return this.value + n; } };
    const deprecated = util.deprecate(receiver.add, 'legacy API');
    assert.equal(deprecated.call(receiver, 3), 7);
    assert.equal(deprecated.call(receiver, 5), 9);
    assert.deepEqual(warnings, ['legacy API']);
  } finally {
    console.warn = originalWarn;
  }
});

test('util debuglog is inert and type predicates identify built-ins', async () => {
  assert.equal(typeof util.debuglog('coverage'), 'function');
  assert.equal(util.types.isDate(new Date()), true);
  assert.equal(util.types.isDate('date'), false);
  assert.equal(util.types.isRegExp(/x/), true);
  assert.equal(util.types.isRegExp('x'), false);
  assert.equal(util.types.isPromise(Promise.resolve()), true);
  assert.equal(util.types.isPromise({}), false);
});

test('process fallback provides FIFO nextTick, monotonic timing and Node-shaped helpers in CJS and ESM', async () => {
  const fs = require('node:fs');
  const cjsSource = fs.readFileSync(require.resolve('../../src/node/process.cjs'), 'utf8');
  const esmSource = fs.readFileSync(require.resolve('../../src/node/process.mjs'), 'utf8').replace('export default module.exports;', 'globalThis.__process = module.exports;');
  function load(source, esm) {
    const sandbox = {
      Promise, Date, Array, Object, Number, Math, Set, BigInt, Reflect,
      TypeError, Error, console: { warn() {} }, setTimeout, queueMicrotask,
      navigator: { userAgent: 'CrossJS test runtime' },
      performance: { now: (() => { let n = 100; return () => ++n; })(), memory: { totalJSHeapSize: 12, usedJSHeapSize: 5 } },
      globalThis: null
    };
    if (!esm) sandbox.module = { exports: {} };
    sandbox.globalThis = sandbox;
    vm.runInNewContext(source, sandbox);
    return esm ? sandbox.__process : sandbox.module.exports;
  }
  for (const [kind, source, esm] of [['cjs', cjsSource, false], ['esm', esmSource, true]]) {
    const facade = load(source, esm);
    assert.equal(facade.browser, true, kind);
    assert.equal(facade.platform, 'browser', kind);
    assert.equal(facade.cwd(), '/', kind);
    assert.equal(Object.getPrototypeOf(facade.env), null, kind);
    assert.equal(facade.stdin, null, kind);
    assert.equal(facade.stdout, null, kind);
    assert.equal(facade.stderr, null, kind);
    assert.equal(facade.umask(), 0, kind);
    assert.equal(facade.cpuUsage().user, 0, kind);
    assert.equal(facade.cpuUsage().system, 0, kind);
    assert.equal(facade.memoryUsage().heapTotal, 12, kind);
    assert.equal(facade.getActiveResourcesInfo().length, 0, kind);
    assert.throws(() => facade.chdir('/tmp'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }, kind);
    assert.throws(() => facade.exit(0), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }, kind);
    assert.throws(() => facade.nextTick(null), TypeError, kind);
    assert.throws(() => facade.hrtime([1]), TypeError, kind);
    const ticks = [];
    facade.nextTick(value => { ticks.push(value); facade.nextTick(() => ticks.push('nested')); }, 'first');
    facade.nextTick(() => ticks.push('second'));
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.deepEqual(ticks, ['first', 'second', 'nested'], kind);
    const start = facade.hrtime();
    const elapsed = facade.hrtime(start);
    assert.ok(elapsed[0] >= 0 && elapsed[1] >= 0 && elapsed[1] < 1e9, kind);
    assert.equal(typeof facade.hrtime.bigint(), 'bigint', kind);
    assert.ok(facade.uptime() > 0, kind);
    const symbol = Symbol('process-event');
    const seen = [];
    const listener = value => seen.push(value);
    facade.once(symbol, listener);
    assert.equal(facade.listenerCount(symbol), 1, kind);
    assert.equal(facade.emit(symbol, 1), true, kind);
    assert.equal(facade.emit(symbol, 2), false, kind);
    assert.deepEqual(seen, [1], kind);
    assert.equal(facade.listeners(symbol).length, 0, kind);
    assert.equal(facade.eventNames().length, 0, kind);
    assert.throws(() => facade.emit('error', new Error('unhandled')), /unhandled/, kind);
    const warnings = [];
    facade.on('warning', warning => warnings.push(warning.message));
    facade.emitWarning('compat warning');
    assert.deepEqual(warnings, ['compat warning'], kind);
  }
});
