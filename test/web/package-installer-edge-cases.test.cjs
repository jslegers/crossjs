'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  parseTar, parseSRI, parseVersion, compareVersion, satisfiesVersion
} = require('../../src/util/runtime/package-installer.cjs');

function tarEntry(name, body = Buffer.alloc(0), type = '0') {
  const data = Buffer.from(body);
  const header = Buffer.alloc(512);
  header.write(name, 0, 100, 'utf8');
  header.write(data.length.toString(8).padStart(11, '0') + '\0', 124, 12, 'ascii');
  header[156] = type.charCodeAt(0);
  header.fill(0x20, 148, 156);
  let checksum = 0;
  for (const byte of header) checksum += byte;
  header.write(checksum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii');
  const padding = Buffer.alloc((512 - (data.length % 512)) % 512);
  return Buffer.concat([header, data, padding]);
}

function archive(...entries) {
  return Buffer.concat([...entries, Buffer.alloc(1024)]);
}

test('tar parser accepts regular files, directories and prefixed paths', () => {
  const directory = tarEntry('package/lib/', Buffer.alloc(0), '5');
  const file = tarEntry('index.js', 'module.exports = 1;');
  file.write('package/lib/', 345, 155, 'utf8');
  // Recalculate the checksum after adding the ustar prefix.
  file.fill(0x20, 148, 156);
  let checksum = 0;
  for (const byte of file.subarray(0, 512)) checksum += byte;
  file.write(checksum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii');
  const parsed = parseTar(archive(directory, file));
  assert.deepEqual(parsed.map(entry => entry.path), ['lib/index.js']);
  assert.equal(new TextDecoder().decode(parsed[0].bytes), 'module.exports = 1;');
});

test('tar parser rejects invalid input, truncated data and malformed numeric fields', () => {
  assert.throws(() => parseTar(new ArrayBuffer(8)), /Uint8Array/);
  const truncated = tarEntry('package/a.txt', 'abc').subarray(0, 513);
  assert.throws(() => parseTar(truncated), /Truncated/);

  const malformed = tarEntry('package/a.txt', 'x');
  malformed.write('not-octal\0\0', 124, 12, 'ascii');
  malformed.fill(0x20, 148, 156);
  let checksum = 0;
  for (const byte of malformed.subarray(0, 512)) checksum += byte;
  malformed.write(checksum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii');
  assert.throws(() => parseTar(archive(malformed)), /numeric field/);
});

test('tar parser rejects traversal, absolute paths, duplicate names and links', () => {
  assert.throws(() => parseTar(archive(tarEntry('package/../escape', 'x'))), /Unsafe path/);
  assert.throws(() => parseTar(archive(tarEntry('/etc/passwd', 'x'))), /Unsafe path/);
  assert.throws(() => parseTar(archive(
    tarEntry('package/same.txt', 'a'),
    tarEntry('package/same.txt', 'b')
  )), /Duplicate file/);
  assert.throws(() => parseTar(archive(tarEntry('package/link', '', '2'))), /Unsupported tar entry/);
});

test('SRI parser filters unsupported tokens and prefers the strongest digest', () => {
  assert.deepEqual(parseSRI(''), []);
  assert.deepEqual(parseSRI('md5-AAAA sha256-AAAA sha512-BBBB?tag=1'), [
    { algorithm: 'sha512', digest: 'BBBB' },
    { algorithm: 'sha256', digest: 'AAAA' }
  ]);
});

test('semantic version parser handles invalid, build and prerelease versions', () => {
  assert.equal(parseVersion('1.2'), null);
  assert.equal(parseVersion('01.2.3'), null);
  assert.deepEqual(parseVersion('1.2.3-beta.2+build.7'), {
    a: 1, b: 2, c: 3, pre: 'beta.2'
  });
  assert.equal(compareVersion('not-a-version', '1.0.0') !== compareVersion('not-a-version', '1.0.0'), true);
  assert.equal(compareVersion('1.0.0', '1.0.0'), 0);
  assert.ok(compareVersion('1.0.0', '1.0.0-rc.1') > 0);
  assert.ok(compareVersion('1.0.0-beta.10', '1.0.0-beta.2') > 0);
  assert.equal(parseVersion('1.2.3-01'), null);
  assert.ok(compareVersion('1.0.0-alpha.2', '1.0.0-alpha.10') < 0);
  assert.ok(compareVersion('1.0.0-alpha', '1.0.0-alpha.1') < 0);
  assert.ok(compareVersion('1.0.0-2', '1.0.0-alpha') < 0);
  assert.equal(satisfiesVersion('1.2.3-beta.2', '*'), false);
  assert.equal(satisfiesVersion('1.2.3-beta.2', '^1.2.3'), false);
  assert.equal(satisfiesVersion('1.2.3-beta.2', '>=1.2.3-beta.1 <1.2.3'), true);
  assert.equal(satisfiesVersion('1.2.3-beta.2', '>=1.2.3-alpha.1 <2.0.0'), true);
  assert.equal(satisfiesVersion('1.2.3-beta.2', '>=1.2.3-alpha.1 <2.0.0 || >=2.0.0'), true);
});

test('semver ranges cover wildcards, OR, hyphen, comparators and prereleases', () => {
  assert.equal(satisfiesVersion('1.4.2', '*'), true);
  assert.equal(satisfiesVersion('1.4.2', '1.x'), true);
  assert.equal(satisfiesVersion('2.4.2', '1.x || 2.x'), true);
  assert.equal(satisfiesVersion('1.5.0', '1.2.0 - 1.6.0'), true);
  assert.equal(satisfiesVersion('1.5.0', '>=1.2.0 <2.0.0'), true);
  assert.equal(satisfiesVersion('2.0.0', '<2.0.0'), false);
  assert.equal(satisfiesVersion('1.0.0-beta.1', '^1.0.0'), false);
  assert.equal(satisfiesVersion('not-semver', '*'), false);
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

test('tar parser supports PAX paths, PAX sizes and GNU long-name records', () => {
  const paxPath = 'package/lib/' + 'nested/'.repeat(14) + 'entry.js';
  const pax = tarEntry('package/pax-header', paxRecord('path', paxPath), 'x');
  const gnuPath = 'package/tools/' + 'long-directory/'.repeat(8) + 'cli.js';
  const gnu = tarEntry('package/gnu-long-name', gnuPath + '\0', 'L');
  const sizedPath = 'package/data/size-overridden.txt';
  const sizedPax = tarEntry('package/pax-size', Buffer.concat([paxRecord('path', sizedPath), paxRecord('size', '5')]), 'x');
  const sizedFile = setHeaderSize(tarEntry('short-size', 'hello'), 1);
  const parsed = parseTar(archive(
    pax, tarEntry('short.js', 'pax payload'),
    gnu, tarEntry('short-cli', 'gnu payload'),
    sizedPax, sizedFile
  ));
  assert.deepEqual(parsed.map(entry => entry.path), [
    paxPath.slice('package/'.length),
    gnuPath.slice('package/'.length),
    sizedPath.slice('package/'.length)
  ]);
  assert.deepEqual(parsed.map(entry => new TextDecoder().decode(entry.bytes)), [
    'pax payload', 'gnu payload', 'hello'
  ]);
});

test('tar parser validates PAX records and still rejects unsafe extended paths', () => {
  assert.throws(() => parseTar(archive(
    tarEntry('package/pax-header', '8 path=x\n', 'x'),
    tarEntry('short.js', 'x')
  )), /Invalid PAX record length/);
  assert.throws(() => parseTar(archive(
    tarEntry('package/pax-header', paxRecord('path', 'package/../escape.js'), 'x'),
    tarEntry('short.js', 'x')
  )), /Unsafe path/);
});
