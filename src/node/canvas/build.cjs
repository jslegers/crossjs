'use strict';
// Compiles the internalized node-canvas native addon with node-gyp.
// `--prebuild` also copies the binary to prebuilds/<platform>-<arch>/.
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');

function findNodeGyp() {
  const npmRoot = process.env.npm_config_node_gyp;
  if (npmRoot && fs.existsSync(npmRoot)) return npmRoot;
  const prefix = path.dirname(path.dirname(process.execPath));
  const bundled = [prefix + '/lib', path.dirname(process.execPath)]
    .map(dir => path.join(dir, 'node_modules/npm/node_modules/node-gyp/bin/node-gyp.js'))
    .find(fs.existsSync);
  if (!bundled) throw new Error('node-gyp not found; run this through "npm run build:canvas"');
  return bundled;
}

const result = spawnSync(process.execPath, [findNodeGyp(), 'rebuild', '-j', 'max'], { cwd: __dirname, stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status || 1);
if (process.argv.includes('--prebuild')) {
  const target = path.join(__dirname, 'prebuilds', `${process.platform}-${process.arch}`);
  fs.mkdirSync(target, { recursive: true });
  fs.copyFileSync(path.join(__dirname, 'build/Release/canvas.node'), path.join(target, 'canvas.node'));
}
