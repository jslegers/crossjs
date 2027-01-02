'use strict';

const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const args = [
  '--yes',
  '--package',
  'typescript@5.9.3',
  '--',
  'tsc',
  '--noEmit',
  '--strict',
  '--skipLibCheck',
  '--target',
  'ES2022',
  '--module',
  'NodeNext',
  '--moduleResolution',
  'NodeNext',
  '--lib',
  'ES2022,DOM,DOM.Iterable',
  path.join(root, 'conformance/typescript-contracts/root.mts'),
  path.join(root, 'conformance/typescript-contracts/root.cts')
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
else console.log('Root TypeScript import/require declarations: PASS (TypeScript 5.9.3, NodeNext).');
