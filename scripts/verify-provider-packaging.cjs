'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const packPath = process.argv[2];
if (!packPath) throw new Error('Usage: node scripts/verify-provider-packaging.cjs <npm-pack-json>');
const parseNpmPackOutput = require('./lib/parse-npm-pack-output.cjs');
const rawPackOutput = fs.readFileSync(path.resolve(packPath), 'utf8');
const packOutput = parseNpmPackOutput(rawPackOutput);
const pack = Array.isArray(packOutput) ? packOutput[0] : packOutput;
if (!pack || !Array.isArray(pack.files)) throw new Error('npm pack output does not contain a files array');
const packed = new Map(pack.files.map(file => [file.path.replace(/\\/g, '/'), file]));

function requirePacked(relativePath) {
  const file = packed.get(relativePath);
  if (!file) throw new Error('Package tarball is missing required file: ' + relativePath);
  return file;
}
function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
}
function verifySha256(relativePath, expectedSize, expectedSha256) {
  const absolute = path.join(root, relativePath);
  if (!fs.existsSync(absolute)) throw new Error('Expected provider artifact is absent: ' + relativePath);
  const bytes = fs.readFileSync(absolute);
  if (bytes.length !== expectedSize) throw new Error('Provider artifact size mismatch: ' + relativePath);
  const digest = crypto.createHash('sha256').update(bytes).digest('hex');
  if (digest !== expectedSha256) throw new Error('Provider artifact SHA-256 mismatch: ' + relativePath);
  const packedFile = requirePacked(relativePath);
  if (packedFile.size !== bytes.length) throw new Error('Packed provider artifact size mismatch: ' + relativePath);
}

function verifyPackedBinary(relativePath) {
  const absolute = path.join(root, relativePath);
  if (!fs.existsSync(absolute)) throw new Error('Expected provider artifact is absent: ' + relativePath);
  const bytes = fs.readFileSync(absolute);
  // The manifest size/SHA identify the compressed WebRTC release archive. The
  // fetcher verifies that archive before extracting this native addon, so those
  // archive values must not be compared to the extracted .node file.
  const packedFile = requirePacked(relativePath);
  if (packedFile.size !== bytes.length) throw new Error('Packed provider artifact size mismatch: ' + relativePath);
}

const forbiddenStagingPrefixes = [
  'vendor/node_modules/@webqit/realdom/',
  'vendor/node_modules/@webqit/observer/',
  'vendor/node_modules/@webqit/util/'
];
for (const filePath of packed.keys()) {
  if (forbiddenStagingPrefixes.some(prefix => filePath.startsWith(prefix))) {
    throw new Error('Development-only RealDOM staging package leaked into the published tarball: ' + filePath);
  }
}
for (const filePath of packed.keys()) {
  if (filePath === 'vendor' || filePath.startsWith('vendor/')) {
    throw new Error('Development-only top-level vendor staging tree leaked into the published tarball: ' + filePath);
  }
}

for (const file of [
  'src/web/vendor/@webqit/realdom/src/index.js',
  'src/web/vendor/@webqit/realdom/LICENSE',
  'src/web/vendor/@webqit/realdom/UPSTREAM.json',
  'src/web/vendor/@webqit/realdom/CROSSJS-PATCHES.md',
  'src/web/vendor/@webqit/observer/LICENSE',
  'src/web/vendor/@webqit/observer/UPSTREAM.json',
  'src/web/vendor/@webqit/util/LICENSE',
  'src/web/vendor/@webqit/util/UPSTREAM.json',
  'src/node/canvas/binding.gyp',
  'src/node/canvas/src/init.cc',
  'src/node/canvas/LICENSE',
  'src/web/webrtc/NOTICE.md',
  'src/web/webrtc/upstream/LICENSE',
  'src/web/webrtc/upstream/package.json',
  'src/web/webgpu/node.mjs',
  'src/web/webgpu.js',
  'src/web/webgpu/LICENSE.dawn',
  'src/util/gpu/UPSTREAM.json',
  'src/util/licenses/gpujs-MIT.txt',
  'binaries/webgpu/manifest.json',
  'binaries/webrtc/manifest.json'
]) requirePacked(file);

const webgpu = readJson('binaries/webgpu/manifest.json');
const webrtc = readJson('binaries/webrtc/manifest.json');
const nodeMajor = Number(process.env.CROSSJS_NODE_VERSION || process.versions.node.split('.')[0]);
const fullQualification = process.env.CROSSJS_FULL_PACKAGE_QUALIFICATION === '1';

const dawnAssets = fullQualification
  ? webgpu.assets
  : webgpu.assets.filter(asset => asset.target === 'linux-x64');
if (!dawnAssets.length) throw new Error('WebGPU manifest does not declare the selected CI target');
for (const asset of dawnAssets) {
  verifySha256('binaries/webgpu/dist/' + asset.filename, asset.size, asset.sha256);
}

const webrtcAssets = fullQualification
  ? webrtc.assets
  : (nodeMajor >= 20 ? webrtc.assets.filter(asset => asset.target === 'linux-x64-glibc') : []);
if (nodeMajor >= 20 && !webrtcAssets.length) {
  throw new Error('WebRTC manifest does not declare the selected CI target');
}
for (const asset of webrtcAssets) {
  verifyPackedBinary('binaries/webrtc/' + asset.target + '/' + webrtc.module);
}

console.log('Provider package contents verified: ' + pack.files.length +
  ' files; ' + dawnAssets.length + ' Dawn target(s), ' + webrtcAssets.length +
  ' WebRTC target(s), RealDOM source and licenses are present.');
