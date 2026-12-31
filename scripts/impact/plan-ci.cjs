'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const JOBS = [
  'documentation',
  'apache-arrow-runtime',
  'pyarrow-runtime',
  'node',
  'browsers',
  'transformersjs-runtime',
  'runtimes',
  'cloudflare-worker',
  'report',
  'test-ledger'
];
const JOB_SET = new Set(JOBS);
const ALWAYS = ['documentation', 'test-ledger'];
const GENERATED_RELATIONS = [
  {
    id: 'gltf-generated-runtime-entries',
    paths: [
      'scripts/build-gltf.mjs',
      'src/util/io/gltf/upstream/',
      'src/util/io/gltf/index.cjs',
      'src/util/io/gltf/index.mjs'
    ],
    jobs: ['node', 'browsers', 'runtimes', 'cloudflare-worker']
  }
];

function normalizePath(value) {
  return String(value || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '');
}

function collectExportTargets(exportsMap) {
  const targets = [];
  function visit(value, exportKey, condition) {
    if (typeof value === 'string' && value.startsWith('./')) {
      targets.push({ exportKey: exportKey || '.', condition: condition || 'default', target: value.slice(2) });
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(item => visit(item, exportKey, condition));
      return;
    }
    if (value && typeof value === 'object') {
      for (const [key, item] of Object.entries(value)) {
        if (key.startsWith('.')) visit(item, key, condition);
        else visit(item, exportKey, condition ? condition + '.' + key : key);
      }
    }
  }
  visit(exportsMap, '.', '');
  return targets;
}

