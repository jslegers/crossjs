'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const esbuild = require('esbuild');
const { builtinModules } = require('node:module');

const ROOT = path.resolve(__dirname, '../..');
const BT = String.fromCharCode(96);
const GENERATED_TARGETS = new Map([
  ['src/util/io/gltf/index.cjs', 'scripts/build-gltf.mjs'],
  ['src/util/io/gltf/index.mjs', 'scripts/build-gltf.mjs']
]);
const BUILTINS = new Set(builtinModules.flatMap(name => [name, name.replace(/^node:/, ''), 'node:' + name.replace(/^node:/, '')]));

function trackedJavaScriptFiles(root = ROOT) {
  return execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
    .split('\0').filter(Boolean).filter(file => /\.(?:cjs|mjs|js)$/.test(file)).sort();
}
function platformOf(file) {
  if (/^src\/es\//.test(file)) return 'ecmascript';
  if (/^src\/node\//.test(file)) return 'node';
  if (/^src\/web\//.test(file)) return 'web';
  if (/^src\/util\//.test(file)) return 'shared';
  if (/^(?:index|lazy|runtime|browser)(?:\.browser)?\.(?:cjs|mjs|js)$/.test(file)) return 'package-entry';
  if (/^scripts\//.test(file)) return 'tooling';
  if (/^(?:test|browser-tests)\//.test(file)) return 'test';
  if (/^conformance\//.test(file)) return 'conformance';
  if (/^bench\//.test(file)) return 'benchmark';
  if (/^(?:vendor|binaries|sandbox)\//.test(file)) return 'support';
  return 'other';
}
function isVendor(file) { return /(?:^|\/)vendor(?:\/|$)/.test(file); }
function generatedMarker(source) { return /^\s*(?:\/\/|\/\*|\*)\s*GENERATED\b/m.test(source.slice(0, 1200)); }
function packageName(specifier) {
  if (specifier.startsWith('@')) return specifier.split('/').slice(0, 2).join('/');
  return specifier.split('/')[0];
}
function resolveRelative(from, specifier, files) {
  const clean = specifier.split(/[?#]/, 1)[0];
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(from), clean));
  const candidates = [base];
  if (!path.posix.extname(base)) candidates.push(base + '.js', base + '.cjs', base + '.mjs', base + '.json',
    path.posix.join(base, 'index.js'), path.posix.join(base, 'index.cjs'),
    path.posix.join(base, 'index.mjs'), path.posix.join(base, 'index.json'));
  for (const candidate of candidates) if (files.has(candidate)) return { target: candidate, status: 'resolved' };
  for (const candidate of candidates) if (GENERATED_TARGETS.has(candidate))
    return { target: candidate, status: 'generated-target', generator: GENERATED_TARGETS.get(candidate) };
  return { target: null, status: 'unresolved-relative', attempted: candidates };
}
function skipQuoted(source, start, quote) {
  let index = start + 1;
  while (index < source.length) {
    if (source[index] === '\\') { index += 2; continue; }
    if (source[index] === quote) return index + 1;
    index++;
  }
  return source.length;
}
function skipRegex(source, start) {
  let index = start + 1, inClass = false;
  while (index < source.length) {
    const char = source[index];
    if (char === '\\') { index += 2; continue; }
    if (char === '[') inClass = true;
    else if (char === ']') inClass = false;
    else if (char === '/' && !inClass) {
      index++;
      while (/[A-Za-z]/.test(source[index] || '')) index++;
      return index;
    }
    if (char === '\n') return start + 1;
    index++;
  }
  return start + 1;
}
function tokenizeForDynamicLoads(source) {
  const tokens = [];
  let index = 0, line = 1, previous = null;
  const canStartRegex = token => !token || ['(', '[', '{', '=', ':', ',', ';', '!', '?', 'return', 'throw', '=>', '&&', '||'].includes(token.value);
  while (index < source.length) {
    const char = source[index];
    if (/\s/.test(char)) { if (char === '\n') line++; index++; continue; }
    if (char === '/' && source[index + 1] === '/') {
      while (index < source.length && source[index] !== '\n') index++;
      continue;
    }
    if (char === '/' && source[index + 1] === '*') {
      index += 2;
      while (index < source.length && !(source[index] === '*' && source[index + 1] === '/')) {
        if (source[index] === '\n') line++;
        index++;
      }
      index = Math.min(source.length, index + 2);
      continue;
    }
    if (char === "'" || char === '"') {
      const end = skipQuoted(source, index, char);
      const token = { type: 'string', value: source.slice(index + 1, Math.max(index + 1, end - 1)), line };
      tokens.push(token); line += (source.slice(index, end).match(/\n/g) || []).length;
      index = end; previous = token; continue;
    }
    if (char === BT) {
      const startLine = line;
      let end = index + 1, interpolation = false;
      while (end < source.length) {
        if (source[end] === '\\') { end += 2; continue; }
        if (source[end] === BT) { end++; break; }
        if (source[end] === '$' && source[end + 1] === '{') interpolation = true;
        if (source[end] === '\n') line++;
        end++;
      }
      const token = { type: 'template', value: source.slice(index, end), line: startLine, interpolation };
      tokens.push(token); index = end; previous = token; continue;
    }
    if (char === '/' && canStartRegex(previous)) {
      const end = skipRegex(source, index);
      if (end > index + 1) { line += (source.slice(index, end).match(/\n/g) || []).length; index = end; continue; }
    }
    if (/[A-Za-z_$]/.test(char)) {
      const start = index++;
      while (/[A-Za-z0-9_$]/.test(source[index] || '')) index++;
      const token = { type: 'identifier', value: source.slice(start, index), line };
      tokens.push(token); previous = token; continue;
    }
    const punct = ['?.', '=>', '&&', '||', '??', '...'].find(value => source.startsWith(value, index));
    const token = { type: 'punct', value: punct || char, line };
    tokens.push(token); previous = token; index += token.value.length;
  }
  return tokens;
}
function computedLoadSites(source, file) {
  const tokens = tokenizeForDynamicLoads(source), sites = [];
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index], next = tokens[index + 1], after = tokens[index + 2];
    if (token.type === 'template' && token.interpolation && /\b(?:require|import)\s*\(/.test(token.value))
      sites.push({ from: file, kind: 'template-expression-review', line: token.line,
        reason: 'Template interpolation contains loader-like text; inspect the expression manually.' });
    if (token.type !== 'identifier') continue;
    if (token.value === 'import' && next?.value === '(' && after?.type !== 'string')
      sites.push({ from: file, kind: 'computed-dynamic-import', line: token.line, expression: after?.value || 'unknown' });
    if (token.value === 'require' && !['.', '?.'].includes(tokens[index - 1]?.value) &&
        next?.value === '(' && after?.type !== 'string')
      sites.push({ from: file, kind: 'computed-require', line: token.line, expression: after?.value || 'unknown' });
    if (token.value === 'require' && next?.value === '.' && after?.value === 'resolve' && tokens[index + 3]?.value === '(' &&
        tokens[index + 4]?.type !== 'string')
      sites.push({ from: file, kind: 'computed-require-resolve', line: token.line, expression: tokens[index + 4]?.value || 'unknown' });
    if (token.value === 'module' && next?.value === '.' && after?.value === 'require' && tokens[index + 3]?.value === '(' &&
        tokens[index + 4]?.type !== 'string')
      sites.push({ from: file, kind: 'computed-module-require', line: token.line, expression: tokens[index + 4]?.value || 'unknown' });
  }
  return sites;
}
function stronglyConnectedComponents(nodes, edges) {
  const adjacency = new Map(nodes.map(node => [node, []]));
  for (const edge of edges) if (edge.to && adjacency.has(edge.from) && adjacency.has(edge.to)) adjacency.get(edge.from).push(edge.to);
  let nextIndex = 0;
  const indices = new Map(), low = new Map(), stack = [], onStack = new Set(), components = [];
  function visit(node) {
    indices.set(node, nextIndex); low.set(node, nextIndex); nextIndex++;
    stack.push(node); onStack.add(node);
    for (const target of adjacency.get(node)) {
      if (!indices.has(target)) { visit(target); low.set(node, Math.min(low.get(node), low.get(target))); }
      else if (onStack.has(target)) low.set(node, Math.min(low.get(node), indices.get(target)));
    }
    if (low.get(node) === indices.get(node)) {
      const component = []; let current;
      do { current = stack.pop(); onStack.delete(current); component.push(current); } while (current !== node);
      if (component.length > 1 || adjacency.get(node).includes(node)) components.push(component.sort());
    }
  }
  for (const node of nodes) if (!indices.has(node)) visit(node);
  return components.sort((a, b) => a[0].localeCompare(b[0]));
}
function classifySpecifier(from, specifier, files, packageJson) {
  if (specifier.startsWith('.') || specifier.startsWith('/')) {
    const result = resolveRelative(from, specifier, files);
    return { ...result, category: 'relative', external: false };
  }
  if (specifier.startsWith('#')) return { target: null, status: 'package-import-map', category: 'package-internal', external: true };
  if (specifier.startsWith('node:') || BUILTINS.has(specifier))
    return { target: null, status: 'builtin', category: 'builtin', external: true, platform: 'node' };
  const name = packageName(specifier);
  const optional = Object.prototype.hasOwnProperty.call(packageJson.optionalDependencies || {}, name) ||
    packageJson.peerDependenciesMeta?.[name]?.optional === true;
  const declared = Object.prototype.hasOwnProperty.call(packageJson.dependencies || {}, name) ||
    Object.prototype.hasOwnProperty.call(packageJson.devDependencies || {}, name) ||
    Object.prototype.hasOwnProperty.call(packageJson.peerDependencies || {}, name) || optional;
  return { target: null, status: declared ? (optional ? 'optional-package' : 'declared-package') : 'undeclared-or-unclassified-package',
    category: 'package', external: true, package: name };
}
function buildGraph({ files, metafile, sources, packageJson }) {
  const fileSet = new Set(files);
  const nodes = files.map(file => ({ path: file, platform: platformOf(file), vendor: isVendor(file),
    generated: generatedMarker(sources.get(file) || '') || GENERATED_TARGETS.has(file) }));
  for (const [file, generator] of GENERATED_TARGETS) if (!fileSet.has(file))
    nodes.push({ path: file, platform: platformOf(file), vendor: isVendor(file), generated: true, generator });
  const edges = [], unresolved = [];
  for (const [from, input] of Object.entries(metafile.inputs || {})) {
    for (const item of input.imports || []) {
      const result = classifySpecifier(from, item.path, fileSet, packageJson);
      const edge = { from, specifier: item.path, kind: item.kind, original: item.original || item.path,
        status: result.status, category: result.category, to: result.target || undefined,
        generator: result.generator, package: result.package, platform: result.platform,
        fromPlatform: platformOf(from), toPlatform: result.target ? platformOf(result.target) : result.platform,
        optional: result.status === 'optional-package',
        vendorBoundary: isVendor(from) || (result.target ? isVendor(result.target) : false),
        generatedBoundary: nodes.find(node => node.path === from)?.generated === true ||
          (result.target ? generatedMarker(sources.get(result.target) || '') || GENERATED_TARGETS.has(result.target) : result.status === 'generated-target') };
      edges.push(edge);
      if (result.status.startsWith('unresolved')) unresolved.push({ from, specifier: item.path, kind: item.kind,
        status: result.status, attempted: result.attempted });
    }
  }
  for (const file of files) unresolved.push(...computedLoadSites(sources.get(file) || '', file));
  const localEdges = edges.filter(edge => edge.to);
  const cycles = stronglyConnectedComponents(files, localEdges).map(component => ({
    members: component,
    internalEdges: localEdges.filter(edge => component.includes(edge.from) && component.includes(edge.to))
      .map(edge => ({ from: edge.from, to: edge.to, kind: edge.kind }))
  }));
  const platformBoundaryCandidates = edges.filter(edge =>
    (edge.fromPlatform === 'web' && (edge.toPlatform === 'node' || edge.platform === 'node')) ||
    (edge.fromPlatform === 'ecmascript' && (edge.toPlatform === 'node' || edge.toPlatform === 'web')) ||
    (edge.fromPlatform === 'shared' && (edge.toPlatform === 'node' || edge.toPlatform === 'web')))
    .map(edge => ({ from: edge.from, to: edge.to, specifier: edge.specifier, kind: edge.kind,
      fromPlatform: edge.fromPlatform, toPlatform: edge.toPlatform, status: edge.status }));
  edges.sort((a, b) => a.from.localeCompare(b.from) || a.specifier.localeCompare(b.specifier) || a.kind.localeCompare(b.kind));
  unresolved.sort((a, b) => a.from.localeCompare(b.from) || (a.line || 0) - (b.line || 0) ||
    String(a.specifier || '').localeCompare(String(b.specifier || '')));
  return { schemaVersion: 1,
    scope: 'all tracked JavaScript modules (.js, .cjs, .mjs), including runtime, package-entry, tooling, test, conformance, benchmark and vendored code',
    files: nodes.sort((a, b) => a.path.localeCompare(b.path)), edges, unresolved, cycles, platformBoundaryCandidates,
    summary: { files: nodes.length, edges: edges.length,
      staticImports: edges.filter(edge => edge.kind === 'import-statement').length,
      requireCalls: edges.filter(edge => edge.kind === 'require-call').length,
      dynamicImports: edges.filter(edge => edge.kind === 'dynamic-import').length,
      unresolvedSites: unresolved.length, cycles: cycles.length,
      platformBoundaryCandidates: platformBoundaryCandidates.length,
      generatedFiles: nodes.filter(node => node.generated).length, vendorFiles: nodes.filter(node => node.vendor).length } };
}
async function generate(root = ROOT) {
  const files = trackedJavaScriptFiles(root);
  const sources = new Map(files.map(file => [file, fs.readFileSync(path.join(root, file), 'utf8')]));
  const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const entryPoints = Object.fromEntries(files.map((file, index) => ['entry-' + index, path.join(root, file)]));
  const result = await esbuild.build({ absWorkingDir: root, entryPoints, bundle: true, external: ['*'],
    outdir: path.join(os.tmpdir(), 'crossjs-dependency-graph'), write: false, metafile: true,
    platform: 'neutral', format: 'esm', logLevel: 'silent', legalComments: 'none' });
  return buildGraph({ files, metafile: result.metafile, sources, packageJson });
}
function renderMarkdown(graph) {
  const rows = ['# CrossJS dependency graph', '', '**Generated by:** ' + BT + 'node scripts/ci/generate-dependency-graph.cjs' + BT, '',
    graph.scope, '', '## Summary', '', '| Measure | Count |', '|---|---:|',
    ...Object.entries(graph.summary).map(([name, count]) => '| ' + name + ' | ' + count + ' |'),
    '', '## Unresolved and computed loading sites', '',
    ...(graph.unresolved.length ? graph.unresolved.map(item => '- ' + BT + item.from + BT +
      (item.line ? ':' + item.line : '') + ' — ' + BT + (item.kind || 'import') + BT + ' ' +
      (item.specifier ? BT + item.specifier + BT : '') + ': ' + (item.reason || item.status || 'review required'))
      : ['- None detected.']),
    '', '## Strongly connected components', '',
    ...(graph.cycles.length ? graph.cycles.map((item, index) => (index + 1) + '. ' +
      item.members.map(member => BT + member + BT).join(', ')) : ['- No cycles detected in the resolved graph.']),
    '', '## Platform-boundary candidates', '',
    ...(graph.platformBoundaryCandidates.length ? graph.platformBoundaryCandidates.map(item =>
      '- ' + BT + item.from + BT + ' → ' + BT + (item.to || item.specifier) + BT +
      ' (' + item.kind + '; ' + item.fromPlatform + ' → ' + (item.toPlatform || 'external') + ')') : ['- None detected.']),
    '', '## Interpretation limits', '',
    '- This graph records syntactic import/re-export edges and literal loader calls identified by esbuild. It does not prove that conditional branches execute.',
    '- Computed require() and import() sites are separately listed for manual resolution; no invented edges are assigned.',
    '- Template-literal interpolation containing loader-like text is flagged for review because the scanner does not parse the interpolation expression.',
    '- Relative targets absent from the tracked tree are unresolved unless they are known generated outputs.',
    '- Platform-boundary candidates and cycles are observations, not defects. Verify guards, conditional exports, generated outputs and runtime reachability before remediation.',
    '- Package-level dependencies are classified using the manifest; transitive dependency graphs and runtime-loaded optional packages require separate package-manager evidence.', ''];
  return rows.join('\n');
}
async function main() {
  const check = process.argv.includes('--check');
  const jsonPath = path.join(ROOT, 'reports/dependency-graph.json');
  const markdownPath = path.join(ROOT, 'reports/dependency-graph.md');
  const graph = await generate(), json = JSON.stringify(graph, null, 2) + '\n', markdown = renderMarkdown(graph);
  if (check) {
    const stale = [jsonPath, markdownPath].filter(file => !fs.existsSync(file) ||
      fs.readFileSync(file, 'utf8') !== (file === jsonPath ? json : markdown));
    if (stale.length) { console.error('Stale dependency graph reports: ' + stale.map(file => path.relative(ROOT, file)).join(', ')); process.exitCode = 1; return; }
  } else {
    fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
    fs.writeFileSync(jsonPath, json); fs.writeFileSync(markdownPath, markdown);
  }
  console.log('Dependency graph: ' + graph.summary.files + ' files, ' + graph.summary.edges +
    ' edges, ' + graph.summary.unresolvedSites + ' unresolved/computed sites, ' + graph.summary.cycles + ' cycles.');
}
if (require.main === module) main().catch(error => { console.error(error && error.stack || error); process.exitCode = 1; });
module.exports = { trackedJavaScriptFiles, platformOf, isVendor, generatedMarker, resolveRelative,
  tokenizeForDynamicLoads, computedLoadSites, stronglyConnectedComponents, classifySpecifier,
  buildGraph, renderMarkdown, generate };
