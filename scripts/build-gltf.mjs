// Build the internalized Cesium glTF entry point for CommonJS and ESM.
import { build } from 'esbuild';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const upstream = path.join(root, 'src/util/io/gltf/upstream');
const entry = path.join(upstream, 'index.js');
const corePath = path.join(root, 'src/util/io/gltf/core.js');
const aliasCore = {
  name: 'crossjs-gltf-core',
  setup(build) {
    build.onResolve({ filter: /^@cesium\\/core$/ }, () => ({ path: corePath }));
  }
};

const common = {
  entryPoints: [entry],
  bundle: true,
  legalComments: 'inline',
  plugins: [aliasCore],
  write: false,
  logLevel: 'silent'
};
const [cjs, esm] = await Promise.all([
  build({ ...common, format: 'cjs', platform: 'node', target: ['node18'], outfile: path.join(root, 'src/util/io/gltf/index.cjs') }),
  build({ ...common, format: 'esm', platform: 'neutral', target: ['es2020'], outfile: path.join(root, 'src/util/io/gltf/index.mjs') })
]);
const expected = new Map([...cjs.outputFiles, ...esm.outputFiles].map(file => [
  path.relative(root, file.path).split(path.sep).join('/'),
  file.text
]));
const stale = [];
for (const [relative, content] of expected) {
  let existing = null;
  try { existing = await fs.readFile(path.join(root, relative), 'utf8'); } catch (_) {}
  if (existing !== content) stale.push(relative);
}
if (process.argv.includes('--check')) {
  if (stale.length) {
    console.error('Stale glTF bundles (run npm run build:gltf): ' + stale.join(', '));
    process.exit(1);
  }
} else {
  for (const [relative, content] of expected) {
    const target = path.join(root, relative);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, content);
  }
}
