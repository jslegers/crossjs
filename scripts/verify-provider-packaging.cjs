'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const packPath = process.argv[2];
if (!packPath) throw new Error('Usage: node scripts/verify-provider-packaging.cjs <npm-pack-json>');
const packOutput = JSON.parse(fs.readFileSync(path.resolve(packPath), 'utf8'));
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

for (const file of [
  'src/web/vendor/@webqit/realdom/src/index.js',
  'src/web/vendor/@webqit/realdom/LICENSE',
  'src/web/vendor/@webqit/realdom/UPSTREAM.json',
  'src/web/vendor/@webqit/observer/LICENSE',
  'src/web/vendor/@webqit/observer/UPSTREAM.json',
  'src/web/vendor/@webqit/util/LICENSE',
  'src/web/vendor/@webqit/util/UPSTREAM.json',
  'binaries/webgpu/manifest.json',
  'binaries/webrtc/manifest.json'
]) requirePacked(file);

const webgpu = readJson('binaries/webgpu/manifest.json');
const dawn = webgpu.assets.find(asset => asset.target === 'linux-x64');
if (!dawn) throw new Error('WebGPU manifest does not declare the linux-x64 CI target');
verifySha256('binaries/webgpu/dist/' + dawn.filename, dawn.size, dawn.sha256);

const nodeMajor = Number(process.env.CROSSJS_NODE_VERSION || process.versions.node.split('.')[0]);
if (nodeMajor >= 20) {
  const webrtc = readJson('binaries/webrtc/manifest.json');
  const asset = webrtc.assets.find(item => item.target === 'linux-x64-glibc');
  if (!asset) throw new Error('WebRTC manifest does not declare the linux-x64-glibc CI target');
  const relativePath = 'binaries/webrtc/linux-x64-glibc/' + webrtc.module;
  const local = path.join(root, relativePath);
  if (!fs.existsSync(local) || fs.statSync(local).size === 0) {
    throw new Error('Expected WebRTC native provider artifact is absent or empty: ' + relativePath);
  }
  const packedFile = requirePacked(relativePath);
  if (packedFile.size !== fs.statSync(local).size) {
    throw new Error('Packed WebRTC native provider size does not match local artifact: ' + relativePath);
  }
}

console.log('Provider package contents verified: ' + pack.files.length + ' files; RealDOM source/licenses and host native provider artifacts are present.');
