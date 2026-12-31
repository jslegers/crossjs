// Some ESM modules are generated and some hand-written, so each behaviour is
// checked against both builds, using native Node as the reference where it applies.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import nativePath from 'node:path';
import nativeOs from 'node:os';
import nativeQs from 'node:querystring';
import pathEsm from '../../src/node/path.mjs';
import utilEsm from '../../src/node/util.mjs';
import osEsm from '../../src/node/os.mjs';
import timersEsm from '../../src/node/timers.mjs';
import processEsm from '../../src/node/process.mjs';
import decoderEsm from '../../src/node/string-decoder.mjs';
import * as qsEsm from '../../src/node/querystring.mjs';
import assertEsm from '../../src/node/assert.mjs';
import EventsEsm from '../../src/node/events.mjs';
import BufferEsm from '../../src/node/buffer.mjs';
import encodingEsm from '../../src/web/polyfills/text-encoding.mjs';

const require = createRequire(import.meta.url);
const cjs = name => require(`../../src/node/${name}.cjs`);
const both = (name, esm) => [['cjs', cjs(name)], ['esm', esm]];

for (const [kind, path] of both('path', pathEsm)) describe(`path (${kind})`, () => {
  const posix = path.posix;
  const inputs = ['', '.', '..', '/', 'a', '/a/b/c.txt', 'a/../../b', '//a//b', '.hidden', 'a.tar.gz', '/a/./b/..'];
  it('matches native posix for single-path functions', () => {
    for (const p of inputs) for (const fn of ['normalize', 'isAbsolute', 'extname'])
      if (!(fn === 'extname' && p === '..'))
        assert.equal(posix[fn](p), nativePath.posix[fn](p), `${fn}(${JSON.stringify(p)})`);
  });
  it('gives ".." no extension', () => assert.equal(posix.extname('..'), ''));
  it('matches native posix for join and relative', () => {
    for (const a of inputs) for (const b of ['x', '../y', '/z']) {
      assert.equal(posix.join(a, b), nativePath.posix.join(a, b), `join(${a}, ${b})`);
      assert.equal(posix.relative('/r/' + a, '/r/' + b), nativePath.posix.relative('/r/' + a, '/r/' + b));
    }
  });
  it('splits, rebuilds and rejects bad input', () => {
    assert.equal(posix.resolve('/a', 'b', '../c'), '/a/c');
    assert.equal(posix.dirname('/a/b'), '/a');
    assert.equal(posix.basename('/a/b.js', '.js'), 'b');
    assert.equal(posix.format(posix.parse('/a/b.js')), '/a/b.js');
    assert.throws(() => posix.join(1), TypeError);
    assert.throws(() => posix.format(null), TypeError);
  });
});

for (const [kind, util] of both('util', utilEsm)) describe(`util (${kind})`, () => {
  it('formats placeholders', () => {
    assert.equal(util.format('%s=%d %j %% %s', 'a', '2', { b: 1 }), 'a=2 {"b":1} % %s');
    assert.equal(util.format(1, 2), '1 2');
    const loop = {}; loop.self = loop;
    assert.equal(util.format('%j', loop), '[Circular]');
  });
  it('covers inheritance, type checks and deep equality', () => {
    function A() {} function B() {} util.inherits(B, A);
    assert.ok(new B() instanceof A);
    assert.throws(() => util.inherits(B, null), TypeError);
    assert.ok(util.types.isDate(new Date()) && util.types.isRegExp(/a/) && util.types.isPromise(Promise.resolve()));
    assert.ok(util.isDeepStrictEqual({ a: [1] }, { a: [1] }));
    assert.ok(!util.isDeepStrictEqual({ a: 1 }, { a: 2 }));
    assert.equal(util.deprecate(x => x, 'expected deprecation warning')(3), 3);
    assert.equal(util.isBuffer({}), false);
    assert.equal(util.debuglog('x')(), undefined);
  });
});

for (const [kind, os] of both('os', osEsm)) describe(`os (${kind})`, () => {
  it('preserves the native Node OS module and host metadata', () => {
    assert.strictEqual(os, nativeOs);
    for (const fn of ['arch', 'cpus', 'endianness', 'freemem', 'homedir', 'hostname',
      'loadavg', 'networkInterfaces', 'platform', 'release', 'tmpdir', 'totalmem',
      'type', 'uptime', 'userInfo', 'version']) {
      assert.strictEqual(os[fn], nativeOs[fn], fn);
    }
    assert.ok(Array.isArray(os.cpus()));
    assert.equal(typeof os.platform(), 'string');
    assert.equal(typeof os.arch(), 'string');
    assert.ok(['LE', 'BE'].includes(os.endianness()));
  });
});

