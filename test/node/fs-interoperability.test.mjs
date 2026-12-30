import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { VirtualFS } from '../../runtime.mjs';
import { createFsAdapter as createEsmFsAdapter } from '../../src/node/fs.mjs';

const require = createRequire(import.meta.url);
const { createFsAdapter: createCjsFsAdapter } = require('../../src/node/fs.cjs');

for (const [format, createAdapter] of [
  ['ESM', createEsmFsAdapter],
  ['CommonJS', createCjsFsAdapter]
]) {
  test(`${format} fs adapter handles callback, promise and encoding overloads`, async () => {
    const vfs = new VirtualFS();
    const fs = createAdapter(vfs);
    fs.writeFileSync('/message.txt', 'hello', { encoding: 'utf8' });
    assert.equal(fs.readFileSync('/message.txt', { encoding: 'utf8' }), 'hello');
    fs.writeFileSync('/latin1.txt', '\u0080', { encoding: 'latin1' });
    assert.equal(fs.readFileSync('/latin1.txt', { encoding: 'latin1' }), '\u0080');
    assert.ok(fs.readFileSync('/latin1.txt', { encoding: 'buffer' }) instanceof Uint8Array);
    assert.equal(new TextDecoder().decode(await fs.readFile('/message.txt')), 'hello');
    assert.equal(await fs.readFile('/message.txt', { encoding: 'utf8' }), 'hello');

    const callbackResult = await new Promise((resolve, reject) => {
      fs.readFile('/message.txt', { encoding: 'utf8' }, (error, value) => error ? reject(error) : resolve(value));
    });
    assert.equal(callbackResult, 'hello');

    const callbackError = await new Promise(resolve => {
      fs.readFile('/missing.txt', error => resolve(error));
    });
    assert.equal(callbackError.code, 'ENOENT');

    await fs.promises.appendFile('/message.txt', ' world');
    assert.equal(fs.readFileSync('/message.txt', 'utf8'), 'hello world');
    await fs.promises.writeFile('/other.txt', 'written');
    assert.equal(fs.readFileSync('/other.txt', 'utf8'), 'written');
  });

  test(`${format} fs read streams use descriptor-backed bounded chunks`, async () => {
    const vfs = new VirtualFS();
    const fs = createAdapter(vfs);
    fs.writeFileSync('/stream.txt', '0123456789');

    const reader = fs.createReadStream('/stream.txt', { start: 2, end: 7, highWaterMark: 2 });
    const readerClosed = once(reader, 'close');
    const chunks = [];
    for await (const chunk of reader) chunks.push(Buffer.from(chunk).toString());
    assert.deepEqual(chunks, ['23', '45', '67']);
    assert.equal(reader.bytesRead, 6);
    assert.equal(reader.path, '/stream.txt');
    await readerClosed;
    assert.equal(reader.closed, true);
  });

  test(`${format} fs write streams persist incrementally and support append flags`, async () => {
    const vfs = new VirtualFS();
    const fs = createAdapter(vfs);
    const writer = fs.createWriteStream('/stream-out.txt', { highWaterMark: 2 });
    const finished = once(writer, 'finish');
    const closed = once(writer, 'close');
    writer.write('first ');
    writer.end(new Uint8Array([0x73, 0x65, 0x63, 0x6f, 0x6e, 0x64]));
    await finished;
    await closed;
    assert.equal(fs.readFileSync('/stream-out.txt', 'utf8'), 'first second');
    assert.equal(writer.bytesWritten, 12);
    assert.equal(writer.closed, true);

    const append = fs.createWriteStream('/stream-out.txt', { flags: 'a' });
    const appendClosed = once(append, 'close');
    append.end('!');
    await appendClosed;
    assert.equal(fs.readFileSync('/stream-out.txt', 'utf8'), 'first second!');
  });
}
