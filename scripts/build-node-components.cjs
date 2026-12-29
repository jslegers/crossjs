'use strict';
// Generates CommonJS modules in src/node from the unmodified sources in src/node/licenses.
// `--check` fails instead of writing when a generated file is stale.
const fs = require('fs'), path = require('path'), esbuild = require('esbuild');
const root = path.join(__dirname, '..');
const deno = 'src/node/internal/';
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const compile = file => esbuild.transformSync(read(file), { loader: file.endsWith('.ts') ? 'ts' : 'js', legalComments: 'none' }).code.trim();
const wrap = file => `function (__bootstrap) {\nreturn ${compile(file)}\n}`;
const header = (file, project) => `'use strict';\n// GENERATED from ${file} by scripts/build-node-components.cjs. Do not edit.\n// Copyright the ${project} authors. MIT license: see src/node/licenses.\n`;

const outputs = {};
function denoModule(name, file, dependencies = {}) {
  const registered = Object.entries(dependencies).map(([id, dep]) => `__deno.register('${id}', ${wrap(deno + dep)});\n`).join('');
  const source = file.startsWith('src/') ? file : deno + file;\n  outputs[name] = `${header(source, 'Deno')}const __deno = require('./internal/deno-bootstrap.cjs');\n${registered}module.exports = __deno.load(${wrap(source)});\n`;
}
denoModule('util-mime', 'internal/mime.ts');
denoModule('util-parse-args', 'internal/util/parse_args/parse_args.js', {
  'ext:deno_node/internal/util/parse_args/utils.js': 'internal/util/parse_args/utils.js'
});
denoModule('diagnostics-channel', 'diagnostics_channel.js');

const predicates = ['isBoolean', 'isNull', 'isNullOrUndefined', 'isNumber', 'isString', 'isUndefined', 'isRegExp', 'isObject', 'isDate', 'isError', 'isFunction', 'isPrimitive'];
const almostnode = 'src/node/internal/util-compat.ts';
const bundle = esbuild.buildSync({
  stdin: { contents: `export { ${['promisify', 'callbackify', 'inspect', 'stripVTControlCharacters', ...predicates].join(', ')} } from './${almostnode}';`, resolveDir: root },
  bundle: true, write: false, format: 'cjs', platform: 'neutral', legalComments: 'none'
}).outputFiles[0].text;
outputs['util-almostnode'] = header(almostnode, 'almostnode') + bundle;

const stale = [];
for (const [name, code] of Object.entries(outputs)) {
  const target = path.join(root, 'src/node', name + '.cjs');
  if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') === code) continue;
  if (process.argv.includes('--check')) stale.push(name);
  else fs.writeFileSync(target, code);
}
if (stale.length) { console.error('Stale vendor builds (run npm run vendor:build): ' + stale.join(', ')); process.exit(1); }
