'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { createWriteStream } = require('node:fs');
const { Readable, Transform } = require('node:stream');
const { pipeline } = require('node:stream/promises');

const manifest = require('../binaries/webgpu/manifest.json');
const outputDirectory = path.join(__dirname, '..', 'binaries', 'webgpu', 'dist');

async function digestFile(filename) {
  const hash = createHash('sha256');
  let size = 0;
  for await (const chunk of fs.createReadStream(filename)) {
    size += chunk.length;
    hash.update(chunk);
  }
  return { size, sha256: hash.digest('hex') };
}

async function isValid(filename, asset) {
  if (!fs.existsSync(filename)) return false;
  const actual = await digestFile(filename);
  return actual.size === asset.size && actual.sha256 === asset.sha256;
}

async function fetchAsset(asset) {
  const destination = path.join(outputDirectory, asset.filename);
  if (await isValid(destination, asset)) {
    process.stdout.write('Verified Dawn binary: ' + asset.target + '\n');
    return;
  }

  fs.mkdirSync(outputDirectory, { recursive: true });
  const temporary = destination + '.download-' + process.pid;
  try {
    const url = 'https://github.com/dawn-gpu/node-webgpu/releases/download/v' + manifest.version + '/' + asset.filename;
    const response = await fetch(url, { signal: AbortSignal.timeout(180000) });
    if (!response.ok || !response.body) {
      throw new Error('Dawn download failed for ' + asset.target + ': HTTP ' + response.status);
    }

    const hash = createHash('sha256');
    let size = 0;
    const verifier = new Transform({
      transform(chunk, encoding, callback) {
        size += chunk.length;
        hash.update(chunk);
        callback(null, chunk);
      }
    });
    await pipeline(Readable.fromWeb(response.body), verifier, createWriteStream(temporary, { flags: 'wx' }));
    const actualDigest = hash.digest('hex');
    if (size !== asset.size || actualDigest !== asset.sha256) {
      throw new Error('Dawn integrity check failed for ' + asset.target +
        ' (expected ' + asset.size + ' bytes / ' + asset.sha256 +
        ', received ' + size + ' bytes / ' + actualDigest + ')');
    }
    fs.rmSync(destination, { force: true });
    fs.renameSync(temporary, destination);
    process.stdout.write('Downloaded and verified Dawn binary: ' + asset.target + '\n');
  } catch (error) {
    try { fs.rmSync(temporary, { force: true }); } catch {}
    throw error;
  }
}

async function main() {
  if (typeof fetch !== 'function' || typeof Readable.fromWeb !== 'function') {
    throw new Error('Dawn packaging requires Node.js 18.17 or newer with built-in fetch support');
  }
  const targetArg = process.argv.find(argument => argument.startsWith('--target='));
  const target = targetArg ? targetArg.slice('--target='.length) : null;
  const assets = target ? manifest.assets.filter(asset => asset.target === target) : manifest.assets;
  if (target && assets.length === 0) {
    throw new Error('Unknown Dawn target ' + target + '. Supported targets: ' + manifest.assets.map(asset => asset.target).join(', '));
  }
  for (const asset of assets) await fetchAsset(asset);
}

main().catch(error => {
  process.stderr.write((error && error.stack) || String(error));
  process.stderr.write('\n');
  process.exitCode = 1;
});
