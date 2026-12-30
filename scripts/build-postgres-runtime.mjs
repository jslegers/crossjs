import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packageRoot = resolve(root, 'src/web/database/postgress/node_modules/pg-protocol');
const entryPoint = resolve(packageRoot, 'src/index.ts');
const outfile = resolve(packageRoot, 'dist/index.js');
if (!existsSync(outfile)) {
  mkdirSync(dirname(outfile), { recursive: true });
  const { build } = await import('esbuild');
  await build({ entryPoints: [entryPoint], outfile, bundle: true, platform: 'node', format: 'cjs', target: 'node18' });
}