for (const [kind, timers] of both('timers', timersEsm)) describe(`timers (${kind})`, () => {
  it('runs, cancels and delays while preserving callback arguments', async () => {
    let cancelled = false;
    timers.clearImmediate(timers.setImmediate(() => { cancelled = true; }));
    assert.equal(await new Promise(r => timers.setImmediate(r, 'arg')), 'arg');
    assert.equal(await timers.delay(1, 'v'), 'v');
    assert.equal(cancelled, false);
    assert.throws(() => timers.setImmediate(null), TypeError);
    assert.throws(() => timers.setTimeout(null, 0), TypeError);
    assert.throws(() => timers.setInterval(null, 0), TypeError);
  });
  it('supports abortable promises and async interval iteration', async () => {
    const controller = new AbortController();
    const pending = timers.promises.setTimeout(1000, 'late', { signal: controller.signal });
    controller.abort();
    await assert.rejects(pending, error => error.name === 'AbortError' || error.code === 'ABORT_ERR');
    const iterator = timers.promises.setInterval(1, 'tick');
    assert.deepEqual(await iterator.next(), { done: false, value: 'tick' });
    assert.deepEqual(await iterator.next(), { done: false, value: 'tick' });
    assert.deepEqual(await iterator.return(), { done: true, value: undefined });
    assert.deepEqual(await iterator.next(), { done: true, value: undefined });
    assert.equal(await timers.promises.scheduler.wait(0), undefined);
  });
});

for (const [kind, proc] of both('process', processEsm)) describe(`process (${kind})`, () => {
  it('returns the host process when there is one', () => assert.equal(proc, process));
});

for (const [kind, qs] of both('querystring', qsEsm)) describe(`querystring (${kind})`, () => {
  it('matches native parse and stringify', () => {
    for (const s of ['', 'a=1&a=2', 'b=x+y&c=%20', 'd', 'bad=%E0%A4%A']) if (!s.startsWith('bad'))
      assert.deepEqual({ ...qs.parse(s) }, { ...nativeQs.parse(s) }, s);
    const o = { a: ['1', '2'], 'b c': "d!'()*", e: '' };
    assert.deepEqual({ ...qs.parse(qs.stringify(o)) }, o);
    assert.equal(qs.stringify(null), '');
    assert.equal(Object.keys(qs.parse('a=1&b=2', '&', '=', { maxKeys: 1 })).length, 1);
    assert.equal(qs.parse('bad=%E0%A4%A').bad, '%E0%A4%A');
  });
});

for (const [kind, a] of both('assert', assertEsm)) describe(`assert (${kind})`, () => {
  const fails = fn => assert.throws(fn, { code: 'ERR_ASSERTION' });
  it('passes and fails synchronously', () => {
    a(true); a.equal(1, '1'); a.notEqual(1, 2); a.strictEqual(NaN, NaN); a.notStrictEqual(1, '1');
    a.deepStrictEqual([1], [1]); a.notDeepStrictEqual([1], [2]);
    fails(() => a(false)); fails(() => a.equal(1, 2)); fails(() => a.notEqual(1, 1));
    fails(() => a.strictEqual(1, '1')); fails(() => a.notStrictEqual(1, 1));
    fails(() => a.deepStrictEqual([1], [2])); fails(() => a.notDeepStrictEqual([1], [1]));
  });
  it('checks throws and rejects', async () => {
    const boom = () => { throw new TypeError('boom'); };
    a.throws(boom, TypeError); a.throws(boom, /boom/);
    fails(() => a.throws(() => {})); fails(() => a.throws(boom, RangeError)); fails(() => a.throws(boom, /no/));
    fails(() => a.doesNotThrow(boom));
    await a.rejects(async () => boom(), TypeError);
    await assert.rejects(a.rejects(Promise.resolve()), { code: 'ERR_ASSERTION' });
    await assert.rejects(a.doesNotReject(Promise.reject(new Error('x'))), { code: 'ERR_ASSERTION' });
    assert.equal(await a.doesNotReject(Promise.resolve(1)), 1);
  });
});

const CjsEvents = cjs('events');
for (const [kind, Emitter] of [['cjs', CjsEvents], ['esm', EventsEsm]]) describe(`events (${kind})`, () => {
  it('orders, removes and counts listeners', () => {
    const e = new Emitter(), seen = [];
    const second = () => seen.push(2);
    e.on('x', second).prependListener('x', () => seen.push(1)).once('x', () => seen.push(3));
    assert.equal(e.emit('x'), true); e.emit('x');
    assert.deepEqual(seen, [1, 2, 3, 1, 2]);
    e.off('x', second);
    assert.equal(e.listenerCount('x'), 1);
    assert.equal(e.listeners('x').length, e.rawListeners('x').length);
    assert.deepEqual(e.eventNames(), ['x']);
    e.removeAllListeners();
    assert.equal(e.emit('x'), false);
    assert.equal(e.setMaxListeners(3).getMaxListeners(), 3);
    assert.throws(() => e.emit('error', new RangeError('r')), RangeError);
    assert.throws(() => e.on('x', 1), TypeError);
  });
});
describe('events CJS/ESM API parity', () => {
  it('ESM has every CJS prototype method', () => {
    const missing = Object.keys(CjsEvents.prototype).filter(k => !k.startsWith('_') && typeof EventsEsm.prototype[k] !== 'function');
    assert.deepEqual(missing, []);
  });
});

