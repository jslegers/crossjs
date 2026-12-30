// Build the upstream CommonJS entry points into one browser ESM graph.
// Code splitting is intentional: full/light/minimal and extensions share the
// same reflection runtime instance, matching Node's CommonJS module cache.
import { build } from 'esbuild';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const upstream = path.join(root, 'src/util/protobufjs/upstream');
const outdir = path.join(root, 'src/util/protobufjs/browser');
const entryPoints = {
  full: path.join(upstream, 'index.js'),
  light: path.join(upstream, 'light.js'),
  minimal: path.join(upstream, 'minimal.js'),
  descriptor: path.join(upstream, 'ext/descriptor.js'),
  protojson: path.join(upstream, 'ext/protojson.js'),
  textformat: path.join(upstream, 'ext/textformat.js'),
  debug: path.join(upstream, 'ext/debug/index.js')
};
const browserFs = {
  name: 'protobufjs-browser-fs',
  setup(build) {
    build.onResolve({ filter: /^(node:)?fs$/ }, () => ({ path: 'fs', namespace: 'protobufjs-browser-fs' }));
    build.onLoad({ filter: /.*/, namespace: 'protobufjs-browser-fs' }, () => ({
      contents: 'module.exports = null;',
      loader: 'js'
    }));
  }
};

const result = await build({
  entryPoints,
  bundle: true,
  splitting: true,
  format: 'esm',
  platform: 'browser',
  target: ['es2020'],
  outdir,
  entryNames: '[name]',
  chunkNames: 'chunk-[hash]',
  outExtension: { '.js': '.mjs' },
  legalComments: 'inline',
  plugins: [browserFs],
  write: false,
  logLevel: 'silent'
});

const expected = new Map(result.outputFiles.map(file => [
  path.relative(root, file.path).split(path.sep).join('/'),
  file.text
]));
const current = await fs.readdir(outdir).catch(() => []);
const stale = [];
for (const [relative, content] of expected) {
  const target = path.join(root, relative);
  let existing = null;
  try { existing = await fs.readFile(target, 'utf8'); } catch (_) {}
  if (existing !== content) stale.push(relative);
}
for (const name of current) {
  if (!expected.has('src/util/protobufjs/browser/' + name)) stale.push('src/util/protobufjs/browser/' + name);
}
if (process.argv.includes('--check')) {
  if (stale.length) {
    console.error('Stale ProtobufJS browser bundles (run npm run build:protobufjs): ' + [...new Set(stale)].join(', '));
    process.exit(1);
  }
} else {
  await fs.mkdir(outdir, { recursive: true });
  for (const name of current) {
    const target = path.join(outdir, name);
    if (!expected.has('src/util/protobufjs/browser/' + name)) await fs.rm(target, { force: true });
  }
  for (const [relative, content] of expected) {
    const target = path.join(root, relative);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, content);
  }
}
