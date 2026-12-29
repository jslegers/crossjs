'use strict';
// Generates src/web/geometry.js from the unmodified node-canvas DOMMatrix source.
// `--check` fails instead of writing when the generated file is stale.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const source = 'src/node/vendor/node-canvas/lib/DOMMatrix.js';
let body = fs.readFileSync(path.join(root, source), 'utf8').replace(/\r\n/g, '\n');

function patch(search, replacement) {
  if (!body.includes(search)) throw new Error(`${source}: patch no longer applies: ${search}`);
  body = body.split(search).join(replacement);
}
patch("'use strict'\n", '');
// Browsers have no node:util.
patch("const util = require('util')", "const util = { inspect: { custom: Symbol.for('nodejs.util.inspect.custom') } }");
// Upstream drops the 3D flag on non-mutating calls, so toString() loses the z terms.
patch('newInstance(this._values).', 'newInstance(this._values, this._is2D).');
patch('function newInstance (values) {', 'function newInstance (values, is2D = true) {');
patch('instance._is2D = true', 'instance._is2D = is2D');
patch('module.exports = { DOMMatrix, DOMPoint }', 'export { DOMMatrix, DOMPoint };');

const output = `// GENERATED from ${source} by scripts/build-canvas.cjs. Do not edit.\n// Copyright the node-canvas authors. MIT license: see src/node/vendor/node-canvas/LICENSE.\n${body}`;
const target = path.join(root, 'src/web/geometry.js');
if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== output) {
  if (process.argv.includes('--check')) { console.error('Stale src/web/geometry.js (run npm run generate)'); process.exit(1); }
  fs.writeFileSync(target, output);
}