for (const [kind, mod] of both('string-decoder', decoderEsm)) describe(`string_decoder (${kind})`, () => {
  it('decodes complete input', () => {
    const d = new mod.StringDecoder();
    assert.equal(d.write(Buffer.from('é€')), 'é€');
    assert.equal(d.text(Buffer.from('a')), 'a');
    assert.equal(d.end(), '');
  });
  it('joins a character split across chunks', () => {
    const d = new mod.StringDecoder(), bytes = Buffer.from('€');
    assert.equal(d.write(bytes.subarray(0, 1)) + d.end(bytes.subarray(1)), '€');
    const split = new mod.StringDecoder();
    assert.equal(split.write(bytes.subarray(0, 1)) + split.write(bytes.subarray(1, 2)) + split.end(bytes.subarray(2)), '€');
    const incomplete = new mod.StringDecoder();
    assert.equal(incomplete.write(bytes.subarray(0, 1)), '');
    assert.equal(incomplete.end(), '�');
  });
});

for (const [kind, B] of both('buffer', BufferEsm)) describe(`Buffer encodings and search (${kind})`, () => {
  const bytes = Buffer.from(Array.from({ length: 70000 }, (_, i) => (i * 7) % 256));
  const b = B.from({ type: 'Buffer', data: [...bytes] });
  it('encodes large input like native', () => {
    for (const enc of ['hex', 'base64', 'base64url', 'latin1', 'ascii', 'utf16le', 'utf8'])
      assert.ok(b.toString(enc) === bytes.toString(enc), enc);
  });
  it('searches like native', () => {
    for (const needle of [0, 255, 'zz', ''])
      for (const off of [0, 5, -20]) assert.equal(b.indexOf(needle, off), bytes.indexOf(needle, off), `${needle}@${off}`);
    assert.deepEqual(b.toJSON(), bytes.toJSON());
  });
});

describe('TextEncoder/TextDecoder fallback (esm)', () => {
  const { TextEncoder: Enc, TextDecoder: Dec } = encodingEsm;
  const sample = 'a é € 🙂 \uD800';
  it('matches native UTF-8', () => {
    const bytes = new Enc().encode(sample);
    assert.deepEqual(bytes, new TextEncoder().encode(sample));
    assert.equal(new Dec().decode(bytes), new TextDecoder().decode(bytes));
    const into = new Uint8Array(4);
    assert.deepEqual(new Enc().encodeInto('aé€', into), { read: 2, written: 3 });
  });
  it('handles streaming, BOM, UTF-16, windows-1252 and errors', () => {
    const d = new Dec(), euro = new Enc().encode('€');
    assert.equal(d.decode(euro.subarray(0, 1), { stream: true }) + d.decode(euro.subarray(1)), '€');
    assert.equal(new Dec().decode(new Uint8Array([0xef, 0xbb, 0xbf, 0x61])), 'a');
    assert.equal(new Dec('utf-16le').decode(new Uint8Array([0x61, 0])), 'a');
    assert.equal(new Dec('utf-16be').decode(new Uint8Array([0, 0x61])), 'a');
    assert.equal(new Dec('latin1').decode(new Uint8Array([0x80])), '€');
    assert.throws(() => new Dec('utf-8', { fatal: true }).decode(new Uint8Array([0xff])), TypeError);
    assert.throws(() => new Dec('nope'), RangeError);
    assert.throws(() => new Dec().decode('text'), TypeError);
  });
});

for (const [kind, Emitter] of [['cjs', CjsEvents], ['esm', EventsEsm]]) it(`events (${kind}) keeps symbols distinct and reports the removed listener`, () => {
  const e = new Emitter(), a = Symbol('s'), b = Symbol('s'), removed = [];
  const first = () => {}, second = () => {};
  e.on(a, first).on(a, second).on(b, first);
  assert.equal(e.listenerCount(a), 2);
  assert.deepEqual(e.eventNames(), [a, b]);
  e.on('removeListener', (name, fn) => removed.push(fn));
  e.off(a, first);
  assert.deepEqual(removed, [first]);
  e.removeAllListeners();
  assert.deepEqual(e.eventNames(), []);
});
