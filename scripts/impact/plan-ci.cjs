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
    areas: ['util.io.gltf'],
    jobs: ['node', 'browsers', 'runtimes', 'cloudflare-worker']
  }
];

// These are source-verified dependency relationships, not a complete import graph.
// GRAPH-001 remains responsible for replacing/expanding this bounded list.
const DEPENDENCY_AREA_RULES = [
  {
    id: 'numeric-storage-dependants',
    pattern: /^src\/util\/storage\.(?:cjs|mjs)$/,
    areas: ['util.storage', 'util.nd-array', 'util.column', 'util.table', 'util.series', 'util.tensor', 'util.ml']
  },
  {
    id: 'dtype-dependants',
    pattern: /^src\/util\/dtype\.(?:cjs|mjs)$/,
    areas: ['util.storage', 'util.nd-array', 'util.column', 'util.table', 'util.series', 'util.tensor', 'util.ml']
  },
  {
    id: 'ndarray-dependants',
    pattern: /^src\/util\/nd-array\.(?:cjs|mjs)$/,
    areas: ['util.nd-array', 'util.column', 'util.table', 'util.series', 'util.tensor', 'util.ml']
  },
  {
    id: 'column-dependants',
    pattern: /^src\/util\/column\.(?:cjs|mjs)$/,
    areas: ['util.column', 'util.table', 'util.series']
  },
  {
    id: 'table-dependants',
    pattern: /^src\/util\/table\.(?:cjs|mjs)$/,
    areas: ['util.table', 'util.series']
  },
  {
    id: 'tensor-dependants',
    pattern: /^src\/util\/ml\/tensor\.(?:cjs|mjs)$/,
    areas: ['util.tensor', 'util.ml']
  },
  {
    id: 'compute-dependants',
    pattern: /^src\/util\/ml\/compute\.(?:cjs|mjs)$/,
    areas: ['util.ml']
  }
];

/**
 * Optional GRAPH-001 dependency graph (reports/dependency-graph.json).
 * When present and well-formed, reverse edges expand affected areas for a changed
 * runtime file. When absent or malformed the planner falls back to the hand-maintained
 * DEPENDENCY_AREA_RULES list (current behaviour). Never throws; always fail-closed.
 */
function loadDependencyGraph(rootDir) {
  const candidates = [
    path.join(rootDir, 'reports', 'dependency-graph.json'),
    path.join(rootDir, 'conformance', 'dependency-graph.json')
  ];
  for (const file of candidates) {
    try {
      if (!fs.existsSync(file)) continue;
      const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (!raw || typeof raw !== 'object' || raw.schemaVersion !== 1) continue;
      const edges = raw.edges;
      const files = raw.files;
      const summary = raw.summary;
      if (!Array.isArray(edges) || !Array.isArray(files) || !summary ||
          summary.files !== files.length || summary.edges !== edges.length) continue;

      // Reject truncated or internally inconsistent snapshots rather than using
      // a plausible-looking subset of edges for selective test planning.
      const filePaths = new Set();
      let validSnapshot = true;
      for (const node of files) {
        if (!node || typeof node.path !== 'string' || !node.path ||
            normalizePath(node.path) !== node.path || filePaths.has(node.path)) {
          validSnapshot = false;
          break;
        }
        filePaths.add(node.path);
      }
      if (!validSnapshot) continue;
      for (const edge of edges) {
        if (!edge || typeof edge.from !== 'string' || !filePaths.has(edge.from) ||
            (edge.to !== undefined && (typeof edge.to !== 'string' || !filePaths.has(edge.to)))) {
          validSnapshot = false;
          break;
        }
      }
      if (!validSnapshot) continue;

      // Build reverse adjacency: target -> set of source files that import it
      const reverse = new Map();
      for (const edge of edges) {
        const to = normalizePath(edge.to);
        const from = normalizePath(edge.from);
        if (!to) continue;
        // Only keep runtime-relevant edges
        if (!to.startsWith('src/') || !from.startsWith('src/')) continue;
        if (!reverse.has(to)) reverse.set(to, new Set());
        reverse.get(to).add(from);
      }
      if (reverse.size === 0) continue;
      return { source: file, reverse, edgeCount: edges.length, fileCount: files.length };
    } catch (_) {
      // Malformed artifact: ignore and keep hard-coded rules.
    }
  }
  return null;
}

