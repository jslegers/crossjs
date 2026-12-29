import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { createFsAdapter as createEsmFsAdapter } from '../../modules/node/fs.mjs';

const require = createRequire(import.meta.url);
const { createFsAdapter: createCjsFsAdapter } = require('../../modules/node/fs.cjs');

function makeVfs() {
  const calls = [];
  return {
    calls,
    accessSync(path) { calls.push(['access', path]); },
    appendFileSync(path, data) { calls.push(['append', path, Buffer.from(data).toString()]); },
    mkdirSync(path) {
      calls.push(['mkdir', path]);
      if (path === '/denied') throw Object.assign(new Error('permission denied'), { code: 'EACCES' });
    },
    readFileSync(path) {
      calls.push(['read', path]);
      return new TextEncoder().encode('virtual data');
    },
    writeFileSync(path, data) { calls.push(['write', path, Buffer.from(data).toString()]); },
    watch(path, options, listener) { calls.push(['watch', path]); return { path, options, listener }; }
  };
}

for (const [format, createAdapter] of [
  ['ESM', createEsmFsAdapter],
  ['CommonJS', createCjsFsAdapter]
]) {
  test(`${format} fs adapter exposes sync, callback and promise operations`, async () => {
    const vfs = makeVfs();
    const fs = createAdapter(vfs);

    assert.throws(() => createAdapter(), /VirtualFS instance is required/);
    assert.deepEqual(fs.constants, { COPYFILE_EXCL: 1, R_OK: 4, W_OK: 2, X_OK: 1, F_OK: 0 });
    assert.equal(fs.accessSync('/file'), undefined);
    assert.equal(fs.existsSync, undefined);
    assert.equal(typeof fs.promises.readFile, 'function');

    const callbackRead = new Promise((resolve, reject) => {
      fs.readFile('/callback', (error, value) => error ? reject(error) : resolve(value));
    });
    assert.equal(new TextDecoder().decode(await callbackRead), 'virtual data');

    const callbackError = new Promise(resolve => {
      fs.mkdir('/denied', error => resolve(error));
    });
    assert.equal((await callbackError).code, 'EACCES');

    assert.equal(new TextDecoder().decode(await fs.promises.readFile('/promise')), 'virtual data');
    await fs.promises.appendFile('/log', 'entry');
    await fs.promises.writeFile('/out', 'written');
    assert.ok(vfs.calls.some(call => call[0] === 'append' && call[1] === '/log'));
    assert.ok(vfs.calls.some(call => call[0] === 'write' && call[2] === 'written'));

    const watcher = fs.watch('/watched', { persistent: false }, () => {});
    assert.equal(watcher.path, '/watched');
    assert.throws(() => fs.watchFile('/watched'), error => error.code === 'ENOTSUP');
    assert.equal(fs.unwatchFile('/watched'), undefined);
  });

  test(`${format} fs adapter streams virtual files and persists writes`, async () => {
    const vfs = makeVfs();
    const fs = createAdapter(vfs);

    const reader = fs.createReadStream('/input', { highWaterMark: 3, start: 1, end: 5 });
    const chunks = [];
    for await (const chunk of reader) chunks.push(Buffer.from(chunk));
    assert.equal(Buffer.concat(chunks).toString(), 'irtua');
    assert.equal(reader.path, '/input');
    assert.equal(reader.bytesRead, 5);

    const writer = fs.createWriteStream('/output');
    const finished = once(writer, 'finish');
    const closed = once(writer, 'close');
    writer.write('first ');
    writer.end('second');
    await finished;
    await closed;
    assert.equal(writer.path, '/output');
    assert.equal(writer.bytesWritten, 12);
    assert.ok(vfs.calls.some(call => call[0] === 'write' && call[1] === '/output' && call[2] === 'first second'));
  });
}
