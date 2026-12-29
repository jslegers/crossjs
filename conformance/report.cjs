'use strict';
const fs = require('fs'), path = require('path');
const { out, lock } = require('./common.cjs');
const thresholds = require('./thresholds.json');
const browsers = thresholds.requiredBrowsers;
const categories = [];
function read(file, fallback = null) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { return fallback; }
}
for (const browser of browsers) {
  for (const stem of ['wpt-', 'playwright-']) {
    const name = stem + browser, r = read(path.join(out, name + '.json'), { status: 'not-run', reason: 'No result file' });
    const counts = stem === 'wpt-' ? (r.summary?.crossjs || null) : (r.summary || null);
    categories.push({ name, status: r.status, counts, reason: r.reason || null, browserVersion: r.browserVersion || null,
      unexecutedFiles: r.unexecutedFiles?.length || 0, harnessErrors: r.harnessErrors ?? null });
  }
}
const test262ByNode = {};
for (const major of [18, 20, 22, 24]) {
  for (const stem of ['node-regression', 'node-parity']) {
    const r = read(path.join(out, stem + '-node' + major + '.json'), { status: 'not-run', reason: 'No result file' });
    categories.push({ name: stem + '-node' + major, status: r.status,
      counts: { total: r.total ?? null, passed: r.passed ?? null, failed: r.failed ?? null, skipped: r.skipped ?? null },
      reason: r.reason || null, node: r.node || 'Node ' + major });
  }
  const test262 = read(path.join(out, 'test262-node' + major + '.json'), { status: 'not-run', reason: 'No per-version Test262 result' });
  const testCounts = ['esm', 'cjs'].reduce((a, v) => { for (const k in (test262.summary?.[v] || {})) a[k] = (a[k] || 0) + test262.summary[v][k]; return a; }, {});
  categories.push({ name: 'test262-node' + major, status: test262.status, counts: testCounts, reason: test262.reason || null, node: test262.node || 'Node ' + major });
  test262ByNode[major] = test262.byFeature || {};
  const coverage = read(path.join(out, 'coverage', 'node-' + major, 'coverage-summary.json'));
  categories.push({ name: 'code-coverage-node' + major, status: coverage ? 'measured' : 'not-run',
    counts: coverage?.total ? Object.fromEntries(['lines','statements','functions','branches'].map(k => [k, coverage.total[k]?.pct ?? null])) : null,
    reason: coverage ? null : 'No c8 coverage-summary.json', node: 'Node ' + major });
  const featureReport = read(path.join(out, 'compatibility-node' + major + '.json'));
  categories.push({ name: 'feature-completeness-node' + major, status: featureReport ? 'measured' : 'not-run',
    counts: featureReport ? { probed: Object.keys(featureReport.features || {}).length,
      available: Object.values(featureReport.features || {}).filter(Boolean).length,
      implemented: featureReport.featureInventory?.filter(x => x.implementationStatus === 'implemented').length || 0,
      partial: featureReport.featureInventory?.filter(x => x.implementationStatus === 'partial').length || 0,
      planned: featureReport.featureInventory?.filter(x => x.implementationStatus === 'planned').length || 0 } : null,
    reason: featureReport ? null : 'No Node feature report', node: 'Node ' + major });
}
const apiIds = thresholds.apis, perApi = {};
for (const api of apiIds) {
  perApi[api] = {};
  for (const browser of browsers) {
    const r = read(path.join(out, 'wpt-' + browser + '.json'), { status: 'not-run' });
    const stats = r.byArea?.[api]?.crossjs || null;
    const rate = stats && stats.total > 0 ? stats.passed / stats.total : null;
    perApi[api][browser] = { status: r.status === 'not-run' || !stats || !stats.total ? 'not-run' : stats.failed ? 'failed' : 'executed',
      total: stats?.total ?? null, passed: stats?.passed ?? null, failed: stats?.failed ?? null, skipped: stats?.skipped ?? null,
      passRate: rate, browserVersion: r.browserVersion || null, harnessErrors: r.harnessErrors ?? null };
  }
}
const blockers = [];
for (const major of [18,20,22,24]) for (const stem of ['node-regression','node-parity','test262','code-coverage','feature-completeness']) {
  const c = categories.find(x => x.name === stem + '-node' + major);
  const expected = stem === 'code-coverage' || stem === 'feature-completeness' ? 'measured' : 'passed';
  if (!c || c.status !== expected) blockers.push('Node ' + major + ' ' + stem + ' report missing or failed');
}
for (const browser of browsers) {
  const smoke = categories.find(x => x.name === 'playwright-' + browser);
  if (!smoke || smoke.status !== 'passed') blockers.push(browser + ': browser smoke/import suite missing or failed');
  const browserFeature = read(path.join(out, 'browser-features-' + browser + '.json'));
  if (!browserFeature?.moduleCoverage || browserFeature.moduleCoverage.total === 0) blockers.push(browser + ': module import coverage report missing');
  if (!(performanceReport?.artifacts || []).some(x => x.browser === browser)) blockers.push(browser + ': performance report missing');
  const wpt = read(path.join(out, 'wpt-' + browser + '.json'), { status: 'not-run' });
  if (wpt.status === 'not-run') blockers.push(browser + ': WPT not run');
  for (const api of apiIds) {
    const x = perApi[api][browser];
    if (x.status !== 'executed') blockers.push(api + '/' + browser + ': WPT not run or no subtests reported');
    else if (x.failed > thresholds.maximumFailedTests || x.passRate < thresholds.minimumPassRate || (x.harnessErrors || 0) > thresholds.maximumHarnessErrors)
      blockers.push(api + '/' + browser + ': WPT thresholds not met');
  }
}
const performanceReport = read(path.join(out, 'performance-report.json'));
const data = { version: require('../package.json').version, generatedAt: new Date().toISOString(),
  fullConformance: blockers.length === 0, test262ByNode, performanceReport,
  releaseGate: { status: blockers.length ? 'blocked' : 'passed', thresholds, blockers },
  suites: { test262: lock.test262.commit, wpt: lock.wpt.commit }, categories, perApi };
