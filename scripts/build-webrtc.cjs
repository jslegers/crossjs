'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const sourceRoot = path.join(root, 'src', 'web', 'webrtc', 'upstream', 'src');
const outputRoot = path.join(root, 'src', 'web', 'webrtc', 'vendor', 'dist');

function compile() {
  const binDirectory = process.env.PATH.split(path.delimiter).find(entry =>
    path.basename(entry) === '.bin' && path.basename(path.dirname(entry)) === 'node_modules'
  );
  if (!binDirectory) throw new Error('Unable to locate the pinned TypeScript build tools in PATH');
  const nodeModules = path.dirname(binDirectory);
  const loadedTypeScript = require(require.resolve('typescript', { paths: [nodeModules] }));
  const ts = loadedTypeScript.default || loadedTypeScript;
  if (!ts.ScriptTarget || !ts.ModuleKind || !ts.ModuleResolutionKind) {
    throw new Error('The pinned TypeScript package does not expose the compiler API');
  }
  const files = [];
  function visit(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const filename = path.join(directory, entry.name);
      if (entry.isDirectory()) visit(filename);
      else if (entry.isFile() && filename.endsWith('.ts')) files.push(filename);
    }
  }
  visit(sourceRoot);
  const options = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.Node16,
    moduleResolution: ts.ModuleResolutionKind.Node16,
    rootDir: sourceRoot,
    outDir: outputRoot,
    typeRoots: [path.join(nodeModules, '@types')],
    types: ['node'],
    strict: true,
    useDefineForClassFields: false,
    skipLibCheck: true,
    noEmitOnError: true,
    sourceMap: false,
    declaration: false
  };
  const program = ts.createProgram(files, options);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  if (diagnostics.length) {
    process.stderr.write(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
      getCurrentDirectory: () => root,
      getCanonicalFileName: filename => filename,
      getNewLine: () => '\n'
    }));
    throw new Error('Pinned upstream WebRTC TypeScript source did not type-check');
  }
  const emitted = program.emit();
  if (emitted.emitSkipped) throw new Error('WebRTC TypeScript compilation was skipped');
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
