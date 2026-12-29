'use strict';
// Generates CommonJS adapters from maintained Node component sources.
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
  const source = file.startsWith('src/') ? file : deno + file;
  outputs[name] = `${header(source, 'Deno')}const __deno = require('./internal/deno-bootstrap.cjs');\n${registered}module.exports = __deno.load(${wrap(source)});\n`;
}
denoModule('util-mime', 'mime.ts');
denoModule('util-parse-args', 'parse-args/parse-args.js', {
  'ext:deno_node/internal/util/parse_args/utils.js': 'parse-args/utils.js'
});
denoModule('diagnostics-channel', 'src/node/diagnostics-channel.impl.js');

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
if (stale.length) { console.error('Stale Node component builds (run npm run generate): ' + stale.join(', ')); process.exit(1); }