const rows = categories.map(c => { const n = c.counts || {}; return '| ' + c.name + ' | ' + c.status + ' | ' + (n.total ?? '—') + ' | ' + (n.passed ?? '—') + ' | ' + (n.failed ?? '—') + ' | ' + (n.skipped ?? '—') + ' | ' + (c.reason || '') + ' |'; });
const nodeFeatureRows = [18,20,22,24].flatMap(n => {
  const f = read(path.join(out, 'compatibility-node' + n + '.json'));
  return (f?.featureInventory || []).map(x => '| Node ' + n + ' | ' + x.id + ' | ' + x.implementationStatus + ' | ' + (x.runtimeAvailable == null ? '—' : x.runtimeAvailable ? 'yes' : 'no') + ' |');
});
const coverageRows = [18,20,22,24].map(n => { const c = categories.find(x => x.name === 'code-coverage-node' + n), v = c?.counts || {}; return '| ' + n + ' | ' + (v.lines ?? '—') + '% | ' + (v.functions ?? '—') + '% | ' + (v.branches ?? '—') + '% | ' + (v.statements ?? '—') + '% |'; });
const test262Rows = [18,20,22,24].flatMap(n => Object.entries(test262ByNode[n]).map(([feature,v]) =>
  '| ' + n + ' | ' + feature + ' | ' + (v.esm?.total ?? '—') + ' | ' + (v.esm?.passed ?? '—') + ' | ' + (v.esm?.failed ?? '—') + ' | ' + (v.cjs?.total ?? '—') + ' | ' + (v.cjs?.passed ?? '—') + ' | ' + (v.cjs?.failed ?? '—') + ' |'));
