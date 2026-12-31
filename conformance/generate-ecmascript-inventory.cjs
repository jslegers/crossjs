'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const registry = JSON.parse(fs.readFileSync(path.join(root, 'compatibility.json'), 'utf8'));
const output = path.join(root, 'docs', 'ECMASCRIPT-COMPATIBILITY.md');
const tick = String.fromCharCode(96);
const features = registry.features.filter(feature => feature.domain === 'ecmascript').sort((a, b) => a.id.localeCompare(b.id));
const cell = value => String(value ?? '—').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const link = (url, label) => url ? '[' + label + '](' + url + ')' : '—';
const rows = features.map(feature => {
  const editions = Array.isArray(feature.edition) ? feature.edition.join(', ') : '—';
  const module = feature.module ? tick + feature.module + tick : '—';
  const test = feature.test262 ? tick + feature.test262.directory + tick : 'Not mapped';
  return '| ' + tick + cell(feature.id) + tick + ' | ' + cell(editions) + ' | ' + cell(feature.status) + ' | ' + link(feature.spec, (feature.spec || '').includes('tc39.es/ecma262') ? 'ECMA-262' : 'Upstream reference') + ' | ' + module + ' | ' + test + ' |';
});
const count = status => features.filter(feature => feature.status === status).length;
const groups = [
  ['Language syntax and grammar', 'P0', 'Parser/engine capability; cannot generally be supplied by a library polyfill. Track separately from built-in polyfills.'],
  ['Object and Reflect', 'P0', 'Foundational reflection, property descriptors, object creation, integrity levels, and proxy-related built-ins.'],
  ['Function and global operations', 'P0', 'Call/bind/construct semantics, globalThis, eval-related host behavior, and abstract-operation-dependent APIs.'],
  ['Array and indexed collections', 'P0', 'Array constructors and prototype methods, species, iterators, sparse arrays, and generic method semantics.'],
  ['TypedArray, ArrayBuffer, DataView', 'P0', 'Binary data model, typed-array constructors/methods, species, resizable/growable buffers, and transfer operations.'],
  ['Map, Set, WeakMap, WeakSet', 'P0', 'Collection constructors, iteration, weak-key semantics, and newer set-composition methods.'],
  ['String, RegExp, Unicode', 'P0', 'String methods, regexp protocol hooks, Unicode escapes/properties, well-formed strings, and symbol integration.'],
  ['Number, Math, BigInt', 'P1', 'Numeric predicates/constants, mathematical functions, BigInt operations, and exact coercion/rounding behavior.'],
  ['Promise and asynchronous iteration', 'P0', 'Promise constructor/combinators, species, job ordering, async functions, and async iterator protocols.'],
  ['Date, JSON, Symbol', 'P1', 'Date algorithms, JSON serialization/parse edge cases, symbols and well-known symbol protocols.'],
  ['Intl', 'P1', 'ECMA-402 locale-sensitive formatting, collation, segmentation, plural rules, and newer Intl APIs.'],
  ['Recent edition additions (ES2021+)', 'P1', 'Audit every yearly addition and proposal that has reached the standard; distinguish shipped language syntax from polyfillable built-ins.']
];
const lines = [
  '# ECMAScript compatibility inventory', '',
  '> Generated from compatibility.json by node conformance/generate-ecmascript-inventory.cjs. This is a living implementation inventory, not a claim that the entire ECMAScript specification has been exhaustively enumerated.', '',
  '## Registered CrossJS ECMAScript features', '',
  '| Feature | Edition | Registry status | Normative reference | Focused implementation | Test262 directory |',
  '|---|---|---|---|---|---|', ...rows, '',
  '### Registry totals', '',
  '| Status | Features |', '|---|---:|',
  '| Implemented (implementation exists; not a blanket conformance claim) | ' + count('implemented') + ' |',
  '| Partial (deliberately limited surface) | ' + count('partial') + ' |',
  '| Planned | ' + count('planned') + ' |',
  '| **Total registered** | **' + features.length + '** |', '',
  'The optional es.core-js entry is an aggregate, realm-global fallback bundle. It is not equivalent to individually maintained, tree-shakeable CrossJS modules and does not upgrade the status of other entries.', '',
  '## Specification areas requiring systematic inventory', '',
  'The following domains are the initial audit worklist. “Not individually tracked” means the current compatibility registry has no sufficiently granular feature record; it does not prove that the behavior is absent from the host engine or the optional core-js bundle.', '',
  '| Specification area | Initial priority | Audit scope |', '|---|---|---|',
  ...groups.map(([name, priority, scope]) => '| ' + name + ' | ' + priority + ' | ' + scope + ' |'), '',
  '## Prioritization policy', '',
  '- **P0 — foundational:** high-frequency built-ins and semantics on which many applications and other polyfills depend; correctness bugs can affect broad code paths.',
  '- **P1 — broad modern compatibility:** standardized additions with meaningful ecosystem adoption, plus language/library areas that frequently cause cross-runtime differences.',
  '- **P2 — specialized compatibility:** less common APIs, locale/host-sensitive behavior, and expensive features whose implementation requires substantial external data or engine support.',
  '- **Not polyfillable:** syntax, parsing, execution semantics, and host capabilities that require engine/runtime changes must be reported as runtime requirements, not represented as successful polyfills.', '',
  'Priorities are for audit and implementation sequencing, not a statement that every feature in a domain is missing.', '',
  '## Conformance evidence and known limitations', '',
  '- conformance/run-test262.cjs derives its feature directories from compatibility.json; only entries with both module and test262 metadata are executed against the current focused implementation.',
  '- The runner compares native, ESM, and CommonJS variants. Its current harness does not support Test262 module-goal tests and has explicit skips for unsupported runtime capabilities. A green run is therefore evidence for the selected mapped subset, not full Test262 conformance.',
  '- Every feature should have focused unit tests, native differential tests where a native reference exists, and Test262 mapping for applicable normative behavior.',
  '- Browser testing must use real Chromium, Firefox, WebKit, and Edge engines where available. Node matrix results must be recorded per supported major version; native feature presence is not behavioral conformance.',
  '- Test262 results should be reported by feature, module format, runtime, pass/fail/skip counts, and pinned upstream commit. Skips must remain visible and must not be silently counted as passes.',
  '- compatibility.json remains the canonical feature metadata source. Generated documentation and runtime feature registries must be regenerated and checked in CI after metadata changes.', '',
  '## Contribution workflow', '',
  '1. Identify the exact normative clause and edition in ECMA-262 (or ECMA-402 for Intl).',
  '2. Add a granular feature record to compatibility.json; avoid broad “classic” buckets for new work.',
  '3. Implement the CommonJS module, generate the ESM counterpart, and preserve selective imports/tree-shaking.',
  '4. Add focused tests and map the relevant Test262 directory (or document why the feature cannot be tested by Test262).',
  '5. Run native differential tests and the Node/browser runtime matrix; record unsupported capabilities as skips with reasons.',
  '6. Regenerate docs and feature metadata, then run npm run test:generated, npm run test:test262, npm run test:browser, and the applicable runtime suites.', ''
];
const content = lines.join('\n');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(output) || fs.readFileSync(output, 'utf8') !== content) {
    console.error('ECMAScript inventory is stale. Run npm run docs.');
    process.exit(1);
  }
} else {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, content);
}
