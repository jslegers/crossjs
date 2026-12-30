'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { gunzipSync } = require('node:zlib');

const manifest = require('../binaries/webrtc/manifest.json');
const outputRoot = path.join(__dirname, '..', 'binaries', 'webrtc');

function detectTarget() {
  let libc = null;
  if (process.platform === 'linux') {
    if (process.report?.getReport?.().header?.glibcVersionRuntime) libc = 'glibc';
    else {
      const arch = process.arch === 'arm64' ? 'aarch64' : process.arch === 'x64' ? 'x86_64' : process.arch;
      if ([`/lib/ld-musl-${arch}.so.1`, `/usr/lib/ld-musl-${arch}.so.1`, '/etc/alpine-release'].some(fs.existsSync)) libc = 'musl';
    }
  }
  return [process.platform, process.arch, libc].filter(Boolean).join('-');
}

function extractAddon(archive) {
  const tar = gunzipSync(archive);
  let offset = 0;
  while (offset + 512 <= tar.length) {
    const header = tar.subarray(offset, offset + 512);
    if (header.every(byte => byte === 0)) break;
    const name = header.toString('utf8', 0, 100).replace(/\0.*$/, '');
    const prefix = header.toString('utf8', 345, 500).replace(/\0.*$/, '');
    const fullName = prefix ? prefix + '/' + name : name;
    const sizeText = header.toString('ascii', 124, 136).replace(/\0.*$/, '').trim();
    const size = sizeText ? Number.parseInt(sizeText, 8) : 0;
    const type = header[156];
    const start = offset + 512;
    if ((type === 0 || type === 48) && path.posix.basename(fullName) === manifest.module) {
      const addon = tar.subarray(start, start + size);
      if (addon.length !== size || size === 0) throw new Error('Malformed WebRTC addon archive entry');
      return addon;
    }
    offset = start + Math.ceil(size / 512) * 512;
  }
  throw new Error('WebRTC release archive does not contain ' + manifest.module);
}

async function fetchAsset(asset) {
  const destination = path.join(outputRoot, asset.target, manifest.module);
  if (fs.existsSync(destination)) {
    const existing = fs.readFileSync(destination);
    const digest = createHash('sha256').update(existing).digest('hex');
    if (digest === asset.binarySha256) return;
  }
  const url = 'https://github.com/webrtc-node/webrtc/releases/download/' + manifest.tag + '/' + asset.filename;
  const response = await fetch(url, { signal: AbortSignal.timeout(180000) });
  if (!response.ok) throw new Error('WebRTC binary download failed for ' + asset.target + ': HTTP ' + response.status);
  const archive = Buffer.from(await response.arrayBuffer());
  const digest = createHash('sha256').update(archive).digest('hex');
  if (archive.length !== asset.size || digest !== asset.sha256) {
    throw new Error('WebRTC archive integrity check failed for ' + asset.target);
  }
  const addon = extractAddon(archive);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  const temporary = destination + '.download-' + process.pid;
  try {
    fs.writeFileSync(temporary, addon, { flag: 'wx' });
    fs.renameSync(temporary, destination);
  } catch (error) {
    fs.rmSync(temporary, { force: true });
    throw error;
  }
  process.stdout.write('Downloaded and verified WebRTC native binary: ' + asset.target + '\n');
}

async function main() {
  if (typeof fetch !== 'function' || typeof AbortSignal.timeout !== 'function') {
    throw new Error('WebRTC binary packaging requires Node.js 18.17 or newer');
  }
  const arg = process.argv.find(value => value.startsWith('--target='));
  const target = arg ? arg.slice('--target='.length) : null;
  const assets = target === 'all' || !target ? manifest.assets : manifest.assets.filter(asset => asset.target === target);
  if (target && target !== 'all' && assets.length === 0) {
    throw new Error('Unknown WebRTC target ' + target + '; supported: ' + manifest.assets.map(asset => asset.target).join(', '));
  }
  for (const asset of assets) await fetchAsset(asset);
}

main().catch(error => {
  process.stderr.write((error && error.stack) || String(error));
  process.stderr.write('\n');
  process.exitCode = 1;
});
