'use strict';
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const args = [
  '--yes', '--package', 'typescript@5.9.3', '--', 'tsc',
  '--noEmit', '--strict', '--skipLibCheck', 'false',
  '--target', 'ES2022', '--module', 'ESNext',
  '--moduleResolution', 'Bundler',
  '--lib', 'ES2022,DOM,DOM.Iterable',
  path.join(root, 'conformance/earth/contracts.mts'),
  path.join(root, 'conformance/earth/tessellation-spatial-contracts.mts')
];
const result = spawnSync(command, args, {
  cwd: root,
  encoding: 'utf8',
  shell: process.platform === 'win32'
});
if (result.stdout) process.stdout.write(result.stdout);
if (result.stderr) process.stderr.write(result.stderr);
if (result.error) throw result.error;
if (result.status !== 0) process.exitCode = result.status || 1;
else console.log('Earth TypeScript contract drafts: PASS.');
