import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import readline, { Interface, createInterface, promises } from '../../modules/node/readline.mjs';
import promiseApi from '../../modules/node/readline-promises.mjs';

test('generated readline ESM exposes matching named and default APIs', () => {
  assert.equal(readline.Interface, Interface);
  assert.equal(readline.createInterface, createInterface);
  assert.equal(readline.promises, promises);
  assert.equal(promiseApi, promises);
  assert.equal(typeof promiseApi.createInterface, 'function');
});

test('generated readline ESM parses input and supports promise questions', async () => {
  const input = new PassThrough();
  const rl = createInterface({ input });
  const answer = new Promise((resolve, reject) => rl.question('Name? ', (error, value) => error ? reject(error) : resolve(value)));
  input.write('Grace Hopper\n');
  assert.equal(await answer, 'Grace Hopper');
  rl.close();

  const secondInput = new PassThrough();
  const promised = promiseApi.createInterface({ input: secondInput });
  const response = promised.question('Ready? ');
  secondInput.end('yes\n');
  assert.equal(await response, 'yes');
});
