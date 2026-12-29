'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { VirtualFS } = require('../../runtime.cjs');

test('RC14 VirtualFS validates descriptor access modes and exclusive create flags', () => {
  const fs = new VirtualFS();
  fs.writeFileSync('/file.txt', 'abc');
  const readOnly = fs.openSync('/file.txt', 'r');
  assert.throws(() => fs.writeSync(readOnly, 'x'), e => e.code === 'EBADF');
  fs.closeSync(readOnly);
  assert.throws(() => fs.openSync('/file.txt', 'wx'), e => e.code === 'EEXIST');
  const fd = fs.openSync('/file.txt', 'r+');
  assert.equal(fs.writeSync(fd, new TextEncoder().encode('Z'), 0, 1, 0), 1);
  assert.equal(fs.readFileSync('/file.txt', 'utf8'), 'Zbc');
  fs.closeSync(fd);
  assert.throws(() => fs.readSync(fd, new Uint8Array(1)), e => e.code === 'EBADF');
});

test('RC14 VirtualFS exposes directory handles and symlink Dirents', async () => {
  const fs = new VirtualFS();
  fs.mkdirSync('/dir'); fs.writeFileSync('/dir/a', 'a'); fs.symlinkSync('a', '/dir/link');
  assert.deepEqual(fs.readdirSync('/dir'), ['a', 'link']);
  const dir = fs.opendirSync('/dir');
  assert.equal(dir.readSync().name, 'a');
  assert.equal(dir.readSync().isSymbolicLink(), true);
  assert.equal(await dir.read(), null);
  await dir.close();
  await assert.rejects(dir.read(), e => e.code === 'ERR_DIR_CLOSED');
  const iterDir = fs.opendirSync('/dir');
  const names = [];
  for await (const entry of iterDir) names.push(entry.name);
  assert.deepEqual(names, ['a', 'link']);
});

test('RC14 VirtualFS tracks simulated ownership and timestamps across snapshots', () => {
  const fs = new VirtualFS();
  fs.writeFileSync('/file', 'x');
  const fd = fs.openSync('/file', 'r+');
  fs.fchownSync(fd, 1001, 1002);
  fs.fchmodSync(fd, 0o640);
  fs.futimesSync(fd, 100, 200);
  const stat = fs.statSync('/file');
  assert.equal(stat.uid, 1001); assert.equal(stat.gid, 1002);
  assert.equal(stat.mode & 0o777, 0o640);
  assert.equal(stat.atimeMs, 100000); assert.equal(stat.mtimeMs, 200000);
  const restored = VirtualFS.fromSnapshot(fs.snapshot());
  const after = restored.statSync('/file');
  assert.equal(after.uid, 1001); assert.equal(after.gid, 1002);
  assert.equal(after.atimeMs, 100000); assert.equal(after.mtimeMs, 200000);
});

test('RC14 VirtualFS statfs and async filesystem aliases', async () => {
  const fs = new VirtualFS();
  fs.mkdirSync('/d');
  assert.equal(fs.statfsSync('/d').bsize, 4096);
  fs.writeFileSync('/d/a', 'x');
  assert.equal(await fs.readlink('/d/a').catch(e => e.code), 'EINVAL');
  await fs.link('/d/a', '/d/b');
  assert.equal(fs.readFileSync('/d/b', 'utf8'), 'x');
  await fs.symlink('a', '/d/s');
  assert.equal(await fs.readlink('/d/s'), 'a');
});
