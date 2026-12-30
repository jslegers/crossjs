'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const sourceRoot = path.join(root, 'src', 'web', 'webrtc', 'upstream', 'src');
const outputRoot = path.join(root, 'src', 'web', 'webrtc', 'vendor', 'dist');

function compile() {
  const binDirectory = process.env.PATH.split(path.delimiter).find(entry =>
    path.basename(entry) === '.bin' &&
    path.basename(path.dirname(entry)) === 'node_modules' &&
    fs.existsSync(path.join(path.dirname(entry), 'typescript', 'bin', 'tsc'))
  );
  if (!binDirectory) throw new Error('Unable to locate the pinned TypeScript build tools in PATH');
  const nodeModules = path.dirname(binDirectory);
  const compiler = path.join(nodeModules, 'typescript', 'bin', 'tsc');
  const files = [];
  function visit(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const filename = path.join(directory, entry.name);
      if (entry.isDirectory()) visit(filename);
      else if (entry.isFile() && filename.endsWith('.ts')) files.push(filename);
    }
  }
  visit(sourceRoot);
  const args = [
    compiler,
    '--target', 'ES2022',
    '--module', 'Node16',
    '--moduleResolution', 'Node16',
    '--moduleDetection', 'auto',
    '--rootDir', sourceRoot,
    '--outDir', outputRoot,
    '--typeRoots', path.join(nodeModules, '@types'),
    '--types', 'node',
    '--strict',
    '--useDefineForClassFields', 'false',
    '--skipLibCheck',
    '--noEmitOnError',
    '--sourceMap', 'false',
    '--declaration', 'false',
    ...files
  ];
  execFileSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
  for (const relative of ['index.js', 'native/load.js', 'native/target.js']) {
    if (!fs.existsSync(path.join(outputRoot, relative))) throw new Error('Missing compiled WebRTC module: ' + relative);
  }
  process.stdout.write('Compiled pinned @webrtc-node/webrtc source into ' + path.relative(root, outputRoot) + '\n');
}

if (process.argv.includes('--compile')) {
  compile();
} else {
  const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const args = [
    '--yes',
    '--package=typescript@7.1.2',
    '--package=@types/node@20.19.43',
    '--call',
    'node "' + __filename + '" --compile'
  ];
  execFileSync(command, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
}