function matchExportTargets(file, exportsMap) {
  return collectExportTargets(exportsMap).filter(entry => {
    const pattern = entry.target.split('*').map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\function addJobs(target, values) {')).join('.*');
    return new RegExp('^' + pattern + '
  for (const value of values || []) {
    if (JOB_SET.has(value)) target.add(value);
  }
}

function classifyPath(input, catalog, packageJson) {
  const file = normalizePath(input);
  const result = { file, tier: 'T0', jobs: [], reason: '', exportTargets: matchExportTargets(file, packageJson && packageJson.exports) };
  if (!file || file.startsWith('/') || file.split('/').includes('..')) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Invalid or unsafe changed path; fail closed.' };
  }

  if (
    file.startsWith('.github/') ||
    file === 'package.json' ||
    file === 'package-lock.json' ||
    file === 'npm-shrinkwrap.json' ||
    file === 'index.cjs' || file === 'index.mjs' || file === 'index.browser.mjs' ||
    file === 'browser.mjs' || file === 'runtime.cjs' || file === 'runtime.mjs' ||
    file.startsWith('scripts/impact/') ||
    /^scripts\/(?:build|generate|run|fetch)-/.test(file) ||
    file === 'scripts/build.cjs' ||
    file.startsWith('conformance/runners/') ||
    file.startsWith('browser-tests/') ||
    file.startsWith('wrangler.')
  ) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'CI, package/export, build, runner, browser harness or impact-planner change requires broad validation.' };
  }

  if (
    file.startsWith('docs/') ||
    /^(?:README|CHANGELOG|CONTRIBUTING|AGENTS)(?:\.[^/]*)?$/.test(file) ||
    /\.(?:md|mdx|rst|txt)$/i.test(file)
  ) {
    return { ...result, tier: 'T0', jobs: ALWAYS, reason: 'Documentation-only change; retain generated-documentation and audit checks.' };
  }

  if (file.startsWith('types/') || file.startsWith('conformance/typescript-contracts/')) {
    return { ...result, tier: 'T2', jobs: ALWAYS, reason: 'Declaration or type-fixture change; the documentation job runs the TypeScript contract gate.' };
  }

  if (file === 'conformance/audit-catalog.json') {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Audit catalog schema or mappings changed; full validation required.' };
  }

  const catalogJobs = new Set();
  const matches = [];
  for (const audit of (catalog && Array.isArray(catalog.audits) ? catalog.audits : [])) {
    const linked = [audit.scriptFile, ...(audit.testFiles || [])].filter(Boolean);
    if (linked.includes(file)) {
      addJobs(catalogJobs, audit.ciJobs);
      matches.push(audit.id);
    }
  }
  if (catalogJobs.size) {
    return { ...result, tier: 'T1', jobs: Array.from(catalogJobs), reason: 'Matched audit catalog entries: ' + matches.join(', ') + '.' };
  }

  if (file === 'test/scripts/typescript-contracts.test.cjs') {
    return { ...result, tier: 'T2', jobs: ALWAYS, reason: 'TypeScript contract harness change; the documentation job runs the type gate.' };
  }

  if (/^test\\/scripts\\//.test(file)) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Unmapped test harness change; full validation required.' };
  }

  if (/^src\/(?:es|node|web)\//.test(file)) {
    const jobs = ['node', 'browsers', 'runtimes', 'cloudflare-worker'];
    return { ...result, tier: 'T3', jobs, reason: 'Platform source change; validate Node, browser, alternate-runtime and worker boundaries.' };
  }

  if (/^src\/util\//.test(file)) {
    const jobs = ['node', 'browsers', 'runtimes', 'cloudflare-worker'];
    if (/\/(?:storage|dtype|nd-array|column|table|series)(?:\.|\/)/.test(file) || /\/io\//.test(file)) {
      jobs.push('apache-arrow-runtime', 'pyarrow-runtime');
    }
    if (/\/ml\//.test(file) || /\/tensor/.test(file)) {
      jobs.push('transformersjs-runtime');
    }
    return { ...result, tier: 'T3', jobs, reason: 'Shared utility source can affect multiple platforms; include relevant data-interchange or ML interoperability jobs.' };
  }

  if (/^test\/(?:node|util|io|runtime|crypto|compat|vendor)\//.test(file)) {
    const jobs = ['node'];
    if (/arrow|storage|dtype|column|table|series/i.test(file)) jobs.push('apache-arrow-runtime', 'pyarrow-runtime');
    if (/transformers|tensor|compute|webgpu|gpu/i.test(file)) jobs.push('transformersjs-runtime');
    if (/^test\/util\//.test(file)) jobs.push('runtimes');
    return { ...result, tier: 'T1', jobs, reason: 'Node-side regression test changed; include its runtime and recognized interoperability boundaries.' };
  }

  if (/^test\/web\//.test(file)) {
    return { ...result, tier: 'T1', jobs: ['node', 'browsers'], reason: 'Web-platform test change; include Node test harness and browser matrix.' };
  }

  if (/^conformance\/(?:pyarrow-runtime|pandas-series-alignment|tensor-interchange)\//.test(file)) {
    const jobs = ['node'];
    if (file.startsWith('conformance/pyarrow-runtime/')) jobs.push('pyarrow-runtime', 'apache-arrow-runtime');
    if (file.startsWith('conformance/tensor-interchange/')) jobs.push('transformersjs-runtime');
    return { ...result, tier: 'T2', jobs, reason: 'External conformance fixture or verifier change.' };
  }

  if (/^conformance\//.test(file)) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Unclassified conformance change; full validation required.' };
  }

  if (/^test\//.test(file)) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Unclassified test path; test impact cannot be bounded safely.' };
  }

  if (/^scripts\//.test(file)) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Unclassified build, tooling or script change; full validation required.' };
  }

  if (/^src\//.test(file)) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Unclassified source path; full validation required.' };
  }

  return { ...result, tier: 'T3', jobs: JOBS, reason: 'No impact rule matched; fail closed to the full CI matrix.' };
}

function buildPlan(changedFiles, options = {}) {
  const catalog = options.catalog || { audits: [] };
  const jobs = new Set(ALWAYS);
  const decisions = [];
  const fallbackReasons = [];
  let tier = 'T0';
  const rank = { T0: 0, T1: 1, T2: 2, T3: 3 };

  for (const raw of changedFiles || []) {
    const decision = classifyPath(raw, catalog, options.packageJson);
    const generated = generatedRelationsFor(decision.file);
    if (generated.length) {
      for (const relation of generated) addJobs(new Set(decision.jobs), relation.jobs);
      for (const relation of generated) addJobs(new Set(decision.jobs), relation.jobs);
      decision.generatedRelations = generated.map(relation => relation.id);
      decision.jobs = Array.from(new Set([...decision.jobs, ...generated.flatMap(relation => relation.jobs)]));
      decision.reason += ' Generated-artifact relationship: ' + decision.generatedRelations.join(', ') + '.';
    }
    decisions.push(decision);
    if (rank[decision.tier] > rank[tier]) tier = decision.tier;
    addJobs(jobs, decision.jobs);
    if (decision.jobs.length === JOBS.length) fallbackReasons.push(decision.file + ': ' + decision.reason);
  }

  if (!decisions.length) {
    tier = 'T3';
    fallbackReasons.push('No changed-file evidence was supplied; full validation required.');
    addJobs(jobs, JOBS);
  }

  if (jobs.has('node') && jobs.has('browsers')) jobs.add('report');
  const selectedJobs = JOBS.filter(job => jobs.has(job));
  const omittedJobs = JOBS.filter(job => !jobs.has(job));
  return {
    schemaVersion: 1,
    planner: 'crossjs-impact-planner',
    tier,
    mode: 'report-only',
    changedFiles: decisions.map(item => item.file).sort(),
    selectedJobs,
    omittedJobs,
    decisions,
    fallback: fallbackReasons.length > 0,
    fallbackReasons,
    base: options.base || null,
    head: options.head || null
  };
}

function readChangedFiles(args) {
  if (args.filesFrom) {
    return fs.readFileSync(args.filesFrom, 'utf8').split(/\r?\n/).map(normalizePath).filter(Boolean);
  }
  if (args.base && args.head) {
    const result = spawnSync('git', ['diff', '--name-only', '--diff-filter=ACMRTUXB', args.base + '...' + args.head], { encoding: 'utf8' });
    if (result.error || result.status !== 0) {
      return { files: [], error: result.error ? result.error.message : (result.stderr || 'git diff failed').trim() };
    }
    return result.stdout.split(/\r?\n/).map(normalizePath).filter(Boolean);
  }
  return { files: [], error: 'Base/head or a changed-file list is required.' };
}

function main(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--base') args.base = argv[++i];
    else if (argv[i] === '--head') args.head = argv[++i];
    else if (argv[i] === '--files-from') args.filesFrom = argv[++i];
    else if (argv[i] === '--catalog') args.catalogPath = argv[++i];
  }
  let catalog;
  try {
    catalog = JSON.parse(fs.readFileSync(args.catalogPath || path.join(__dirname, '../../conformance/audit-catalog.json'), 'utf8'));
    if (!catalog || !Array.isArray(catalog.audits)) throw new Error('audit catalog must contain an audits array');
    const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../../package.json'), 'utf8'));
    if (!packageJson || !packageJson.exports) throw new Error('package exports map is unavailable');
    args.packageJson = packageJson;
  } catch (error) {
    const plan = buildPlan([], { base: args.base, head: args.head });
    plan.fallback = true;
    plan.fallbackReasons.unshift('Audit catalog unavailable or malformed: ' + error.message);
    process.stdout.write(JSON.stringify(plan, null, 2) + '\n');
    return 0;
  }

  const changed = readChangedFiles(args);
  const files = Array.isArray(changed) ? changed : changed.files;
  const plan = buildPlan(files, { catalog, packageJson: args.packageJson, base: args.base, head: args.head });
  if (!Array.isArray(changed)) {
    plan.fallback = true;
    plan.fallbackReasons.unshift('Unable to determine changed files: ' + changed.error);
    plan.selectedJobs = JOBS.slice();
    plan.omittedJobs = [];
  }
  process.stdout.write(JSON.stringify(plan, null, 2) + '\n');
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { JOBS, normalizePath, collectExportTargets, matchExportTargets, generatedRelationsFor, classifyPath, buildPlan, readChangedFiles };
).test(file);
  });
}

