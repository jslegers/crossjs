import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTar, parseSRI, parseVersion, compareVersion, satisfiesVersion } from '../../src/util/runtime/package-installer.mjs';

function entry(name, content = '', type = '0') {
  const data = Buffer.from(content);
  const header = Buffer.alloc(512);
  header.write(name, 0, 100, 'utf8');
  header.write(data.length.toString(8).padStart(11, '0') + '\0', 124, 12, 'ascii');
  header[156] = type.charCodeAt(0);
  header.fill(0x20, 148, 156);
  let sum = 0;
  for (const byte of header) sum += byte;
  header.write(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii');
  return Buffer.concat([header, data, Buffer.alloc((512 - data.length % 512) % 512)]);
}

test('ESM installer parser rejects unsafe and duplicate archive entries', () => {
  assert.throws(() => parseTar(Buffer.concat([entry('package/../bad', 'x'), Buffer.alloc(1024)])), /Unsafe path/);
  assert.throws(() => parseTar(Buffer.concat([
    entry('package/a', '1'), entry('package/a', '2'), Buffer.alloc(1024)
  ])), /Duplicate file/);
});

test('ESM SRI and semver helpers expose the same edge behavior', () => {
  assert.deepEqual(parseSRI('sha256-AAAA sha512-BBBB'), [
    { algorithm: 'sha512', digest: 'BBBB' },
    { algorithm: 'sha256', digest: 'AAAA' }
  ]);
  assert.equal(parseVersion('v1.2.3'), null);
  assert.ok(compareVersion('2.0.0', '1.9.9') > 0);
  assert.equal(satisfiesVersion('1.8.0', '>=1.0.0 <2.0.0'), true);
  assert.equal(satisfiesVersion('3.0.0', '1.x || 2.x'), false);
  assert.equal(parseVersion('1.2.3-01'), null);
  assert.ok(compareVersion('1.0.0-alpha.2', '1.0.0-alpha.10') < 0);
  assert.ok(compareVersion('1.0.0-alpha', '1.0.0-alpha.1') < 0);
  assert.ok(compareVersion('1.0.0-2', '1.0.0-alpha') < 0);
  assert.equal(satisfiesVersion('1.2.3-beta.2', '*'), false);
  assert.equal(satisfiesVersion('1.2.3-beta.2', '^1.2.3'), false);
  assert.equal(satisfiesVersion('1.2.3-beta.2', '>=1.2.3-beta.1 <1.2.3'), true);
  assert.equal(satisfiesVersion('1.2.3-beta.2', '>=1.2.3-alpha.1 <2.0.0'), true);
});

function paxRecord(key, value) {
  const body = key + '=' + value + '\n';
  let length = Buffer.byteLength(body) + 2;
  for (;;) {
    const next = Buffer.byteLength(String(length)) + 1 + Buffer.byteLength(body);
    if (next === length) return Buffer.from(String(length) + ' ' + body);
    length = next;
  }
}


function setHeaderSize(entry, size) {
  entry.write(size.toString(8).padStart(11, '0') + '\0', 124, 12, 'ascii');
  entry.fill(0x20, 148, 156);
  let checksum = 0;
  for (const byte of entry.subarray(0, 512)) checksum += byte;
  entry.write(checksum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii');
  return entry;
}

test('ESM tar parser supports PAX paths, sizes and GNU long paths', () => {
  const paxPath = 'package/lib/' + 'nested/'.repeat(14) + 'entry.js';
  const gnuPath = 'package/tools/' + 'long-directory/'.repeat(8) + 'cli.js';
  const sizedPath = 'package/data/size-overridden.txt';
  const parsed = parseTar(Buffer.concat([
    entry('package/pax-header', paxRecord('path', paxPath), 'x'),
    entry('short.js', 'pax payload'),
    entry('package/gnu-long-name', gnuPath + '\0', 'L'),
    entry('short-cli', 'gnu payload'),
    entry('package/pax-size', Buffer.concat([paxRecord('path', sizedPath), paxRecord('size', '5')]), 'x'),
    setHeaderSize(entry('short-size', 'hello'), 1),
    Buffer.alloc(1024)
  ]));
  assert.deepEqual(parsed.map(item => item.path), [
    paxPath.slice('package/'.length),
    gnuPath.slice('package/'.length),
    sizedPath.slice('package/'.length)
  ]);
  assert.deepEqual(parsed.map(item => new TextDecoder().decode(item.bytes)), [
    'pax payload', 'gnu payload', 'hello'
  ]);
});

test('ESM tar parser rejects malformed PAX lengths and traversal paths', () => {
  assert.throws(() => parseTar(Buffer.concat([
    entry('package/pax-header', '8 path=x\n', 'x'),
    entry('short.js', 'x'),
    Buffer.alloc(1024)
  ])), /Invalid PAX record length/);
  assert.throws(() => parseTar(Buffer.concat([
    entry('package/pax-header', paxRecord('path', 'package/../escape.js'), 'x'),
    entry('short.js', 'x'),
    Buffer.alloc(1024)
  ])), /Unsafe path/);
});
