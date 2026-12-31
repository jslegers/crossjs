import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { PassThrough, Readable } from 'node:stream';
import EventsEsm from '../../src/node/events.mjs';
import DecoderEsm from '../../src/node/string-decoder.mjs';
import ReadlineEsm from '../../src/node/readline.mjs';

const require = createRequire(import.meta.url);
const modules = name => [
  ['cjs', require(`../../src/node/${name}.cjs`)],
  ['esm', ({ events: EventsEsm, 'string-decoder': DecoderEsm, readline: ReadlineEsm })[name]],
];

for (const [kind, EventEmitter] of modules('events')) {
  test(`events ${kind}: convenience registration, filtering and removal`, () => {
    const emitter = new EventEmitter();
    const seen = [];
    const first = value => seen.push(['first', value]);
    const second = value => seen.push(['second', value]);
    emitter.defineEvent('empty').defineEvents(['alpha', 'beta']);
    emitter.addListeners({ alpha: [first, second], beta: first });
    assert.deepEqual(emitter.getListeners(/^a/g).alpha, [first, second]);
    assert.deepEqual(emitter.getListeners('beta'), [first]);
    emitter.emitEvent(/^alpha$/, ['value']);
    assert.deepEqual(seen, [['first', 'value'], ['second', 'value']]);
    emitter.removeListeners({ alpha: [first, second], beta: first });
    assert.equal(emitter.listenerCount('alpha'), 0);
    assert.deepEqual(Object.keys(emitter.getListeners(/^a/)), []);
    assert.equal(emitter.eventNames().includes('empty'), true);
  });

  test(`events ${kind}: symbols, listener return values and removal notifications`, () => {
    const emitter = new EventEmitter();
    const key = Symbol('same');
    const other = Symbol('same');
    let removed = 0, calls = 0;
    emitter.on('removeListener', () => removed++);
    const listener = () => { calls++; return false; };
    emitter.on(key, listener).on(other, listener);
    assert.equal(emitter.emit(key), true);
    assert.equal(emitter.emit(key), true);
    assert.equal(calls, 2);
    assert.equal(emitter.listenerCount(key), 1);
    assert.equal(emitter.listenerCount(other), 1);
    assert.equal(removed, 0);
    emitter.removeListener(key, listener);
    assert.equal(emitter.listenerCount(key), 0);
    assert.equal(removed, 1);
    assert.throws(() => emitter.setMaxListeners(Infinity), RangeError);
    assert.throws(() => emitter.prependListener('bad', null), TypeError);
    emitter.removeAllListeners();
    assert.equal(emitter.eventNames().length, 0);
  });
}

for (const [kind, mod] of modules('string-decoder')) {
  const StringDecoder = mod.StringDecoder;
  test(`string decoder ${kind}: malformed, truncated and non-UTF8 input`, () => {
    const invalid = new StringDecoder('utf8');
    assert.equal(invalid.write(Buffer.from([0xff, 0xc0, 0xaf])), '\ufffd\ufffd\ufffd');
    const overlong = new StringDecoder('utf-8');
    assert.equal(overlong.write(Buffer.from([0xe0, 0x80, 0x80])), '\ufffd\ufffd\ufffd');
    const truncated = new StringDecoder('utf8');
    assert.equal(truncated.write(Buffer.from([0xf0, 0x9f])), '');
    assert.equal(truncated.end(), '\ufffd');
    const split = new StringDecoder();
    assert.equal(split.write(Buffer.from([0xe2])), '');
    assert.equal(split.write(Buffer.from([0x82, 0xac])), '€');
    assert.equal(split.end(), '');
    const latin1 = new StringDecoder('latin1');
    assert.equal(latin1.write(Buffer.from([0x41, 0xe9])), 'Aé');
    assert.equal(latin1.text(Buffer.from([0x42])), 'B');
  });
}

for (const [kind, readline] of modules('readline')) {
  test(`readline ${kind}: Web streams and final unterminated line`, async () => {
    const input = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('one\r'));
        controller.enqueue(new TextEncoder().encode('\ntwo'));
        controller.close();
      },
    });
    const rl = readline.createInterface({ input, historySize: 2 });
    const lines = [];
    for await (const line of rl) lines.push(line);
    assert.deepEqual(lines, ['one', 'two']);
    assert.deepEqual(rl.history, ['two', 'one']);
    assert.equal(rl.closed, true);
  });

  test(`readline ${kind}: async-iterable failures close and notify waiters`, async () => {
    async function* source() {
      yield 'before\n';
      throw new Error('source failed');
    }
    const rl = readline.createInterface({ input: source() });
    const failure = new Promise(resolve => rl.once('error', resolve));
    const error = await failure;
    assert.equal(error.message, 'source failed');
    assert.equal(rl.closed, true);
  });

  test(`readline ${kind}: prompts, writes and idempotent close`, async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    const rl = readline.createInterface({ input, output, prompt: 'first> ' });
    rl.prompt();
    assert.equal(output.read().toString(), 'first> ');
    rl.setPrompt('next> ');
    assert.equal(rl.getPrompt(), 'next> ');
    const answer = new Promise(resolve => rl.question('Question? ', resolve));
    input.end('answer\n');
    assert.equal(await answer, 'answer');
    rl.close();
    rl.close();
    assert.equal(rl.closed, true);
  });
}
