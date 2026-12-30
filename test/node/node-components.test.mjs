// Integrated Node component features, compared with native Node where possible.
import test from 'node:test';
import assert from 'node:assert/strict';
import nativeUtil from 'node:util';
import { createRequire } from 'node:module';
import esmUtil from '../../src/node/util.mjs';
import * as esmChannels from '../../src/node/diagnostics-channel.mjs';

const require = createRequire(import.meta.url);
const builds = [['cjs', require('crossjs/node/util')], ['esm', esmUtil]];
const outcome = fn => { try { return { value: JSON.parse(JSON.stringify(fn())) }; } catch (e) { return { code: e.code }; } };

test('parseArgs matches native results and error codes', () => {
  const options = { force: { type: 'boolean', short: 'f' }, name: { type: 'string', multiple: true }, level: { type: 'string', default: '1' } };
  const cases = [
    { args: ['-f', '--name', 'a', '--name=b'], options },
    { args: ['x', '--', '-f'], options, allowPositionals: true },
    { args: ['--name', 'a'], options, tokens: true },
    { args: ['--nope'], options },
    { args: ['x'], options },
    { args: ['--name'], options },
    { args: 'oops', options }
  ];
  for (const [kind, util] of builds) for (const c of cases) assert.deepEqual(outcome(() => util.parseArgs(c)), outcome(() => nativeUtil.parseArgs(c)), `${kind} ${JSON.stringify(c.args)}`);
});

test('MIMEType matches native parsing and serialization', () => {
  for (const [kind, util] of builds) {
    for (const input of ['Text/HTML; Charset="UTF-8"', 'a/b;x=1;x=2; y="q\\"q"']) assert.equal(String(new util.MIMEType(input)), String(new nativeUtil.MIMEType(input)), kind);
    assert.equal(new util.MIMEType('text/plain;charset=utf-8').params.get('charset'), 'utf-8');
    assert.throws(() => new util.MIMEType('nonsense'), { code: 'ERR_INVALID_MIME_SYNTAX' });
  }
});

test('helpers adapted from almostnode behave like util', async () => {
  for (const [, util] of builds) {
    assert.equal(await util.promisify((a, cb) => cb(null, a))(5), 5);
    await assert.rejects(util.promisify(cb => cb(new Error('no')))(), /no/);
    const value = await new Promise(resolve => util.callbackify(async x => x + 1)(1, (e, v) => resolve(v)));
    assert.equal(value, 2);
    assert.equal(util.stripVTControlCharacters('\u001b[31mred\u001b[0m'), 'red');
    assert.equal(util.isString('a'), true);
    assert.equal(util.isPrimitive({}), false);
    const circular = { a: 1 };
    circular.self = circular;
    assert.match(util.inspect(circular), /Circular/);
  }
});

test('diagnostics_channel publishes to subscribers and traces calls', async () => {
  for (const [kind, dc] of [['cjs', require('crossjs/node/diagnostics-channel')], ['esm', esmChannels.default]]) {
    const seen = [];
    const listener = (message, name) => seen.push([name, message]);
    dc.subscribe(`crossjs.${kind}`, listener);
    assert.equal(dc.hasSubscribers(`crossjs.${kind}`), true);
    dc.channel(`crossjs.${kind}`).publish(1);
    assert.equal(dc.unsubscribe(`crossjs.${kind}`, listener), true);
    assert.deepEqual(seen, [[`crossjs.${kind}`, 1]]);

    const events = [];
    const tracing = dc.tracingChannel(`trace.${kind}`);
    tracing.subscribe({ start: () => events.push('start'), end: () => events.push('end'), error: () => events.push('error'), asyncStart: () => events.push('asyncStart'), asyncEnd: () => events.push('asyncEnd') });
    assert.equal(tracing.traceSync(() => 3), 3);
    assert.throws(() => tracing.traceSync(() => { throw new Error('boom'); }), /boom/);
    assert.equal(await tracing.tracePromise(async () => 4), 4);
    assert.deepEqual(events, ['start', 'end', 'start', 'error', 'end', 'start', 'end', 'asyncStart', 'asyncEnd']);
  }
});

test('MIMEParams methods match native behaviour', () => {
  const run = util => {
    const mime = new util.MIMEType('text/plain;a=1;b=2');
    mime.params.set('c', 'x y');
    mime.params.delete('a');
    mime.type = 'application';
    mime.subtype = 'json';
    return [mime.essence, mime.params.has('b'), mime.params.get('zz'), [...mime.params.keys()], [...mime.params.values()], [...mime.params.entries()], JSON.stringify(mime)];
  };
  for (const [kind, util] of builds) assert.deepEqual(run(util), run(nativeUtil), kind);
});

