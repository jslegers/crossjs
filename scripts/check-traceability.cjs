'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const map = require(path.join(root, 'conformance/api-test-map.json'));
const pkg = require(path.join(root, 'package.json'));
const errors = [];
const entries = Object.entries(map);
for (const [api, tests] of entries) {
  const slug = api.split('.').slice(1).join('-').replace(/[A-Z]/g, match => '-' + match.toLowerCase());
  const canonicalExport = './' + api.replace(/\\./g, '/');
  const hasExport = Object.keys(pkg.exports).some(name =>
    name === canonicalExport || name.endsWith('/' + slug) || name === api ||
    (api.startsWith('runtime.') && name === './runtime'));
  if (!hasExport) errors.push(api + ': no matching package export (or documented runtime API)');
  for (const test of tests) {
    if (!fs.existsSync(path.join(root, test))) errors.push(api + ': mapped test missing: ' + test);
  }
}
const result = {
  status: errors.length ? 'failed' : 'passed',
  mappedApis: entries.length,
  testFiles: [...new Set(entries.flatMap(([, tests]) => tests))].sort(),
  errors
};
const reports = path.join(root, 'reports');
fs.mkdirSync(reports, { recursive: true });
fs.writeFileSync(path.join(reports, 'api-test-traceability.json'), JSON.stringify(result, null, 2) + '\n');
const rows = entries.map(([api, tests]) => '| `' + api + '` | ' + tests.map(test => '`' + test + '`').join('<br>') + ' |');
const markdown = [
  '# API-to-test traceability', '',
  '**Status:** ' + (result.status === 'passed' ? 'PASS' : 'FAIL'), '',
  entries.length + ' public API areas mapped to ' + result.testFiles.length + ' test files.', '',
  '| API | Test files |', '|---|---|', ...rows, '',
  '## Issues', '',
  ...(errors.length ? errors.map((error, index) => (index + 1) + '. ' + error) : ['No missing exports or mapped test files found.']), ''
].join('\n');
fs.writeFileSync(path.join(reports, 'api-test-traceability.md'), markdown);
console.log('API-to-test traceability: ' + (errors.length ? 'FAIL' : 'PASS'));
console.log('  API areas mapped: ' + result.mappedApis);
console.log('  Unique test files: ' + result.testFiles.length);
if (errors.length) {
  console.error('Required actions:');
  errors.forEach((error, index) => console.error('  ' + (index + 1) + '. ' + error));
  process.exit(1);
}
console.log('  Markdown report: reports/api-test-traceability.md');