const apiRows = apiIds.flatMap(api => browsers.map(browser => { const x = perApi[api][browser]; return '| ' + api + ' | ' + browser + ' | ' + x.status + ' | ' + (x.total ?? '—') + ' | ' + (x.passed ?? '—') + ' | ' + (x.failed ?? '—') + ' | ' + (x.passRate == null ? '—' : (x.passRate * 100).toFixed(2) + '%') + ' |'; }));
const browserFeatureRows = browsers.map(browser => {
  const r = read(path.join(out, 'browser-features-' + browser + '.json'));
  return r ? '| ' + browser + ' | ' + r.browserVersion + ' | ' + (r.featureCompleteness?.length || 0) + ' | ' + (r.featureCompleteness?.filter(x => x.implementationStatus === 'implemented').length || 0) + ' | ' + (r.featureCompleteness?.filter(x => x.implementationStatus === 'partial').length || 0) + ' | ' + (r.codeCoverage?.status || 'not-run') + ' | ' + (r.codeCoverage?.percent == null ? '—' : r.codeCoverage.percent.toFixed(2) + '%') + ' |' : '| ' + browser + ' | — | — | — | — | not-run | — |';
});
const nodePerfRows = (performanceReport?.artifacts || []).filter(a => a.node).flatMap(a => (a.benches || []).map(b => '| ' + a.node + ' | ' + b.name + ' | ' + (b.perOpUs ?? '—') + ' | ' + (b.totalMs ?? '—') + ' |'));\nconst browserPerfRows = (performanceReport?.artifacts || []).filter(a => a.browser).flatMap(a => (a.benches || []).map(b => '| ' + a.browser + ' | ' + b.name + ' | ' + (b.perOpUs ?? '—') + ' | ' + (b.totalMs ?? '—') + ' |'));
const pairedRows = (performanceReport?.comparisons || []).map(p => '| ' + p.runtime + ' | ' + p.feature + ' | ' + (p.native ?? '—') + ' | ' + (p.polyfill ?? '—') + ' | ' + (p.native > 0 && Number.isFinite(p.polyfill) ? (p.polyfill / p.native * 100).toFixed(1) + '%' : '—') + ' |');
const md = [
  '# CrossJS ' + data.version + ' conformance report', '',
  '**Full conformance: ' + (data.fullConformance ? 'YES' : 'NO') + '**',
  '**Release gate: ' + data.releaseGate.status.toUpperCase() + '**', '',
  'Generated ' + data.generatedAt + '.', '',
  'Node matrix: 18, 20, 22, 24. Browser matrix: ' + browsers.join(', ') + '.', '',
  '## Per-environment test, feature and coverage status', '',
  '| Environment | Status | Tests | Pass | Fail | Skip | Notes |',
  '|---|---|---:|---:|---:|---:|---|', ...rows, '',
  '## Node code coverage', '',
  '| Node | Lines | Functions | Branches | Statements |',
  '|---|---:|---:|---:|---:|', ...coverageRows, '',
  '## Node feature completeness inventory', '', '| Node | Feature | Manifest status | Runtime available |', '|---|---|---|---|', ...(nodeFeatureRows.length ? nodeFeatureRows : ['| — | — | — | — |']), '', '## Test262 feature results by Node version', '',
  '| Node | Feature | ESM total | ESM pass | ESM fail | CJS total | CJS pass | CJS fail |',
  '|---|---|---:|---:|---:|---:|---:|---:|',
  ...(test262Rows.length ? test262Rows : ['| — | — | — | — | — | — | — | — |']), '',
  '## WPT feature completeness by browser', '',
  '| API | Browser | Status | Tests | Pass | Fail | Pass rate |',
  '|---|---|---|---:|---:|---:|---:|', ...apiRows, '',
  '## Browser source-code coverage and implementation inventory', '',
  '| Browser | Version | Features | Implemented | Partial | Source code coverage | Module imports | Module coverage |',
  '|---|---|---:|---:|---:|---|---:|', ...browserFeatureRows, '',
  'Firefox and WebKit do not expose Playwright JavaScript source coverage; those rows are explicitly marked unsupported rather than inferred from test counts.', '',
  '## Node performance by runtime', '', '| Node version | Benchmark | µs/op | Total ms |', '|---|---|---:|---:|', ...(nodePerfRows.length ? nodePerfRows : ['| — | No Node benchmark artifacts | — | — |']), '', '## Browser performance (native engine baseline and polyfill pairs)', '',
  '| Browser | Benchmark | µs/op | Total ms |', '|---|---|---:|---:|',
  ...(browserPerfRows.length ? browserPerfRows : ['| — | No browser benchmark artifacts | — | — |']), '',
  '## Native vs polyfill performance by runtime', '',
  '| Runtime | Feature | Native µs/op | Polyfill µs/op | Polyfill/native |',
  '|---|---|---:|---:|---:|', ...(pairedRows.length ? pairedRows : ['| — | No paired benchmark artifacts | — | — | — |']), '',
  '## Release blockers', ...blockers.map(x => '- ' + x), ''
].join('\n');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'conformance-report.json'), JSON.stringify(data, null, 2) + '\n');
fs.writeFileSync(path.join(out, 'conformance-report.md'), md);
console.log(md);
if (process.argv.includes('--gate') && blockers.length) process.exit(1);