function generatedRelationsFor(file) {
  return GENERATED_RELATIONS.filter(relation => relation.paths.some(spec =>
    spec.endsWith('/') ? file.startsWith(spec) : file === spec
  ));
}

function addJobs(target, values) {
  for (const value of values || []) {
    if (JOB_SET.has(value)) target.add(value);
  }
}

function classifyPath(input, catalog) {
  const file = normalizePath(input);
  const result = { file, tier: 'T0', jobs: [], reason: '' };
  if (!file || file.startsWith('/') || file.split('/').includes('..')) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Invalid or unsafe changed path; fail closed.' };
  }

  if (
    file.startsWith('.github/') ||
    file === 'package.json' ||
    file === 'package-lock.json' ||
    file === 'npm-shrinkwrap.json' ||
    file === 'index.cjs' || file === 'index.mjs' || file === 'index.browser.mjs' ||
    file === 'browser.mjs' || file === 'runtime.cjs' || file === 'runtime.mjs' ||
    file.startsWith('scripts/impact/') ||
    /^scripts\/(?:build|generate|run|fetch)-/.test(file) ||
    file === 'scripts/build.cjs' ||
    file.startsWith('conformance/runners/') ||
    file.startsWith('browser-tests/') ||
    file.startsWith('wrangler.')
  ) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'CI, package/export, build, runner, browser harness or impact-planner change requires broad validation.' };
  }

  if (
    file.startsWith('docs/') ||
    /^(?:README|CHANGELOG|CONTRIBUTING|AGENTS)(?:\.[^/]*)?$/.test(file) ||
    /\.(?:md|mdx|rst|txt)$/i.test(file)
  ) {
    return { ...result, tier: 'T0', jobs: ALWAYS, reason: 'Documentation-only change; retain generated-documentation and audit checks.' };
  }

  if (file.startsWith('types/') || file.startsWith('conformance/typescript-contracts/')) {
    return { ...result, tier: 'T2', jobs: ALWAYS, reason: 'Declaration or type-fixture change; the documentation job runs the TypeScript contract gate.' };
  }

  if (file === 'conformance/audit-catalog.json') {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Audit catalog schema or mappings changed; full validation required.' };
  }

  const catalogJobs = new Set();
  const matches = [];
  for (const audit of (catalog && Array.isArray(catalog.audits) ? catalog.audits : [])) {
    const linked = [audit.scriptFile, ...(audit.testFiles || [])].filter(Boolean);
    if (linked.includes(file)) {
      addJobs(catalogJobs, audit.ciJobs);
      matches.push(audit.id);
    }
  }
  if (catalogJobs.size) {
    return { ...result, tier: 'T1', jobs: Array.from(catalogJobs), reason: 'Matched audit catalog entries: ' + matches.join(', ') + '.' };
  }

  if (file === 'test/scripts/typescript-contracts.test.cjs') {
    return { ...result, tier: 'T2', jobs: ALWAYS, reason: 'TypeScript contract harness change; the documentation job runs the type gate.' };
  }

  if (/^test\\/scripts\\//.test(file)) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Unmapped test harness change; full validation required.' };
  }

  if (/^src\/(?:es|node|web)\//.test(file)) {
    const jobs = ['node', 'browsers', 'runtimes', 'cloudflare-worker'];
    return { ...result, tier: 'T3', jobs, reason: 'Platform source change; validate Node, browser, alternate-runtime and worker boundaries.' };
  }

  if (/^src\/util\//.test(file)) {
    const jobs = ['node', 'browsers', 'runtimes', 'cloudflare-worker'];
    if (/\/(?:storage|dtype|nd-array|column|table|series)(?:\.|\/)/.test(file) || /\/io\//.test(file)) {
      jobs.push('apache-arrow-runtime', 'pyarrow-runtime');
    }
    if (/\/ml\//.test(file) || /\/tensor/.test(file)) {
      jobs.push('transformersjs-runtime');
    }
    return { ...result, tier: 'T3', jobs, reason: 'Shared utility source can affect multiple platforms; include relevant data-interchange or ML interoperability jobs.' };
  }

  if (/^test\/(?:node|util|io|runtime|crypto|compat|vendor)\//.test(file)) {
    const jobs = ['node'];
    if (/arrow|storage|dtype|column|table|series/i.test(file)) jobs.push('apache-arrow-runtime', 'pyarrow-runtime');
    if (/transformers|tensor|compute|webgpu|gpu/i.test(file)) jobs.push('transformersjs-runtime');
    if (/^test\/util\//.test(file)) jobs.push('runtimes');
    return { ...result, tier: 'T1', jobs, reason: 'Node-side regression test changed; include its runtime and recognized interoperability boundaries.' };
  }

  if (/^test\/web\//.test(file)) {
    return { ...result, tier: 'T1', jobs: ['node', 'browsers'], reason: 'Web-platform test change; include Node test harness and browser matrix.' };
  }

  if (/^conformance\/(?:pyarrow-runtime|pandas-series-alignment|tensor-interchange)\//.test(file)) {
    const jobs = ['node'];
    if (file.startsWith('conformance/pyarrow-runtime/')) jobs.push('pyarrow-runtime', 'apache-arrow-runtime');
    if (file.startsWith('conformance/tensor-interchange/')) jobs.push('transformersjs-runtime');
    return { ...result, tier: 'T2', jobs, reason: 'External conformance fixture or verifier change.' };
  }

  if (/^conformance\//.test(file)) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Unclassified conformance change; full validation required.' };
  }

  if (/^test\//.test(file)) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Unclassified test path; test impact cannot be bounded safely.' };
  }

  if (/^scripts\//.test(file)) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Unclassified build, tooling or script change; full validation required.' };
  }

  if (/^src\//.test(file)) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Unclassified source path; full validation required.' };
  }

  return { ...result, tier: 'T3', jobs: JOBS, reason: 'No impact rule matched; fail closed to the full CI matrix.' };
}

