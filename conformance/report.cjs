'use strict';
const fs = require('fs'), path = require('path');
const { out, lock } = require('./common.cjs');
const thresholds = require('./thresholds.json');
const browsers = thresholds.requiredBrowsers;
const categories = ['node-regression', 'node-parity', 'test262', ...browsers.map(b => 'wpt-' + b), ...browsers.map(b => 'playwright-' + b)].map(name => {
  const file = path.join(out, name + '.json');
  const r = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { status: 'not-run', reason: 'No result file' };
  let counts = null;
  if (r.status !== 'not-run') {
    if (name === 'test262') counts = ['esm', 'cjs'].reduce((a, v) => { for (const k in (r.summary?.[v] || {})) a[k] = (a[k] || 0) + r.summary[v][k]; return a; }, {});
    else if (name.startsWith('wpt-')) counts = r.summary?.crossjs || null;
    else counts = r.summary || { total: r.total, passed: r.passed, failed: r.failed, skipped: r.skipped };
  }
  return { name, status: r.status, counts, reason: r.reason || null, node: r.node || null, browserVersion: r.browserVersion || null,
    unexecutedFiles: r.unexecutedFiles ? r.unexecutedFiles.length : 0, harnessErrors: r.harnessErrors ?? null };
});
for (const major of [18, 20, 22, 24]) {
  for (const stem of ['node-regression', 'node-parity']) {
    const file = path.join(out, stem + '-node' + major + '.json');
    const r = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { status: 'not-run', reason: 'No result file' };
    categories.push({ name: stem + '-node' + major, status: r.status, counts: { total: r.total, passed: r.passed, failed: r.failed, skipped: r.skipped }, reason: r.reason || null, node: r.node || null });
  }
}
const test262Path = path.join(out, 'test262.json');
const test262Result = fs.existsSync(test262Path) ? JSON.parse(fs.readFileSync(test262Path, 'utf8')) : { status: 'not-run', byFeature: {} };
const test262ByFeature = test262Result.byFeature || {};
const apiIds = thresholds.apis;
const perApi = {};
for (const api of apiIds) {
  perApi[api] = {};
  for (const browser of browsers) {
    const rpath = path.join(out, 'wpt-' + browser + '.json');
    const r = fs.existsSync(rpath) ? JSON.parse(fs.readFileSync(rpath, 'utf8')) : { status: 'not-run' };
    const stats = r.byArea?.[api]?.crossjs || null;
    const rate = stats && stats.total > 0 ? stats.passed / stats.total : null;
    perApi[api][browser] = { status: r.status === 'not-run' || !stats || !stats.total ? 'not-run' : stats.failed ? 'failed' : 'executed',
      total: stats?.total ?? null, passed: stats?.passed ?? null, failed: stats?.failed ?? null, skipped: stats?.skipped ?? null,
      passRate: rate, browserVersion: r.browserVersion || null, harnessErrors: r.harnessErrors ?? null };
  }
}
const blockers = [];
for (const api of apiIds) for (const browser of browsers) {
  const x = perApi[api][browser];
  if (x.status !== 'executed') blockers.push(`${api}/${browser}: WPT not run or no subtests reported`);
  else {
    if (x.failed > thresholds.maximumFailedTests) blockers.push(`${api}/${browser}: ${x.failed} failed WPT subtests`);
    if (x.passRate < thresholds.minimumPassRate) blockers.push(`${api}/${browser}: pass rate ${(x.passRate * 100).toFixed(2)}% is below ${(thresholds.minimumPassRate * 100).toFixed(2)}%`);
    if ((x.harnessErrors || 0) > thresholds.maximumHarnessErrors) blockers.push(`${api}/${browser}: harness errors exceed threshold`);
  }
}
for (const browser of browsers) {
  const p = path.join(out, 'wpt-' + browser + '.json');
  const r = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : { status: 'not-run' };
  if (r.status === 'not-run') blockers.push(`${browser}: pinned WPT runner not executed`);
  if ((r.unexecutedFiles || 0) > 0) blockers.push(`${browser}: ${r.unexecutedFiles} WPT files are outside the current *.any.js runner`);
}
for (const major of [18, 20, 22, 24]) for (const stem of ['node-regression', 'node-parity']) {
  const category = categories.find(c => c.name === stem + '-node' + major);
  if (!category || category.status !== 'passed') blockers.push('Node ' + major + ' ' + stem + ' suite has not passed');
}
const fullConformance = blockers.length === 0;
const performancePath = path.join(out, 'performance-report.json');
const performanceReport = fs.existsSync(performancePath) ? JSON.parse(fs.readFileSync(performancePath, 'utf8')) : null;
const data = { version: require('../package.json').version, generatedAt: new Date().toISOString(), fullConformance, test262ByFeature, performanceReport,
  releaseGate: { status: fullConformance ? 'passed' : 'blocked', thresholds, blockers },
  suites: { test262: lock.test262.commit, wpt: lock.wpt.commit }, categories, perApi };
