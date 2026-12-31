'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const registry = JSON.parse(fs.readFileSync(path.join(root, 'compatibility.json'), 'utf8'));
const inventory = JSON.parse(fs.readFileSync(path.join(__dirname, 'web-platform-inventory.json'), 'utf8'));
const lock = JSON.parse(fs.readFileSync(path.join(__dirname, 'suites.lock.json'), 'utf8'));
const thresholds = JSON.parse(fs.readFileSync(path.join(__dirname, 'thresholds.json'), 'utf8'));
const output = path.join(root, 'docs', 'WEB-PLATFORM-COMPATIBILITY.md');
const tick = String.fromCharCode(96);
const features = new Map(registry.features.filter(x => x.domain === 'web').map(x => [x.id, x]));
const ids = new Set();
const priorities = new Set(['P0', 'P1', 'P2']);
for (const item of inventory.features) {
  if (ids.has(item.id)) throw new Error('Duplicate Web Platform inventory feature: ' + item.id);
  ids.add(item.id);
  const feature = features.get(item.id);
  if (!feature) throw new Error('Web Platform inventory references unknown/non-Web feature: ' + item.id);
  if (!priorities.has(item.priority)) throw new Error('Invalid priority for ' + item.id + ': ' + item.priority);
  if (typeof item.spec !== 'string' || !/^https:\/\//.test(item.spec)) throw new Error('Missing normative specification URL: ' + item.id);
  if (!Array.isArray(item.wpt) || !item.wpt.length) throw new Error('Missing WPT mapping: ' + item.id);
  for (const dir of item.wpt) {
    const covered = lock.wpt.sparse.some(parent => dir === parent || dir.startsWith(parent.replace(/\/$/, '') + '/'));
    if (!covered) throw new Error('WPT path is not included in pinned sparse checkout: ' + item.id + ' -> ' + dir);
  }
}
for (const id of thresholds.apis) {
  if (!ids.has(id)) throw new Error('Release threshold API is missing from Web Platform inventory: ' + id);
}
const cell = value => String(value ?? '—').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const rows = inventory.features.map(item => {
  const feature = features.get(item.id);
  return '| ' + tick + cell(item.id) + tick + ' | ' + item.priority + ' | ' + cell(feature.status) + ' | ' +
    '[' + cell(item.spec) + '](' + item.spec + ') | ' + item.wpt.map(x => tick + cell(x) + tick).join(', ') + ' |';
});
const count = status => inventory.features.filter(item => features.get(item.id).status === status).length;
const lines = [
  '# Web Platform compatibility inventory', '',
  '> Generated from conformance/web-platform-inventory.json and compatibility.json. A mapped WPT suite is a test target, not evidence of passing conformance.', '',
  '## Foundational Web APIs', '',
  '| Feature | Priority | Registry status | Normative specification | Pinned WPT path |',
  '|---|---|---|---|---|', ...rows, '',
  '## Current inventory totals', '',
  '| Status | Features |', '|---|---:|',
  '| Implemented (implementation exists; not a blanket conformance claim) | ' + count('implemented') + ' |',
  '| Partial (deliberately limited surface) | ' + count('partial') + ' |',
  '| Planned | ' + count('planned') + ' |',
  '| **Total inventoried** | **' + inventory.features.length + '** |', '',
  '## Priority policy', '',
  '- **P0 — foundational:** cancellation, networking, streams and URL processing; these are widely used and form dependencies for other APIs.',
  '- **P1 — broad modern compatibility:** binary data, forms, encoding and structured cloning.',
  '- **P2 — specialized compatibility:** APIs with narrower adoption or significant host-specific dependencies.', '',
  'Priorities determine audit order, not implementation status or conformance level.', '',
  '## Conformance policy', '',
  '- compatibility.json remains authoritative for implementation status and runtime feature metadata.',
  '- This inventory is authoritative for normative Web Platform references, WPT paths and audit priority.',
  '- WPT suites are pinned by conformance/suites.lock.json. Only actually executed tests may contribute evidence.',
  '- Native and CrossJS-fallback results must be reported separately. A native pass does not establish fallback conformance.',
  '- Skips, unsupported WPT globals, harness errors and unexecuted files remain visible; they are never counted as passing.',
  '- API status stays partial until behavioral coverage supports a stronger claim. Host-native delegation is documented separately from CrossJS-owned fallback behavior.', '',
  '## Implementation sequence', '',
  '1. Validate the WPT harness and its native-versus-fallback isolation.',
  '2. Establish baseline results for each inventoried API in Chromium, Firefox, WebKit and Edge.',
  '3. Fix the highest-impact behavioral gaps, starting with Abort, Streams, Fetch and URL.',
  '4. Expand Blob/File, FormData, Text Encoding and structured-clone behavior against their normative tests.',
  '5. Regenerate this document and compatibility reports whenever canonical metadata changes.', ''
];
const content = lines.join('\\n');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(output) || fs.readFileSync(output, 'utf8') !== content) {
    console.error('Web Platform inventory is stale. Run npm run docs.');
    process.exit(1);
  }
} else {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, content);
}
