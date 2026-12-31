'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { VirtualFS } = require('../../runtime.cjs');
const { normalizePath } = require('../../src/util/runtime/virtual-fs.cjs');

test('CJS VirtualFS preserves symbolic and hard links across snapshots', () => {
  assert.equal(normalizePath('../item', '/workspace/data'), '/workspace/item');
  const fs = new VirtualFS();
  fs.mkdirSync('/workspace', { recursive: true });
  fs.writeFileSync('/workspace/source.txt', 'one');
  fs.linkSync('/workspace/source.txt', '/workspace/alias.txt');
  fs.writeFileSync('/workspace/alias.txt', 'two');
  fs.symlinkSync('source.txt', '/workspace/current.txt');
  assert.equal(fs.readlinkSync('/workspace/current.txt'), 'source.txt');
  assert.equal(fs.readFileSync('/workspace/current.txt', 'utf8'), 'two');
  assert.equal(fs.statSync('/workspace/source.txt').nlink, 2);
  assert.equal(fs.lstatSync('/workspace/current.txt').isSymbolicLink(), true);
  assert.equal(fs.realpathSync('/workspace/current.txt'), '/workspace/source.txt');

  const restored = VirtualFS.fromSnapshot(JSON.parse(JSON.stringify(fs.snapshot())));
  assert.equal(restored.readFileSync('/workspace/current.txt', 'utf8'), 'two');
  assert.equal(restored.statSync('/workspace/source.txt').nlink, 2);
  assert.equal(restored.lstatSync('/workspace/current.txt').isSymbolicLink(), true);
});

test('CJS VirtualFS enforces descriptor access and tracks file offsets', () => {
  const fs = new VirtualFS();
  fs.mkdirSync('/data');
  fs.writeFileSync('/data/item.txt', 'abcdef');
  const readOnly = fs.openSync('/data/item.txt', 'r');
  assert.throws(() => fs.writeSync(readOnly, new TextEncoder().encode('x')), { code: 'EBADF' });
  const buffer = new Uint8Array(2);
  assert.equal(fs.readSync(readOnly, buffer, 0, 2), 2);
  assert.equal(new TextDecoder().decode(buffer), 'ab');
  assert.equal(fs.readSync(readOnly, buffer, 0, 2), 2);
  assert.equal(new TextDecoder().decode(buffer), 'cd');
  fs.closeSync(readOnly);
  assert.throws(() => fs.readSync(readOnly, buffer), { code: 'EBADF' });

  const writable = fs.openSync('/data/item.txt', 'r+');
  assert.equal(fs.writeSync(writable, new TextEncoder().encode('XY'), 0, 2, 2), 2);
  fs.closeSync(writable);
  assert.equal(fs.readFileSync('/data/item.txt', 'utf8'), 'abXYef');
});

test('CJS VirtualFS metadata, watchers and callback APIs are deterministic', async () => {
  const fs = new VirtualFS();
  fs.mkdirSync('/data');
  fs.writeFileSync('/data/a.txt', 'a');
  fs.chmodSync('/data/a.txt', 0o400);
  assert.throws(() => fs.accessSync('/data/a.txt', 2), { code: 'EACCES' });
  fs.chownSync('/data/a.txt', 12, 34);
  assert.equal(fs.statSync('/data/a.txt').uid, 12);
  assert.equal(fs.statSync('/data/a.txt').gid, 34);
  fs.utimesSync('/data/a.txt', 100, 200);
  assert.equal(fs.statSync('/data/a.txt').mtimeMs, 200000);

  const events = [];
  const watcher = fs.watch('/data', { recursive: true }, (event, name) => events.push([event, name]));
  fs.writeFileSync('/data/b.txt', 'b');
  watcher.close();
  fs.writeFileSync('/data/c.txt', 'c');
  assert.deepEqual(events, [['change', 'b.txt']]);

  const exists = await new Promise(resolve => fs.exists('/data/a.txt', resolve));
  assert.equal(exists, true);
  assert.equal(await fs.promises.readFile('/data/a.txt', 'utf8'), 'a');
});

test('CJS VirtualFS rejects symlink loops and invalid snapshots', () => {
  const fs = new VirtualFS();
  fs.mkdirSync('/data');
  fs.symlinkSync('loop-b', '/data/loop-a');
  fs.symlinkSync('loop-a', '/data/loop-b');
  assert.throws(() => fs.readFileSync('/data/loop-a'), { code: 'ELOOP' });
  assert.throws(() => VirtualFS.fromSnapshot({ version: 3, dirs: [], files: {} }), /root directory/);
});

test('CJS VirtualFS validates file-size limits and snapshot contents', () => {
  for (const maxFileSize of [0, -1, 1.5, NaN, '4']) {
    assert.throws(() => new VirtualFS({ maxFileSize }), RangeError);
  }
  const source = new VirtualFS({ maxFileSize: 8 });
  source.mkdirSync('/data');
  source.writeFileSync('/data/item.bin', new Uint8Array([1, 2, 3, 4, 5]));
  const snapshot = JSON.parse(JSON.stringify(source.snapshot()));
  assert.throws(() => VirtualFS.fromSnapshot(snapshot, { maxFileSize: 4 }), /Snapshot file exceeds maxFileSize/);
  const restored = VirtualFS.fromSnapshot(snapshot, { maxFileSize: 5 });
  assert.deepEqual(Array.from(restored.readFileSync('/data/item.bin')), [1, 2, 3, 4, 5]);
  snapshot.files['/data/item.bin'] = [256];
  assert.throws(() => VirtualFS.fromSnapshot(snapshot), /Invalid snapshot file byte/);
});
