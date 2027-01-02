'use strict';
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const args = ['--yes', '--package', 'typescript@5.9.3', '--', 'tsc',
  '--noEmit', '--strict', '--target', 'ES2022',
  '--module', 'ESNext', '--moduleResolution', 'Bundler',
  '--lib', 'ES2022,DOM,DOM.Iterable',
  path.join(root, 'conformance/earth/core-geodesy-contracts.d.ts'),
  path.join(root, 'conformance/earth/geometry-contracts.d.ts'),
  path.join(root, 'conformance/earth/ecosystem-interoperability-contracts.d.ts'),
  path.join(root, 'conformance/earth/scene-tile-transform-contracts.d.ts'),
  path.join(root, 'conformance/earth/implicit-tiling-contracts.d.ts'),
  path.join(root, 'conformance/earth/ogc-3d-tiles-metadata-contracts.d.ts'),
  path.join(root, 'conformance/earth/scene-terrain-contracts.d.ts'),
  path.join(root, 'conformance/earth/scene-tile-transform-contracts.mts'),
  path.join(root, 'conformance/earth/implicit-tiling-contracts.mts'),
  path.join(root, 'conformance/earth/ogc-3d-tiles-metadata-contracts.mts'),
  path.join(root, 'conformance/earth/scene-terrain-contracts.mts')];
const result = spawnSync(command, args, { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' });
if (result.stdout) process.stdout.write(result.stdout);
if (result.stderr) process.stderr.write(result.stderr);
if (result.error) throw result.error;
if (result.status !== 0) process.exitCode = result.status || 1;
else process.stdout.write('Earth scene and terrain contracts: strict TypeScript check passed.\n');