function buildPlan(changedFiles, options = {}) {
  const catalog = options.catalog || { audits: [] };
  const jobs = new Set(ALWAYS);
  const decisions = [];
  const fallbackReasons = [];
  let tier = 'T0';
  const rank = { T0: 0, T1: 1, T2: 2, T3: 3 };

  for (const raw of changedFiles || []) {
    const decision = classifyPath(raw, catalog);
    decisions.push(decision);
    if (rank[decision.tier] > rank[tier]) tier = decision.tier;
    addJobs(jobs, decision.jobs);
    if (decision.jobs.length === JOBS.length) fallbackReasons.push(decision.file + ': ' + decision.reason);
  }

  if (!decisions.length) {
    tier = 'T3';
    fallbackReasons.push('No changed-file evidence was supplied; full validation required.');
    addJobs(jobs, JOBS);
  }

  if (jobs.has('node') && jobs.has('browsers')) jobs.add('report');
  const selectedJobs = JOBS.filter(job => jobs.has(job));
  const omittedJobs = JOBS.filter(job => !jobs.has(job));
  return {
    schemaVersion: 1,
    planner: 'crossjs-impact-planner',
    tier,
    mode: 'report-only',
    changedFiles: decisions.map(item => item.file).sort(),
    selectedJobs,
    omittedJobs,
    decisions,
    fallback: fallbackReasons.length > 0,
    fallbackReasons,
    base: options.base || null,
    head: options.head || null
  };
}

