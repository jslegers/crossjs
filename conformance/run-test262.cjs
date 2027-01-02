'use strict';
// Runs pinned Test262 directories against CrossJS implementations, not the engine's natives.
const fs = require('fs'), path = require('path'), vm = require('vm');
const { root, lock, suiteDir, walk, tally, write } = require('./common.cjs');
const { polyfillExitCode } = require('./test262/status.cjs');
// compatibility.json is the single source of truth for ECMAScript edition,
// normative clause, implementation module and Test262 directory/installation target.
const compatibility = require(path.join(root, 'compatibility.json'));
const FEATURES = compatibility.features
  .filter(feature => feature.domain === 'ecmascript' && feature.test262 && feature.module)
  .map(feature => ({
    id: feature.id,
    module: feature.module,
    file: path.basename(feature.module, '.cjs'),
    dir: feature.test262.directory,
    target: feature.test262.target,
    key: feature.test262.key
  }));
const suite = suiteDir('test262');
if (!suite) { write('test262', { status: 'not-run', reason: 'Pinned checkout missing: run npm run suites:fetch' }); console.error('test262: not run'); process.exit(1); }
const harness = new Map();
const include = n => { if (!harness.has(n)) harness.set(n, fs.readFileSync(path.join(suite, 'harness', n), 'utf8')); return harness.get(n); };