test('inspect and predicates cover common value kinds', () => {
  const values = [null, undefined, 1, 'a', true, Symbol('s'), 10n, [1, [2]], new Map([[1, 2]]), new Set([1]), new Date(0), /r/, new Error('e'), function named() {}, { a: { b: { c: { d: 1 } } } }, Promise.resolve()];
  for (const [kind, util] of builds) {
    for (const value of values) assert.equal(typeof util.inspect(value), 'string', kind);
    assert.deepEqual([util.isBoolean(true), util.isNull(null), util.isNullOrUndefined(undefined), util.isNumber(1), util.isUndefined(undefined), util.isRegExp(/a/), util.isObject({}), util.isDate(new Date()), util.isError(new Error()), util.isFunction(Math.max)], Array(10).fill(true), kind);
  }
});

test('tracing channels handle callbacks, bound stores and rejections', async () => {
  const dc = require('crossjs/node/diagnostics-channel');
  const events = [];
  const tracing = dc.tracingChannel('trace.more');
  const handlers = { start: () => events.push('start'), end: () => events.push('end'), error: () => events.push('error'), asyncStart: () => events.push('asyncStart'), asyncEnd: () => events.push('asyncEnd') };
  tracing.subscribe(handlers);
  assert.equal(tracing.hasSubscribers, true);
  await new Promise(resolve => tracing.traceCallback((cb) => cb(null, 1), 0, {}, null, resolve));
  await assert.rejects(tracing.tracePromise(async () => { throw new Error('later'); }), /later/);
  assert.deepEqual(events, ['start', 'asyncStart', 'asyncEnd', 'end', 'start', 'end', 'error', 'asyncStart', 'asyncEnd']);
  tracing.unsubscribe(handlers);
  assert.equal(tracing.hasSubscribers, false);

  let current;
  const store = { run(value, fn) { current = value; try { return fn(); } finally { current = undefined; } } };
  const channel = dc.channel('stored');
  channel.bindStore(store, data => data * 2);
  assert.equal(channel.runStores(4, () => current), 8);
  assert.equal(channel.unbindStore(store), true);
  assert.equal(channel.unbindStore(store), false);
  assert.throws(() => dc.channel(1), { code: 'ERR_INVALID_ARG_TYPE' });
  assert.throws(() => dc.subscribe('stored', 1), { code: 'ERR_INVALID_ARG_TYPE' });
});


test('diagnostics_channel covers inactive channels, store lifecycle and tracing variants', async () => {
  for (const [kind, dc] of [['cjs', require('crossjs/node/diagnostics-channel')], ['esm', esmChannels.default]]) {
    const name = `coverage.extra.${kind}`;
    assert.equal(dc.hasSubscribers(name), false);
    const ch = dc.channel(name);
    assert.strictEqual(dc.channel(name), ch);
    assert.ok(ch instanceof dc.Channel);
    assert.equal(ch.hasSubscribers, false);
    assert.equal(ch.unsubscribe(() => {}), false);
    assert.equal(ch.unbindStore({}), false);
    assert.equal(ch.runStores(2, value => value + 2, null, 3), 5);
    ch.publish('inactive');

    const store = { value: null, run(value, fn) { this.value = value; try { return fn(); } finally { this.value = null; } } };
    const transformA = value => value + 1;
    const transformB = value => value + 2;
    ch.bindStore(store, transformA);
    ch.bindStore(store, transformB);
    assert.equal(ch.runStores(3, () => store.value), 5);
    assert.equal(ch.unbindStore(store), true);
    assert.equal(ch.unbindStore(store), false);
    assert.equal(ch.hasSubscribers, false);

    const events = [];
    const tracing = dc.tracingChannel(name);
    const handlers = {
      start: () => events.push('start'),
      end: () => events.push('end'),
      error: () => events.push('error'),
      asyncStart: () => events.push('asyncStart'),
      asyncEnd: () => events.push('asyncEnd'),
    };
    tracing.subscribe({});
    assert.equal(tracing.hasSubscribers, false);
    assert.equal(tracing.unsubscribe({}), true);
    const partialStart = () => events.push('partialStart');
    tracing.subscribe({ start: partialStart });
    assert.equal(tracing.unsubscribe({ end: handlers.end }), false);
    tracing.subscribe(handlers);

    const receiver = { base: 4, add(value) { return this.base + value; } };
    assert.equal(tracing.traceSync(receiver.add, { marker: true }, receiver, 3), 7);
    assert.equal(await tracing.tracePromise(() => ({ then(resolve) { resolve(8); } })), 8);
    assert.throws(() => tracing.tracePromise(() => { throw new Error('sync failure'); }), /sync failure/);

    const callbackResult = await new Promise((resolve, reject) => {
      tracing.traceCallback((callback, value) => callback(null, value + 1), 0, {}, null,
        (error, value) => error ? reject(error) : resolve(value), 6);
    }).catch(error => { throw error; });
    assert.equal(callbackResult, 7);

    assert.throws(() => dc.tracingChannel(42), { code: 'ERR_INVALID_ARG_TYPE' });
    assert.throws(() => dc.tracingChannel({ start: {} }), { code: 'ERR_INVALID_ARG_TYPE' });
    tracing.unsubscribe(handlers);
    tracing.unsubscribe({ start: partialStart });
    assert.equal(tracing.hasSubscribers, false);
    assert.ok(events.includes('start'));
    assert.ok(events.includes('end'));
    assert.ok(events.includes('error'));
  }
});
