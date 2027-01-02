'use strict';
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const args = ['--yes', '--package', 'typescript@5.9.3', '--', 'tsc',
  '--noEmit', '--strict', '--target', 'ES2022',
  '--module', 'ESNext', '--moduleResolution', 'Bundler',
  '--lib', 'ES2022,DOM',
  path.join(root, 'conformance/earth/ecosystem-adapter-profiles.d.ts'),
  path.join(root, 'conformance/earth/ecosystem-adapter-profiles.mts')];
const result = spawnSync(command, args, { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' });
if (result.stdout) process.stdout.write(result.stdout);
if (result.stderr) process.stderr.write(result.stderr);
if (result.error) throw result.error;
if (result.status !== 0) process.exitCode = result.status || 1;
else process.stdout.write('Earth ecosystem adapter profile types: strict TypeScript check passed.\n');
