'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { PassThrough, Readable } = require('node:stream');
const readline = require('../../modules/node/readline.cjs');

test('readline parses LF, CRLF and split UTF-8 input and emits close once', async () => {
  const input = new PassThrough();
  const rl = readline.createInterface({ input, historySize: 2 });
  const lines = [];
  let closes = 0;
  rl.on('line', line => lines.push(line));
  rl.on('close', () => closes++);
  const closed = new Promise(resolve => rl.once('close', resolve));
  const euro = Buffer.from('€');
  input.write(Buffer.concat([Buffer.from('one\r'), Buffer.from('\ntwo\n'), euro.subarray(0, 1)]));
  input.write(euro.subarray(1));
  input.end(Buffer.from('\nlast'));
  await closed;
  assert.deepEqual(lines, ['one', 'two', '€', 'last']);
  assert.deepEqual(rl.history, ['last', '€']);
  assert.equal(closes, 1);
  assert.equal(input.listenerCount('data'), 0);
});

test('readline question writes its prompt and resolves callback on next line', async () => {
  const input = new PassThrough();
  const output = new PassThrough();
  const rl = readline.createInterface({ input, output, prompt: '>' });
  const answer = new Promise((resolve, reject) => rl.question('Name? ', (error, value) => error ? reject(error) : resolve(value)));
  input.write('Ada Lovelace\n');
  assert.equal(await answer, 'Ada Lovelace');
  assert.equal(output.read().toString(), 'Name? ');
  rl.close();
});

test('readline async iterator consumes stream lines and closes on return', async () => {
  const input = Readable.from(['alpha\n', 'beta\n', 'gamma']);
  const rl = readline.createInterface({ input });
  const values = [];
  for await (const line of rl) values.push(line);
  assert.deepEqual(values, ['alpha', 'beta', 'gamma']);
  assert.equal(rl._closed, true);
});

test('readline promises interface resolves questions and supports AbortSignal', async () => {
  const input = new PassThrough();
  const rl = readline.promises.createInterface({ input });
  const answer = rl.question('Continue? ');
  input.write('yes\n');
  assert.equal(await answer, 'yes');
  const controller = new AbortController();
  const aborted = rl.question('Again? ', { signal: controller.signal });
  controller.abort();
  await assert.rejects(aborted, { name: 'AbortError' });
  rl.close();
});

test('readline callback questions support AbortSignal cancellation', () => {
  const input = new PassThrough();
  const rl = readline.createInterface({ input });
  const controller = new AbortController();
  let called = false;
  rl.question('Cancel? ', { signal: controller.signal }, () => { called = true; });
  controller.abort();
  assert.equal(called, false);
  assert.equal(rl._question.length, 0);
  rl.close();
  const closingInput = new PassThrough();
  const closing = readline.createInterface({ input: closingInput });
  const signal = { aborted: false, removed: false, addEventListener() {}, removeEventListener() { this.removed = true; } };
  closing.question('Close? ', { signal }, () => {});
  closing.close();
  assert.equal(signal.removed, true);
  assert.equal(closing._question.length, 0);
});

test('readline validates inputs, callbacks and closed interfaces', () => {
  assert.throws(() => readline.createInterface(), TypeError);
  assert.throws(() => readline.createInterface({ input: {} }), /readable or async-iterable/);
  const input = new PassThrough();
  const rl = readline.createInterface({ input });
  assert.throws(() => rl.question('question'), TypeError);
  rl.close();
  assert.throws(() => rl.question('question', () => {}), /closed/);
  assert.equal(rl.closed, true);
  assert.equal(rl.getPrompt(), '> ');
  rl.setPrompt('next> ');
  assert.equal(rl.getPrompt(), 'next> ');
});