const rows = categories.map(c => { const n = c.counts || {}; return `| ${c.name} | ${c.status} | ${n.total ?? '-'} | ${n.passed ?? '-'} | ${n.failed ?? '-'} | ${n.skipped ?? '-'} | ${c.reason || ''} |`; });
const test262Rows = Object.entries(test262ByFeature).map(([api, v]) => `| ${api} | ${v.esm?.total ?? '-'} | ${v.esm?.passed ?? '-'} | ${v.esm?.failed ?? '-'} | ${v.cjs?.total ?? '-'} | ${v.cjs?.passed ?? '-'} | ${v.cjs?.failed ?? '-'} |`);
const apiRows = apiIds.flatMap(api => browsers.map(browser => { const x = perApi[api][browser]; return `| ${api} | ${browser} | ${x.status} | ${x.total ?? '-'} | ${x.passed ?? '-'} | ${x.failed ?? '-'} | ${x.passRate === null ? '—' : (x.passRate * 100).toFixed(2) + '%'} |`; }));
const performanceRows = (performanceReport?.comparisons || []).map(p => '| ' + p.runtime + ' | ' + p.feature + ' | ' + (p.native ?? '—') + ' | ' + (p.polyfill ?? '—') + ' | ' + (p.native > 0 && Number.isFinite(p.polyfill) ? (p.polyfill / p.native * 100).toFixed(1) + '%' : '—') + ' |');\nconst md = [`# CrossJS ${data.version} conformance report`, '', `**Full conformance: ${fullConformance ? 'YES' : 'NO'}**`, `**Release gate: ${data.releaseGate.status.toUpperCase()}**`, '', `Generated ${data.generatedAt}.`, '', 'Node runtime matrix: Node 18, 20, 22 and 24; browser matrix: ' + browsers.join(', ') + '.', '', 'Pinned Test262: `' + lock.test262.commit + '`; WPT: `' + lock.wpt.commit + '`.', '', '## Local test categories', '', '| Category | Status | Tests | Pass | Fail | Skip | Reason |', '|---|---|---:|---:|---:|---:|---|', ...rows, '', '## Test262 per-feature results', '', '| Feature | ESM total | ESM pass | ESM fail | CJS total | CJS pass | CJS fail |', '|---|---:|---:|---:|---:|---:|---:|', ...(test262Rows.length ? test262Rows : ['| — | — | — | — | — | — | — |']), '', '## Official WPT per-API/per-browser results', '', `Release thresholds: ${(thresholds.minimumPassRate * 100).toFixed(0)}% minimum pass rate; zero failures; zero harness errors; all required browsers.`, '', '| API | Browser | Status | Tests | Pass | Fail | Pass rate |', '|---|---|---|---:|---:|---:|---:|', ...apiRows, '', '## Native vs polyfill performance', '', '| Runtime | Feature | Native µs/op | Polyfill µs/op | Polyfill/native |', '|---|---|---:|---:|---:|', ...(performanceRows.length ? performanceRows : ['| — | No paired benchmark artifacts available | — | — | — |']), '', '## Release blockers', '', ...blockers.map(b => '- ' + b), '', 'WPT pass rates are null when suites did not execute; local regression tests are not substituted for WPT results.', ''].join('\n');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'conformance-report.json'), JSON.stringify(data, null, 2) + '\n');
fs.writeFileSync(path.join(out, 'conformance-report.md'), md);
console.log(md);
if (process.argv.includes('--gate') && !fullConformance) process.exit(1);