function readChangedFiles(args) {
  if (args.filesFrom) {
    return fs.readFileSync(args.filesFrom, 'utf8').split(/\r?\n/).map(normalizePath).filter(Boolean);
  }
  if (args.base && args.head) {
    const result = spawnSync('git', ['diff', '--name-only', '--diff-filter=ACMRTUXB', args.base + '...' + args.head], { encoding: 'utf8' });
    if (result.error || result.status !== 0) {
      return { files: [], error: result.error ? result.error.message : (result.stderr || 'git diff failed').trim() };
    }
    return result.stdout.split(/\r?\n/).map(normalizePath).filter(Boolean);
  }
  return { files: [], error: 'Base/head or a changed-file list is required.' };
}

function main(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--base') args.base = argv[++i];
    else if (argv[i] === '--head') args.head = argv[++i];
    else if (argv[i] === '--files-from') args.filesFrom = argv[++i];
    else if (argv[i] === '--catalog') args.catalogPath = argv[++i];
  }
  let catalog;
  try {
    catalog = JSON.parse(fs.readFileSync(args.catalogPath || path.join(__dirname, '../../conformance/audit-catalog.json'), 'utf8'));
    if (!catalog || !Array.isArray(catalog.audits)) throw new Error('audit catalog must contain an audits array');
  } catch (error) {
    const plan = buildPlan([], { base: args.base, head: args.head });
    plan.fallback = true;
    plan.fallbackReasons.unshift('Audit catalog unavailable or malformed: ' + error.message);
    process.stdout.write(JSON.stringify(plan, null, 2) + '\n');
    return 0;
  }

  const changed = readChangedFiles(args);
  const files = Array.isArray(changed) ? changed : changed.files;
  const plan = buildPlan(files, { catalog, base: args.base, head: args.head });
  if (!Array.isArray(changed)) {
    plan.fallback = true;
    plan.fallbackReasons.unshift('Unable to determine changed files: ' + changed.error);
    plan.selectedJobs = JOBS.slice();
    plan.omittedJobs = [];
  }
  process.stdout.write(JSON.stringify(plan, null, 2) + '\n');
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { JOBS, normalizePath, classifyPath, buildPlan, readChangedFiles };
