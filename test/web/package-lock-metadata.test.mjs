import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { VirtualFS } = require('../../runtime.cjs');
const { PackageInstaller: CommonJSInstaller } = require('../../src/util/runtime/package-installer.cjs');
const { PackageInstaller: ESMInstaller } = await import('../../src/util/runtime/package-installer.mjs');

function makeTarball() {
  const content = Buffer.from(JSON.stringify({ name: 'lock-metadata-fixture', version: '1.2.3' }));
  const header = Buffer.alloc(512);
  header.write('package/package.json', 0);
  header.write(content.length.toString(8).padStart(11, '0') + '\0', 124);
  header[156] = 48;
  header.fill(0x20, 148, 156);
  let checksum = 0;
  for (const byte of header) checksum += byte;
  header.write(checksum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'ascii');
  const tar = Buffer.concat([header, content, Buffer.alloc((512 - content.length % 512) % 512), Buffer.alloc(1024)]);
  return gzipSync(tar);
}

const tarballUrl = 'https://registry.npmjs.org/lock-metadata-fixture/-/lock-metadata-fixture-1.2.3.tgz';

for (const [label, Installer] of [['CommonJS', CommonJSInstaller], ['ESM', ESMInstaller]]) {
  test(label + ' installer writes reusable SRI and resolved URL into package-lock.json', async () => {
    const compressed = makeTarball();
    const integrity = 'sha512-' + createHash('sha512').update(compressed).digest('base64');
    const fetch = async url => {
      if (url === 'https://registry.npmjs.org/lock-metadata-fixture') {
        return {
          ok: true,
          json: async () => ({
            'dist-tags': { latest: '1.2.3' },
            versions: {
              '1.2.3': {
                version: '1.2.3',
                dist: { tarball: tarballUrl, integrity }
              }
            }
          })
        };
      }
      if (url === tarballUrl) {
        return {
          ok: true,
          headers: { get: () => String(compressed.byteLength) },
          arrayBuffer: async () => compressed.buffer.slice(
            compressed.byteOffset,
            compressed.byteOffset + compressed.byteLength
          )
        };
      }
      throw new Error('Unexpected fetch URL: ' + url);
    };
    const fs = new VirtualFS();
    const installer = new Installer(fs, { fetch });
    const result = await installer.install('lock-metadata-fixture', '1.2.3');
    const lock = JSON.parse(fs.readFileSync('/package-lock.json', 'utf8'));
    const entry = lock.packages['node_modules/lock-metadata-fixture'];

    assert.equal(result.integrity, 'sha512');
    assert.equal(result.integrityMetadata, integrity);
    assert.equal(result.resolved, tarballUrl);
    assert.equal(entry.integrity, integrity);
    assert.equal(entry.resolved, tarballUrl);
  });
}