function areasFromGraphDependants(file, graph, metadata, output) {
  if (!graph || !graph.reverse) return [];
  const root = normalizePath(file);
  const visited = new Set([root]);
  const queue = [root];
  const dependants = new Set();

  // Traverse importer -> importer recursively. A changed dependency can affect
  // a public module several layers away, not only its direct importers.
  while (queue.length) {
    const target = queue.shift();
    for (const rawDep of graph.reverse.get(target) || []) {
      const dep = normalizePath(rawDep);
      if (!dep.startsWith('src/') || visited.has(dep)) continue;
      visited.add(dep);
      dependants.add(dep);

      // Map a dependant source path onto known API-test areas when possible.
      const key = sourceModuleKey(dep).replace(/^src\//, '').replace(/\//g, '.');
      addArea(key, metadata, output);
      // Also try util.* shorthand for common util modules.
      if (dep.startsWith('src/util/')) {
        const utilKey = 'util.' + sourceModuleKey(dep).slice('src/util/'.length).replace(/\//g, '.');
        addArea(utilKey, metadata, output);
      }
      queue.push(dep);
    }
  }

  if (dependants.size) output.dependencyRules.add('graph-reverse-edges');
  for (const dep of dependants) output.graphDependants.add(dep);
  return Array.from(dependants).sort();
}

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

function targetMatches(pattern, file) {
  const parts = pattern.split('*');
  if (parts.length === 1) return pattern === file;
  if (!file.startsWith(parts[0])) return false;
  let cursor = parts[0].length;
  for (let index = 1; index < parts.length - 1; index++) {
    const found = file.indexOf(parts[index], cursor);
    if (found < 0) return false;
    cursor = found + parts[index].length;
  }
  return file.endsWith(parts[parts.length - 1]) &&
    file.length >= cursor + parts[parts.length - 1].length;
}

function matchExportTargets(file, exportsMap) {
  return collectExportTargets(exportsMap).filter(entry => targetMatches(entry.target, file));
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

function normalizeExportKey(name) {
  return name === '.' ? '' : name.replace(/^\.\//, '').replace(/\//g, '.');
}

function sourceModuleKey(file) {
  return normalizePath(file).replace(/\.(?:cjs|mjs|js)$/, '');
}

function addArea(area, metadata, output) {
  const map = metadata.apiTestMap || {};
  if (!Object.prototype.hasOwnProperty.call(map, area)) return;
  output.areas.add(area);
  for (const mappedFile of map[area]) {
    if (mappedFile.startsWith('test/')) output.tests.add(mappedFile);
    else if (mappedFile.startsWith('conformance/typescript-contracts/')) output.contractFixtures.add(mappedFile);
    else if (mappedFile.startsWith('conformance/')) output.conformanceFixtures.add(mappedFile);
  }
}

function areasForExport(exportKey, metadata, output) {
  const normalized = normalizeExportKey(exportKey);
  if (normalized) addArea(normalized, metadata, output);
  const exportTestAreas = (metadata.publicApiOverrides && metadata.publicApiOverrides.exportTestAreas) || {};
  for (const area of exportTestAreas[exportKey] || []) {
    addArea(area, metadata, output);
  }
  if (exportKey.includes('*')) {
    const prefix = normalized.replace(/\*$/, '');
    for (const area of Object.keys(metadata.apiTestMap || {})) {
      if (area.startsWith(prefix)) addArea(area, metadata, output);
    }
  }
}

function resolveTestImpact(file, exportTargets, metadata = {}) {
  const output = {
    areas: new Set(),
    tests: new Set(),
    contractFixtures: new Set(),
    conformanceFixtures: new Set(),
    dependencyRules: new Set(),
    graphDependants: new Set()
  };
  if (file.startsWith('test/')) output.tests.add(file);
  if (file.startsWith('conformance/typescript-contracts/')) output.contractFixtures.add(file);
  else if (file.startsWith('conformance/')) output.conformanceFixtures.add(file);

  for (const target of exportTargets || []) areasForExport(target.exportKey, metadata, output);

  const compatibility = metadata.compatibility || {};
  for (const feature of (compatibility.features || [])) {
    if (feature.module && sourceModuleKey(feature.module) === sourceModuleKey(file)) {
      addArea(feature.id, metadata, output);
    }
  }

  for (const relation of generatedRelationsFor(file)) {
    for (const area of relation.areas || []) addArea(area, metadata, output);
  }

  for (const rule of DEPENDENCY_AREA_RULES) {
    if (!rule.pattern.test(file)) continue;
    output.dependencyRules.add(rule.id);
    for (const area of rule.areas) addArea(area, metadata, output);
  }

  // Optional GRAPH-001 expansion (fail-closed when artifact missing/malformed)
  if (metadata.dependencyGraph) {
    areasFromGraphDependants(file, metadata.dependencyGraph, metadata, output);
  }

  return {
    affectedAreas: Array.from(output.areas).sort(),
    focusedTests: Array.from(output.tests).sort(),
    contractFixtures: Array.from(output.contractFixtures).sort(),
    conformanceFixtures: Array.from(output.conformanceFixtures).sort(),
    dependencyRules: Array.from(output.dependencyRules).sort(),
    dependencyGraphDependants: Array.from(output.graphDependants).sort()
  };
}

function classifyPath(input, catalog, packageJson) {
  const file = normalizePath(input);
  const result = {
    file,
    tier: 'T0',
    jobs: [],
    reason: '',
    exportTargets: matchExportTargets(file, packageJson && packageJson.exports)
  };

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
    /^(?:README|CHANGELOG|CONTRIBUTING|AGENTS)(?:\.md)?$/.test(file)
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
  if (/^test\/scripts\//.test(file)) {
    return { ...result, tier: 'T3', jobs: JOBS, reason: 'Unmapped test harness change; full validation required.' };
  }
  if (/^src\/(?:es|node|web)\//.test(file)) {
    return {
      ...result,
      tier: 'T3',
      jobs: ['node', 'browsers', 'runtimes', 'cloudflare-worker'],
      reason: 'Platform source change; validate Node, browser, alternate-runtime and worker boundaries.'
    };
  }
  if (/^src\/util\//.test(file)) {
    const knownUtilityPath =
      /\/(?:storage|dtype|nd-array|column|table|series)\.(?:cjs|mjs)$/.test(file) ||
      /^src\/util\/ml\//.test(file) ||
      /\/(?:arrow|parquet)(?:\.|\/)/i.test(file) ||
      generatedRelationsFor(file).length > 0;
    if (!knownUtilityPath) {
      return { ...result, tier: 'T3', jobs: JOBS, reason: 'Utility source has no verified dependency-impact rule yet; full validation required.' };
    }
    const jobs = ['node', 'browsers', 'runtimes', 'cloudflare-worker'];
    if (/\/(?:storage|dtype|nd-array|column|table|series)\.(?:cjs|mjs)$/.test(file) || /\/(?:arrow|parquet)(?:\.|\/)/i.test(file)) {
      jobs.push('apache-arrow-runtime', 'pyarrow-runtime');
    }
    if (/^src\/util\/ml\//.test(file) || /\/tensor\.(?:cjs|mjs)$/.test(file)) jobs.push('transformersjs-runtime');
    return {
      ...result,
      tier: 'T3',
      jobs,
      reason: 'Verified utility dependency rule matched; validate affected platforms and relevant interoperability boundaries.'
    };
  }
  if (/^test\/(?:node|util|io|runtime|crypto|compat|vendor)\//.test(file)) {
    const jobs = ['node'];
    if (/arrow|storage|dtype|column|table|series|nd-array/i.test(file)) jobs.push('apache-arrow-runtime', 'pyarrow-runtime');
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

function isFocusedNodeTestPath(file) {
  return /^test\/util\/[^/]+\.test\.(?:cjs|mjs)$/.test(file);
}

function buildPlan(changedFiles, options = {}) {
  const catalog = options.catalog || { audits: [] };
  const jobs = new Set(ALWAYS);
  const decisions = [];
  const fallbackReasons = [];
  const focusedTests = new Set();
  const contractFixtures = new Set();
  const conformanceFixtures = new Set();
  const affectedAreas = new Set();
  const dependencyRules = new Set();
  const dependencyGraphDependants = new Set();
  let tier = 'T0';
  const rank = { T0: 0, T1: 1, T2: 2, T3: 3 };

  for (const raw of changedFiles || []) {
    const decision = classifyPath(raw, catalog, options.packageJson);
    const generated = generatedRelationsFor(decision.file);
    if (generated.length) {
      decision.generatedRelations = generated.map(relation => relation.id);
      decision.jobs = Array.from(new Set([...decision.jobs, ...generated.flatMap(relation => relation.jobs)]));
      decision.reason += ' Generated-artifact relationship: ' + decision.generatedRelations.join(', ') + '.';
    }
    const testImpact = resolveTestImpact(decision.file, decision.exportTargets, options);
    Object.assign(decision, testImpact);
    const areaDerivedJobs = new Set(decision.jobs);
    if (decision.affectedAreas.some(area => /^util\.(?:storage|nd-array|column|table|series)$/.test(area))) {
      addJobs(areaDerivedJobs, ['apache-arrow-runtime', 'pyarrow-runtime']);
    }
    if (decision.affectedAreas.some(area => /^util\.(?:tensor|ml)$/.test(area))) {
      addJobs(areaDerivedJobs, ['transformersjs-runtime']);
    }
    decision.jobs = Array.from(areaDerivedJobs);
    for (const value of decision.focusedTests) focusedTests.add(value);
    for (const value of decision.contractFixtures) contractFixtures.add(value);
    for (const value of decision.conformanceFixtures) conformanceFixtures.add(value);
    for (const value of decision.affectedAreas) affectedAreas.add(value);
    for (const value of decision.dependencyRules) dependencyRules.add(value);
    for (const value of decision.dependencyGraphDependants || []) dependencyGraphDependants.add(value);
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
  const safeDocsTypesOnly = decisions.length > 0 &&
    fallbackReasons.length === 0 &&
    decisions.every(decision =>
      decision.file.startsWith('docs/') ||
      decision.file.startsWith('types/') ||
      decision.file.startsWith('conformance/typescript-contracts/') ||
      /^(?:README|CHANGELOG|CONTRIBUTING|AGENTS)(?:\.md)?$/.test(decision.file)
    );
  const focusedNodeTests = Array.from(focusedTests).filter(isFocusedNodeTestPath).sort();
  const safeToRunFocusedNodeTests = decisions.length > 0 &&
    fallbackReasons.length === 0 &&
    decisions.every(decision => isFocusedNodeTestPath(decision.file)) &&
    focusedNodeTests.length > 0 &&
    focusedNodeTests.length === focusedTests.size;
  const focusedExecutionJobs = selectedJobs.map(job => job === 'node' ? 'focused-node' : job);
  const executionJobs = safeDocsTypesOnly
    ? selectedJobs
    : safeToRunFocusedNodeTests
      ? focusedExecutionJobs
      : [
          ...JOBS,
          // Focused utility tests are additive for mixed/unknown changes. They
          // never replace the full matrix unless every changed path is an
          // isolated, supported test/util file.
          ...(focusedNodeTests.length ? ['focused-node'] : [])
        ];
  return {
    schemaVersion: 1,
    planner: 'crossjs-impact-planner',
    tier,
    mode: safeDocsTypesOnly ? 'selective-docs-types' : safeToRunFocusedNodeTests ? 'selective-focused-node-tests' : 'full-matrix',
    safeToNarrow: safeDocsTypesOnly || safeToRunFocusedNodeTests,
    safeToRunFocusedNodeTests,
    focusedNodeTests,
    replacedJobs: safeToRunFocusedNodeTests
      ? [{ job: 'node', replacement: 'focused-node', reason: 'All changed paths and mapped tests are isolated test/util Node test files; the focused job runs them on Node 18, 20, 22 and 24.' }]
      : [],
    changedFiles: decisions.map(item => item.file).sort(),
    selectedJobs,
    executionJobs,
    omittedJobs: JOBS.filter(job => !jobs.has(job)),
    focusedTests: Array.from(focusedTests).sort(),
    contractFixtures: Array.from(contractFixtures).sort(),
    conformanceFixtures: Array.from(conformanceFixtures).sort(),
    affectedAreas: Array.from(affectedAreas).sort(),
    dependencyRules: Array.from(dependencyRules).sort(),
    dependencyGraphDependants: Array.from(dependencyGraphDependants).sort(),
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
  let metadata;
  try {
    const readJson = file => JSON.parse(fs.readFileSync(path.join(__dirname, '../../', file), 'utf8'));
    const rootDir = path.join(__dirname, '../..');
    metadata = {
      packageJson: readJson('package.json'),
      apiTestMap: readJson('conformance/api-test-map.json'),
      publicApiOverrides: readJson('conformance/public-api-overrides.json'),
      compatibility: readJson('compatibility.json'),
      catalog: readJson(args.catalogPath || 'conformance/audit-catalog.json'),
      dependencyGraph: loadDependencyGraph(rootDir)
    };
    if (!metadata.packageJson.exports) throw new Error('package exports map is unavailable');
    if (!metadata.catalog || !Array.isArray(metadata.catalog.audits)) throw new Error('audit catalog must contain an audits array');
    if (!metadata.apiTestMap || typeof metadata.apiTestMap !== 'object') throw new Error('API-to-test map is unavailable');
    if (!metadata.compatibility || !Array.isArray(metadata.compatibility.features)) throw new Error('compatibility feature registry is unavailable');
  } catch (error) {
    const plan = buildPlan([], { base: args.base, head: args.head });
    plan.fallback = true;
    plan.fallbackReasons.unshift('Impact metadata unavailable or malformed: ' + error.message);
    process.stdout.write(JSON.stringify(plan, null, 2) + '\n');
    return 0;
  }

  const changed = readChangedFiles(args);
  const files = Array.isArray(changed) ? changed : changed.files;
  const plan = buildPlan(files, { ...metadata, base: args.base, head: args.head });
  if (!Array.isArray(changed)) {
    plan.fallback = true;
    plan.fallbackReasons.unshift('Unable to determine changed files: ' + changed.error);
    plan.selectedJobs = JOBS.slice();
    plan.executionJobs = JOBS.slice();
    plan.safeToNarrow = false;
    plan.mode = 'full-matrix';
    plan.omittedJobs = [];
  }
  process.stdout.write(JSON.stringify(plan, null, 2) + '\n');
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = {
  JOBS,
  DEPENDENCY_AREA_RULES,
  normalizePath,
  collectExportTargets,
  targetMatches,
  matchExportTargets,
  generatedRelationsFor,
  normalizeExportKey,
  resolveTestImpact,
  classifyPath,
  buildPlan,
  readChangedFiles,
  loadDependencyGraph,
  areasFromGraphDependants
};