function implementation(feature, variant) {
  if (variant === 'native') return '';
  const file = variant === 'esm' ? feature.module.replace(/\.cjs$/, '.mjs') : feature.module;
  let src = fs.readFileSync(path.join(root, file), 'utf8');
  let dependencies = '';

  // Build shared Array utilities inside the test realm so polyfills use that
  // realm's intrinsics, matching the behavior of a real module dependency.
  if (['array-at', 'array-to-reversed', 'array-to-sorted', 'array-to-spliced', 'array-with'].includes(feature.file)) {
    // Use the layerless implementation directly. src/util/collections.cjs is a
    // compatibility shim that calls require(), which is unavailable in this VM.
    const collections = fs.readFileSync(path.join(root, 'src/shared/collections.cjs'), 'utf8').replace(/^'use strict';\n/, '');
    const array = fs.readFileSync(path.join(root, 'src/util/array.cjs'), 'utf8').replace(/^'use strict';\n/, '');
    dependencies = `
var __collectionsModule = { exports: {} };
(function (module, exports) {
'use strict';
${collections}
})(__collectionsModule, __collectionsModule.exports);
var __arrayModule = { exports: {} };
(function (module, exports, require) {
'use strict';
${array}
})(__arrayModule, __arrayModule.exports, function (specifier) {
  if (specifier === './collections.cjs') return __collectionsModule.exports;
  throw new Error('Unsupported Test262 dependency: ' + specifier);
});
var __crossjsArray = __arrayModule.exports;
`;
  }

  // Module code is always strict; keep that when evaluating it as a script.
  if (variant === 'esm') {
    src = src.replace(/^import ____array from '..\/util\/array\.mjs';\n/m, 'var ____array = __crossjsArray;\n');
    src = "'use strict';\n" + src
      .replace(/^export default module\.exports;$/m, 'var exports = module.exports;')
      .replace(/^export const \{.*$/m, '');
  } else {
    src = src.replace(/require\('..\/util\/array\.cjs'\)/g, '__crossjsArray');
    src = "'use strict';\n" + 'var exports={},module={exports:exports};\n' + src + '\nexports=module.exports;';
  }
  // Evaluated inside the test realm so thrown errors and intrinsics belong to that realm.
  return `${dependencies}\ndelete ${feature.target}.${feature.key};\n(function(){\n${src}\nexports.install(globalThis);\n})();`;
}
function realm(feature, variant, logs) {
  const context = vm.createContext({ print: m => logs.push(String(m)), setTimeout, structuredClone });
  vm.runInContext(implementation(feature, variant), context);
  context.$262 = {
    global: vm.runInContext('globalThis', context),
    createRealm: () => realm(feature, variant, logs).$262,
    evalScript: s => vm.runInContext(s, context),
    detachArrayBuffer: b => { structuredClone(b, { transfer: [b] }); },
    gc: () => { throw new Error('gc unsupported'); }
  };
  return context;
}
const list = (yaml, key) => {
  const inline = yaml.match(new RegExp('^' + key + ':\\s*\\[(.*?)\\]', 'm'));
  if (inline) return inline[1].split(',').map(s => s.trim()).filter(Boolean);
  const block = yaml.match(new RegExp('^' + key + ':\\s*\\n((?:\\s+- .*\\n?)+)', 'm'));
  return block ? block[1].split('\n').map(s => s.replace(/^\s*-\s*/, '').trim()).filter(Boolean) : [];
};
async function runOne(feature, variant, source, meta, strict) {
  const logs = [], raw = meta.flags.includes('raw');
  try {
    const context = realm(feature, variant, logs);
    if (!raw) {
      const names = ['assert.js', 'sta.js', ...meta.includes];
      if (meta.flags.includes('async')) names.push('doneprintHandle.js');
      for (const n of names) vm.runInContext(include(n), context, { filename: n });
    }
    vm.runInContext((strict ? '"use strict";\n' : '') + source, context, { timeout: 5000 });
    if (meta.negative) return 'expected ' + meta.negative + ' was not thrown';
    if (meta.flags.includes('async')) {
      for (let i = 0; i < 200 && !logs.some(l => l.startsWith('Test262:AsyncTest')); i++) await new Promise(r => setTimeout(r, 5));
      if (!logs.includes('Test262:AsyncTestComplete')) return logs.join(' | ') || 'async test never completed';
    }
    return null;
  } catch (e) {
    const name = e && e.constructor && e.constructor.name;
    if (meta.negative && name === meta.negative) return null;
    return `${name}: ${e && e.message}`;
  }
}
(async () => {
  const results = [];
  for (const variant of ['native', 'esm', 'cjs']) for (const feature of FEATURES) {
    for (const file of walk(path.join(suite, 'test', feature.dir), f => f.endsWith('.js') && !f.includes('_FIXTURE'))) {
      const source = fs.readFileSync(file, 'utf8');
      const yaml = (source.match(/\/\*---([\s\S]*?)---\*\//) || [, ''])[1].replace(/\r/g, '');
      const flags = list(yaml, 'flags');
      const meta = { flags, includes: list(yaml, 'includes'), negative: /^negative:/m.test(yaml) ? (yaml.match(/type:\s*(\w+)/) || [])[1] : null };
      const base = { variant, feature: feature.id, test: path.relative(suite, file) };
      // These Test262 cases require Resizable ArrayBuffer, which Node 18 does
      // not implement. The Array.prototype.at polyfill cannot emulate the
      // host ArrayBuffer resize operation, so report them as unsupported rather
      // than as failures in both module formats.
      if (
        feature.id === 'es.array.at' &&
        typeof ArrayBuffer.prototype.resize !== 'function' &&
        ['coerced-index-resize.js', 'typed-array-resizable-buffer.js'].includes(path.basename(file))
      ) {
        results.push({ ...base, status: 'skipped', reason: 'Resizable ArrayBuffer is not supported by this Node runtime' });
        continue;
      }
      if (flags.includes('module')) { results.push({ ...base, status: 'skipped', reason: 'module goal unsupported by runner' }); continue; }
      const modes = flags.includes('onlyStrict') ? [true] : flags.includes('noStrict') || flags.includes('raw') ? [false] : [false, true];
      let error = null;
      for (const strict of modes) { error = await runOne(feature, variant, source, meta, strict); if (error) { error = (strict ? '[strict] ' : '') + error; break; } }
      results.push(error ? { ...base, status: 'failed', reason: error.slice(0, 300) } : { ...base, status: 'passed' });
    }
  }
  const pick = v => results.filter(r => r.variant === v);
  const summary = { native: tally(pick('native')), esm: tally(pick('esm')), cjs: tally(pick('cjs')) };
  const byFeature = {};
  for (const f of FEATURES) byFeature[f.id] = { native: tally(pick('native').filter(r => r.feature === f.id)), esm: tally(pick('esm').filter(r => r.feature === f.id)), cjs: tally(pick('cjs').filter(r => r.feature === f.id)) };
  const bad = polyfillExitCode(summary) !== 0;
  write('test262', { status: bad ? 'failed' : summary.esm.skipped || summary.cjs.skipped ? 'partial' : 'passed', commit: lock.test262.commit, directories: FEATURES.map(f => f.dir), summary, byFeature, results });
  console.log('test262', JSON.stringify(summary));
  if (bad) process.exitCode = 1;
})();
