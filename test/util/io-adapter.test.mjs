import test from 'node:test';
import assert from 'node:assert/strict';
import { createFileAdapter } from '../../src/util/io/index.mjs';

test('file adapter delegates byte, text, JSON, and CSV operations to an injected filesystem', async () => {
  const files = new Map();
  const calls = [];
  const adapter = createFileAdapter({
    async readFile(path, options) {
      calls.push(['read', path, options]);
      if (!files.has(path)) throw new Error('missing file');
      return files.get(path);
    },
    async writeFile(path, data, options) {
      calls.push(['write', path, options]);
      files.set(path, new Uint8Array(data));
    }
  });

  await adapter.writeText('message.txt', 'hello');
  assert.equal(await adapter.readText('message.txt'), 'hello');
  await adapter.writeJSON('data.json', { answer: 42 }, { space: 0 });
  assert.deepEqual(await adapter.readJSON('data.json'), { answer: 42 });
  await adapter.writeCSV('rows.csv', [{ id: 1 }]);
  assert.deepEqual(await adapter.readCSV('rows.csv'), [{ id: '1' }]);
  await adapter.writeBytes('raw.bin', new Uint8Array([1, 2, 3]));
  assert.deepEqual([...await adapter.readBytes('raw.bin')], [1, 2, 3]);
  assert.ok(calls.some(([kind, path]) => kind === 'write' && path === 'data.json'));
  await assert.rejects(adapter.readBytes('missing.bin'), /missing file/);
});

test('file adapter validates its filesystem contract and returns a frozen adapter', () => {
  assert.throws(() => createFileAdapter(null), TypeError);
  assert.throws(() => createFileAdapter({ readFile() {} }), TypeError);
  assert.throws(() => createFileAdapter({ writeFile() {} }), TypeError);
  const adapter = createFileAdapter({ readFile() {}, writeFile() {} });
  assert.equal(Object.isFrozen(adapter), true);
});
