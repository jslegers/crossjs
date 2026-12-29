'use strict';
const fs = require('node:fs');
const path = require('node:path');
const reports = path.join(__dirname, '..', 'reports');
const nodes = [18, 20, 22, 24];
function read(file) {
  try { return JSON.parse(fs.readFileSync(path.join(reports, file), 'utf8')); }
  catch { return null; }
}
function status(value) {
  if (value === 'passed' || value === 'success' || value === 'measured') return 'PASS';
  if (value === 'failed' || value === 'blocked' || value === 'error') return 'FAIL';
  return 'NOT RUN';
}
function coverage(node) {
  const report = read('coverage/node-' + node + '/coverage-summary.json');
  const total = report && report.total;
  if (!total) return null;
  return ['lines', 'functions', 'branches'].map(key =>
    Number.isFinite(total[key]?.pct) ? total[key].pct.toFixed(1) + '%' : '—');
}
const api = read('api-accuracy.json');
const trace = read('api-test-traceability.json');
const rows = [
  '# CrossJS quality report', '',
  'Generated: ' + new Date().toISOString(), '',
  'This report separates automated consistency checks, executed tests and measured coverage. A passing inventory check is not a claim of standards conformance.', '',
  '## API quality', '',
  '| Check | Result | Details |',
  '|---|---|---|',
  '| Public API accuracy | ' + status(api?.status) + ' | ' + (api?.publicJSDocEntries ?? '—') + ' JSDoc entries; ' + (api?.registeredFeatures ?? '—') + ' registered features; ' + (api?.packageExports ?? '—') + ' package exports |',
  '| API-to-test traceability | ' + status(trace?.status) + ' | ' + (trace?.mappedApis ?? '—') + ' APIs mapped to ' + (trace?.testFiles?.length ?? '—') + ' test files |',
  '', '## Node.js matrix', '',
  '| Node | Regression | ESM/CJS parity | Test262 | Lines | Functions | Branches |',
  '|---:|---|---|---|---:|---:|---:|'
];
const blockers = [];
if (!api || api.status !== 'passed') blockers.push('API accuracy check is missing or failed.');
if (!trace || trace.status !== 'passed') blockers.push('API-to-test traceability check is missing or failed.');
for (const node of nodes) {
  const regression = read('node-regression-node' + node + '.json');
  const parity = read('node-parity-node' + node + '.json');
  const test262 = read('test262-node' + node + '.json');
  const cov = coverage(node);
  const state = item => status(item?.status);
  rows.push('| ' + node + ' | ' + state(regression) + ' | ' + state(parity) + ' | ' + state(test262) + ' | ' + (cov?.[0] || '—') + ' | ' + (cov?.[1] || '—') + ' | ' + (cov?.[2] || '—') + ' |');
  for (const [label, item] of [['regression', regression], ['ESM/CJS parity', parity], ['Test262', test262]]) {
    if (!item || item.status !== 'passed') blockers.push('Node ' + node + ' ' + label + ' report is missing or not passing.');
  }
  if (!cov) blockers.push('Node ' + node + ' coverage report is missing.');
}
rows.push('', '## How to read these results', '',
  '- **PASS** means the corresponding check completed successfully.',
  '- **NOT RUN** means no report was produced; it is not a pass.',
  '- Coverage measures execution of the reported source set; it does not prove behavioral correctness.',
  '- Test262 and WPT results apply only to tests and environments actually executed.',
  '', '## Items requiring attention', '');
rows.push(...(blockers.length ? blockers.map(item => '- ' + item) : ['No missing or failing reports were detected by this summary.']));
rows.push('');
const markdown = rows.join('\n');
fs.mkdirSync(reports, { recursive: true });
fs.writeFileSync(path.join(reports, 'quality-summary.md'), markdown);
console.log('CrossJS quality report');
console.log('  API accuracy:          ' + status(api?.status));
console.log('  API test traceability: ' + status(trace?.status));
for (const node of nodes) console.log('  Node ' + node + ': coverage ' + (coverage(node)?.join(' / ') || 'NOT RUN'));
console.log('  Missing/failing reports: ' + blockers.length);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown);
console.log('  Markdown: reports/quality-summary.md');
