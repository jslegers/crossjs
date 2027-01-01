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
  ['src/util/io/gltf/index.mjs', 'scripts/build-gltf.mjs'],
  ['src/util/protobufjs/browser/full.mjs', 'scripts/build-protobufjs.mjs'],
  ['src/util/protobufjs/browser/light.mjs', 'scripts/build-protobufjs.mjs'],
  ['src/util/protobufjs/browser/minimal.mjs', 'scripts/build-protobufjs.mjs'],
  ['src/util/protobufjs/browser/descriptor.mjs', 'scripts/build-protobufjs.mjs'],
  ['src/util/protobufjs/browser/protojson.mjs', 'scripts/build-protobufjs.mjs'],
  ['src/util/protobufjs/browser/textformat.mjs', 'scripts/build-protobufjs.mjs'],
  ['src/util/protobufjs/browser/debug.mjs', 'scripts/build-protobufjs.mjs'],
  ['src/web/polyfills/urlpattern/dist/urlpattern.js', 'scripts/build-urlpattern-polyfill.mjs'],
  ['src/web/polyfills/urlpattern/dist/urlpattern.cjs', 'scripts/build-urlpattern-polyfill.mjs']
]);
function generatedOutputFor(file) {
  if (GENERATED_TARGETS.has(file)) return GENERATED_TARGETS.get(file);
  if (/^src\/util\/protobufjs\/browser\/chunk-[\w-]+\.mjs$/.test(file)) return 'scripts/build-protobufjs.mjs';
  return null;
}
const MANUALLY_REVIEWED_LOADERS = [
  {
    from: 'src/web/http-adapters.js',
    expression: 'undiciSpecifier',
    target: 'vendor/node_modules/undici/index.js',
    status: 'manually-confirmed-vendor-runtime-candidate',
    evidence: 'Manual review of src/web/http-adapters.js: the computed import resolves to the vendored Undici entry point.'
  }
];
const BUILD_TIME_ALIASES = new Map([
  ['@cesium/core', { fromPrefix: 'src/util/io/gltf/upstream/', target: 'src/util/io/gltf/core.mjs', generator: 'scripts/build-gltf.mjs' }]
]);
const BUILTINS = new Set(builtinModules.flatMap(name => [name, name.replace(/^node:/, ''), 'node:' + name.replace(/^node:/, '')]));

function trackedPaths(root = ROOT) {
  return execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
    .split('\0').filter(Boolean).sort();
}
function trackedJavaScriptFiles(root = ROOT) {
  return trackedPaths(root).filter(file => /\.(?:cjs|mjs|js)$/.test(file));
}
function platformOf(file) {
  if (/^src\/(?:es|node|web|util)\/examples\//.test(file)) return 'example';
  if (/^src\/web\/(?:canvas\/node\/|indexeddb\/)|^src\/web\/(?:worker-node\.js|webgpu\/node\.mjs|cjs\/worker-node\.cjs)$/.test(file)) return 'node';
  if (/^src\/util\/(?:bigeasy\/|destructible\.|random\.(?:cjs|mjs)|runtime\/(?:feature-loader\.cjs|package-installer\.(?:cjs|mjs)|virtual-fs\.(?:cjs|mjs)))/.test(file)) return 'node';
  if (file === 'src/util/random-browser.mjs') return 'web';
  if (/^src\/util\/protobufjs\/.*\.browser\.mjs$/.test(file) || /^src\/util\/protobufjs\/browser\//.test(file)) return 'web';
  if (/^src\/util\/protobufjs\//.test(file)) return 'node';
  if (/^src\/util\/(?:gpu\.(?:cjs|mjs)|webgpu\.(?:cjs|mjs)|io\/portable\.(?:cjs|mjs)|runtime\/feature-loaders\.mjs)$/.test(file)) return 'platform-adapter';
  if (/^src\/web\/(?:platform\.js|storage-persist\.js|webcrypto\.js|http-adapters\.js|wasmtime-bridge\.js|webrtc\.js|indexeddb\.js|canvas\.js|webgl\.js|fetch-http\.js|websocket\.js|node-adapters\.js|polyfills\/fetch\.(?:cjs|mjs))$/.test(file)) return 'platform-adapter';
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
function isVendor(file) {
  return /(?:^|\/)vendor(?:\/|$)/.test(file) ||
    /^src\/util\/bigeasy\//.test(file) ||
    /^src\/util\/protobufjs\//.test(file) ||
    /^src\/web\/canvas\//.test(file) ||
    /^src\/web\/polyfills\/urlpattern\/dist\//.test(file) ||
    file === 'src/es/core-js.bundle.js';
}
function roleOf(file) {
  if (isVendor(file)) return 'vendor';
  const platform = platformOf(file);
  if (platform === 'example') return 'example';
  if (platform === 'package-entry') return 'package-entry';
  if (platform === 'tooling' || platform === 'test' || platform === 'conformance' || platform === 'benchmark' || platform === 'support') return platform;
  return file.startsWith('src/') ? 'runtime' : 'other';
}
function sourceRoleOf(file, generated = false) {
  const role = roleOf(file);
  if (role === 'vendor') return 'vendor-staging';
  if (role === 'runtime' && generated) return 'generated-runtime';
  if (role === 'tooling') return 'build-tooling';
  return role;
}
function generatedMarker(source) { return /^\s*(?:\/\/|\/\*|\*)\s*GENERATED\b/m.test(source.slice(0, 1200)); }
function packageName(specifier) {
  if (specifier.startsWith('@')) return specifier.split('/').slice(0, 2).join('/');
  return specifier.split('/')[0];
}
function resolveRelative(from, specifier, files, packageMetadata = new Map()) {
  if (specifier.startsWith('/')) return { target: null, status: 'root-relative-url', category: 'url' };
  if (/[*]|\{[^}]*\}/.test(specifier)) return { target: null, status: 'glob-pattern', pattern: specifier };
  const clean = specifier.split(/[?#]/, 1)[0];
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(from), clean));
  const candidates = [base];
  if (!path.posix.extname(base)) {
    const packageInfo = packageMetadata.get(path.posix.join(base, 'package.json'));
    for (const field of ['main', 'module', 'browser']) {
      if (typeof packageInfo?.[field] === 'string') {
        const mainPath = path.posix.normalize(path.posix.join(base, packageInfo[field]));
        candidates.push(mainPath);
        if (!path.posix.extname(mainPath)) candidates.push(mainPath + '.js', mainPath + '.cjs', mainPath + '.mjs', mainPath + '.json');
      }
    }
    candidates.push(base + '.js', base + '.cjs', base + '.mjs', base + '.json',
      path.posix.join(base, 'index.js'), path.posix.join(base, 'index.cjs'),
      path.posix.join(base, 'index.mjs'), path.posix.join(base, 'index.json'));
  }
  for (const candidate of candidates) if (files.has(candidate)) return { target: candidate, status: 'resolved' };
  for (const candidate of candidates) {
    const generator = generatedOutputFor(candidate);
    if (generator) return { target: candidate, status: 'generated-target', generator };
  }
  return { target: null, status: 'unresolved-relative', attempted: [...new Set(candidates)] };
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
function reExportSpecifiers(source) {
  const tokens = tokenizeForDynamicLoads(source), specifiers = new Set();
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];
    if (token.type !== 'identifier' || token.value !== 'export' ||
        !['{', '*'].includes(tokens[index + 1]?.value)) continue;
    for (let cursor = index + 2; cursor < Math.min(tokens.length, index + 82); cursor++) {
      const current = tokens[cursor];
      if (current.value === 'from' && tokens[cursor + 1]?.type === 'string') {
        specifiers.add(tokens[cursor + 1].value);
        break;
      }
      if (current.value === ';' || current.value === 'export' || current.value === 'import' ||
          current.line > token.line + 20) break;
    }
  }
  return specifiers;
}
function computedLoadSites(source, file) {
  const tokens = tokenizeForDynamicLoads(source), sites = [];
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index], next = tokens[index + 1], after = tokens[index + 2];
    if (token.type === 'template' && token.interpolation && /\$\{[^}]*\b(?:require|import)\s*\(/.test(token.value))
      sites.push({ from: file, kind: 'template-expression-review', line: token.line,
        reason: 'Template interpolation contains a loader call; inspect the expression manually.' });
    if (token.type !== 'identifier') continue;
    if (token.value === 'import' && next?.value === '(' && after?.type !== 'string')
      sites.push({ from: file, kind: 'computed-dynamic-import', line: token.line, expression: after?.value || 'unknown' });
    if (token.value === 'require' && !['.', '?.'].includes(tokens[index - 1]?.value) &&
        next?.value === '(' && after?.type !== 'string')
      sites.push({ from: file, kind: 'computed-require', line: token.line, expression: after?.value || 'unknown' });
    if (token.value === 'require' && next?.value === '.' && after?.value === 'resolve' && tokens[index + 3]?.value === '(') {
      const argument = tokens[index + 4];
      sites.push({ from: file, kind: argument?.type === 'string' ? 'literal-require-resolve' : 'computed-require-resolve',
        line: token.line, specifier: argument?.type === 'string' ? argument.value : undefined,
        expression: argument?.value || 'unknown' });
    }
    if (token.value === 'module' && next?.value === '.' && after?.value === 'require' && tokens[index + 3]?.value === '(') {
      const argument = tokens[index + 4];
      sites.push({ from: file, kind: argument?.type === 'string' ? 'literal-module-require' : 'computed-module-require',
        line: token.line, specifier: argument?.type === 'string' ? argument.value : undefined,
        expression: argument?.value || 'unknown' });
    }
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
function classifySpecifier(from, specifier, files, packageJson, packageMetadata) {
  if (specifier.startsWith('.')) {
    const result = resolveRelative(from, specifier, files, packageMetadata);
    return { ...result, category: result.category || (result.status === 'glob-pattern' ? 'relative-pattern' : 'relative'), external: false };
  }
  if (specifier.startsWith('/')) return { target: null, status: 'root-relative-url', category: 'url', external: true };
  if (/^(?:https?:|data:|file:)/.test(specifier)) return { target: null, status: 'url', category: 'url', external: true };
  if (specifier.startsWith('#')) return { target: null, status: 'package-import-map', category: 'package-internal', external: true };
  if (specifier.startsWith('node:') || BUILTINS.has(specifier))
    return { target: null, status: 'builtin', category: 'builtin', external: true, platform: 'node' };
  if (specifier === '<runtime>') return { target: null, status: 'bundler-runtime', category: 'bundler-runtime', external: false };
  const alias = BUILD_TIME_ALIASES.get(specifier);
  if (alias && from.startsWith(alias.fromPrefix)) return { target: alias.target, status: 'build-time-alias', category: 'build-time-alias', external: false, generator: alias.generator };
  const name = packageName(specifier);
  if (packageJson.name && name === packageJson.name) return { target: null, status: 'package-self-reference', category: 'self-reference', external: false, package: name };
  const optional = Object.prototype.hasOwnProperty.call(packageJson.optionalDependencies || {}, name) ||
    packageJson.peerDependenciesMeta?.[name]?.optional === true;
  if (optional) return { target: null, status: 'optional-package', category: 'package', external: true, package: name };
  if (Object.prototype.hasOwnProperty.call(packageJson.dependencies || {}, name))
    return { target: null, status: 'dependency', category: 'package', external: true, package: name };
  if (Object.prototype.hasOwnProperty.call(packageJson.peerDependencies || {}, name))
    return { target: null, status: 'peer-package', category: 'package', external: true, package: name };
  if (Object.prototype.hasOwnProperty.call(packageJson.devDependencies || {}, name))
    return { target: null, status: 'dev-dependency', category: 'package', external: true, package: name };
  return { target: null, status: 'undeclared-or-unclassified-package', category: 'package', external: true, package: name };
}
function buildGraph({ files, allPaths = files, metafile, sources, packageJson, packageMetadata = new Map() }) {
  const fileSet = new Set(allPaths);
  const nodes = files.map(file => { const generated = generatedMarker(sources.get(file) || '') || !!generatedOutputFor(file); return { path: file, platform: platformOf(file), role: roleOf(file), sourceRole: sourceRoleOf(file, generated), vendor: isVendor(file), generated }; });
  const initialNodeByPath = new Map(nodes.map(node => [node.path, node]));
  const edges = [], unresolved = [], patterns = [], rootRelativeUrls = [];
  for (const [from, input] of Object.entries(metafile.inputs || {})) {
    const reExports = reExportSpecifiers(sources.get(from) || '');
    for (const item of input.imports || []) {
      const edgeKind = item.kind === 'import-statement' && reExports.has(item.path) ? 're-export' : item.kind;
      const result = classifySpecifier(from, item.path, fileSet, packageJson, packageMetadata);
      const edge = { from, specifier: item.path, kind: edgeKind, originalKind: edgeKind === item.kind ? undefined : item.kind, original: item.original || item.path,
        status: result.status, category: result.category, external: result.external === true, to: result.target || undefined,
        generator: result.generator, package: result.package, platform: result.platform,
        fromPlatform: platformOf(from), fromRole: roleOf(from), fromSourceRole: sourceRoleOf(from, initialNodeByPath.get(from)?.generated === true),
        fromGenerated: initialNodeByPath.get(from)?.generated === true, toPlatform: result.target ? platformOf(result.target) : result.platform,
        optional: result.status === 'optional-package',
        vendorBoundary: isVendor(from) || (result.target ? isVendor(result.target) : false),
        generatedBoundary: nodes.find(node => node.path === from)?.generated === true ||
          (result.target ? generatedMarker(sources.get(result.target) || '') || !!generatedOutputFor(result.target) : result.status === 'generated-target') };
      edges.push(edge);
      if (result.status.startsWith('unresolved')) unresolved.push({ from, specifier: item.path, kind: item.kind,
        status: result.status, attempted: result.attempted });
      if (result.status === 'glob-pattern') patterns.push({ from, specifier: item.path, kind: item.kind });
      if (result.status === 'root-relative-url') rootRelativeUrls.push({ from, specifier: item.path, kind: item.kind });
    }
  }
  for (const file of files) unresolved.push(...computedLoadSites(sources.get(file) || '', file));
  for (const edge of edges) if (edge.to && !nodes.some(node => node.path === edge.to)) {
    nodes.push({ path: edge.to, platform: platformOf(edge.to), role: 'generated-output', sourceRole: sourceRoleOf(edge.to, true), vendor: isVendor(edge.to), generated: true, generator: edge.generator });
  }
  const localEdges = edges.filter(edge => edge.to);
  const nodePaths = nodes.map(node => node.path);
  const nodeByPath = new Map(nodes.map(node => [node.path, node]));
  const cycles = stronglyConnectedComponents(nodePaths, localEdges).map(component => ({
    members: component,
    vendorOnly: component.every(member => nodeByPath.get(member)?.vendor === true),
    ownership: component.every(member => nodeByPath.get(member)?.vendor === true) ? 'vendor-only' : component.some(member => nodeByPath.get(member)?.vendor === true) ? 'mixed-vendor-and-crossjs' : 'crossjs-owned',
    internalEdges: localEdges.filter(edge => component.includes(edge.from) && component.includes(edge.to))
      .map(edge => ({ from: edge.from, to: edge.to, kind: edge.kind }))
  }));
  const buildTimeAliasEdges = edges.filter(edge => edge.status === 'build-time-alias');
  const bundlerRuntimeEdges = edges.filter(edge => edge.status === 'bundler-runtime');
  const externalPackageEdges = edges.filter(edge => edge.category === 'package' && edge.external);
  const packageSelfReferences = edges.filter(edge => edge.status === 'package-self-reference');
  const builtinEdges = edges.filter(edge => edge.category === 'builtin');
  const runtimeExternalPackageEdges = externalPackageEdges.filter(edge => ['runtime','generated-runtime'].includes(edge.fromSourceRole));
  const runtimeDevDependencyLeakCandidates = runtimeExternalPackageEdges.filter(edge => edge.status === 'dev-dependency');
  const runtimeOptionalDependencyEdges = runtimeExternalPackageEdges.filter(edge => edge.status === 'optional-package');
  const countBy = (items, key) => Object.fromEntries([...items.reduce((counts, item) => {
    const value = item[key] || 'unknown'; counts.set(value, (counts.get(value) || 0) + 1); return counts;
  }, new Map())].sort((a,b)=>a[0].localeCompare(b[0])));
  const uniquePackagesBySourceRole = Object.fromEntries([...externalPackageEdges.reduce((groups, edge) => {
    const role = edge.fromSourceRole || 'unknown';
    if (!groups.has(role)) groups.set(role, new Set());
    if (edge.package) groups.get(role).add(edge.package);
    return groups;
  }, new Map())].sort((a,b)=>a[0].localeCompare(b[0])).map(([role,names])=>[role,[...names].sort()]));
  const runtimeUniquePackageNames = [...new Set(runtimeExternalPackageEdges.map(edge => edge.package).filter(Boolean))].sort();
  const externalPackageSummary = {
    bySourceRole: countBy(externalPackageEdges, 'fromSourceRole'),
    byStatus: countBy(externalPackageEdges, 'status'),
    uniquePackageNames: [...new Set(externalPackageEdges.map(edge => edge.package).filter(Boolean))].sort(),
    uniquePackagesBySourceRole,
    runtimeUniquePackageNames,
    runtimeEdgeCount: runtimeExternalPackageEdges.length,
    runtimeDevDependencyLeakCandidates: runtimeDevDependencyLeakCandidates.length,
    runtimeOptionalDependencyEdges: runtimeOptionalDependencyEdges.length,
    packageSelfReferenceEdges: packageSelfReferences.length,
    builtinEdges: builtinEdges.length
  };
  const platformBoundaryCandidates = edges.filter(edge => edge.fromRole === 'runtime' && !edge.vendorBoundary &&
    ((edge.fromPlatform === 'web' && edge.toPlatform === 'node') ||
      (edge.fromPlatform === 'ecmascript' && ['node', 'web'].includes(edge.toPlatform)) ||
      (edge.fromPlatform === 'shared' && ['node', 'web'].includes(edge.toPlatform))))
    .map(edge => ({ from: edge.from, to: edge.to, specifier: edge.specifier, kind: edge.kind,
      fromPlatform: edge.fromPlatform, toPlatform: edge.toPlatform, status: edge.status }));
  const platformAdapterEdges = edges.filter(edge => edge.fromPlatform === 'platform-adapter' &&
    (edge.toPlatform === 'node' || edge.toPlatform === 'web'))
    .map(edge => ({ from: edge.from, to: edge.to, specifier: edge.specifier, kind: edge.kind,
      fromPlatform: edge.fromPlatform, toPlatform: edge.toPlatform, status: edge.status }));
  edges.sort((a, b) => a.from.localeCompare(b.from) || a.specifier.localeCompare(b.specifier) || a.kind.localeCompare(b.kind));
  unresolved.sort((a, b) => a.from.localeCompare(b.from) || (a.line || 0) - (b.line || 0) ||
    String(a.specifier || '').localeCompare(String(b.specifier || '')));
  patterns.sort((a, b) => a.from.localeCompare(b.from) || a.specifier.localeCompare(b.specifier));
  rootRelativeUrls.sort((a, b) => a.from.localeCompare(b.from) || a.specifier.localeCompare(b.specifier));
  platformBoundaryCandidates.sort((a, b) => a.from.localeCompare(b.from) || String(a.specifier).localeCompare(String(b.specifier)));
  platformAdapterEdges.sort((a, b) => a.from.localeCompare(b.from) || String(a.specifier).localeCompare(String(b.specifier)));
  const manualLoaderObservations = MANUALLY_REVIEWED_LOADERS.map(item => ({ ...item, fromSourceRole: sourceRoleOf(item.from), targetSourceRole: sourceRoleOf(item.target) }));
  return { schemaVersion: 1,
    scope: 'all tracked JavaScript modules (.js, .cjs, .mjs), with all tracked files used for relative target resolution',
    files: nodes.sort((a, b) => a.path.localeCompare(b.path)), edges, unresolved, patterns, rootRelativeUrls, cycles,
    externalPackageEdges, externalPackageSummary, packageSelfReferences, builtinEdges,
    buildTimeAliasEdges, bundlerRuntimeEdges, manualLoaderObservations,
    runtimeDevDependencyLeakCandidates, runtimeOptionalDependencyEdges,
    platformBoundaryCandidates, platformAdapterEdges,
    summary: { files: nodes.length, edges: edges.length,
      staticImports: edges.filter(edge => edge.kind === 'import-statement').length,
      reExports: edges.filter(edge => edge.kind === 're-export').length,
      requireCalls: edges.filter(edge => edge.kind === 'require-call').length,
      dynamicImports: edges.filter(edge => edge.kind === 'dynamic-import').length,
      unresolvedSites: unresolved.length,
      unresolvedRelativeEdges: unresolved.filter(item => item.status === 'unresolved-relative').length,
      computedLoaderSites: unresolved.filter(item => String(item.kind || '').startsWith('computed-')).length,
      templateLoaderReviewSites: unresolved.filter(item => item.kind === 'template-expression-review').length,
      globPatterns: patterns.length, rootRelativeUrls: rootRelativeUrls.length,
      cycles: cycles.length, nonVendorCycles: cycles.filter(item => !item.vendorOnly).length,
      vendorOnlyCycles: cycles.filter(item => item.ownership === 'vendor-only').length,
      mixedVendorCycles: cycles.filter(item => item.ownership === 'mixed-vendor-and-crossjs').length,
      crossjsOwnedCycles: cycles.filter(item => item.ownership === 'crossjs-owned').length,
      externalPackageEdges: externalPackageEdges.length, uniqueExternalPackages: externalPackageSummary.uniquePackageNames.length,
      runtimeExternalPackageEdges: runtimeExternalPackageEdges.length,
      runtimeUniqueExternalPackages: runtimeUniquePackageNames.length,
      runtimeDevDependencyLeakCandidates: runtimeDevDependencyLeakCandidates.length,
      runtimeOptionalDependencyEdges: runtimeOptionalDependencyEdges.length,
      packageSelfReferenceEdges: packageSelfReferences.length, builtinEdges: builtinEdges.length,
      buildTimeAliasEdges: buildTimeAliasEdges.length, bundlerRuntimeEdges: bundlerRuntimeEdges.length,
      manualLoaderObservations: manualLoaderObservations.length,
      manuallyConfirmedVendorRuntimeCandidates: manualLoaderObservations.filter(item => item.status === 'manually-confirmed-vendor-runtime-candidate').length,
      platformBoundaryCandidates: platformBoundaryCandidates.length, platformAdapterEdges: platformAdapterEdges.length,
      generatedFiles: nodes.filter(node => node.generated).length, vendorFiles: nodes.filter(node => node.vendor).length } };
}
async function generate(root = ROOT) {
  const allPaths = trackedPaths(root);
  const files = allPaths.filter(file => /\.(?:cjs|mjs|js)$/.test(file));
  const sources = new Map(files.map(file => [file, fs.readFileSync(path.join(root, file), 'utf8')]));
  const packageMetadata = new Map();
  for (const file of allPaths.filter(file => file.endsWith('/package.json'))) {
    try { packageMetadata.set(file, JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'))); } catch {}
  }
  const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const entryPoints = Object.fromEntries(files.map((file, index) => ['entry-' + index, path.join(root, file)]));
  const result = await esbuild.build({ absWorkingDir: root, entryPoints, bundle: true, external: ['*'],
    outdir: path.join(os.tmpdir(), 'crossjs-dependency-graph'), write: false, metafile: true,
    platform: 'neutral', format: 'esm', logLevel: 'silent', legalComments: 'none' });
  return buildGraph({ files, allPaths, metafile: result.metafile, sources, packageJson, packageMetadata });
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
    '', '## Glob-based module patterns', '',
    ...(graph.patterns.length ? graph.patterns.map(item => '- ' + BT + item.from + BT + ' — ' + BT + item.kind + BT + ' ' + BT + item.specifier + BT)
      : ['- None detected.']),
    '', '## Root-relative browser URLs', '',
    ...(graph.rootRelativeUrls.length ? graph.rootRelativeUrls.map(item => '- ' + BT + item.from + BT + ' — ' + BT + item.kind + BT + ' ' + BT + item.specifier + BT)
      : ['- None detected.']),
    '', '## External package imports by source role', '',
    ...Object.entries(graph.externalPackageSummary.bySourceRole).map(([role, count]) => '- ' + role + ': ' + count + ' import edge(s)'),
    '- Unique external package names: ' + graph.externalPackageSummary.uniquePackageNames.length,
    '- Runtime/generated-runtime package edges: ' + graph.externalPackageSummary.runtimeEdgeCount,
    '- Unique runtime/generated-runtime package names: ' + graph.externalPackageSummary.runtimeUniquePackageNames.length,
    '- Runtime devDependency leak candidates: ' + graph.externalPackageSummary.runtimeDevDependencyLeakCandidates,
    '- Runtime optional-package edges: ' + graph.externalPackageSummary.runtimeOptionalDependencyEdges,
    '- Package self-references (excluded from external package counts): ' + graph.externalPackageSummary.packageSelfReferenceEdges,
    '- Node builtin edges (reported separately): ' + graph.externalPackageSummary.builtinEdges,
    '', '## Build-time aliases and bundler runtime helpers', '',
    '- Build-time alias edges: ' + graph.buildTimeAliasEdges.length,
    '- Bundler runtime helper edges (not external packages): ' + graph.bundlerRuntimeEdges.length,
    '', '## Manually reviewed loader observations', '',
    ...graph.manualLoaderObservations.map(item => '- ' + item.from + ' (' + item.fromSourceRole + ') → ' + item.target + ' (' + item.targetSourceRole + '): ' + item.status + '. ' + item.evidence),
    '', '## Strongly connected components', '',
    ...(graph.cycles.length ? graph.cycles.map((item, index) => (index + 1) + '. ' +
      (item.vendorOnly ? '**vendor-only:** ' : '**contains CrossJS-owned modules:** ') +
      item.members.map(member => BT + member + BT).join(', ')) : ['- No cycles detected in the resolved graph.']),
    '', '## Platform-boundary candidates', '',
    ...(graph.platformBoundaryCandidates.length ? graph.platformBoundaryCandidates.map(item =>
      '- ' + BT + item.from + BT + ' → ' + BT + (item.to || item.specifier) + BT +
      ' (' + item.kind + '; ' + item.fromPlatform + ' → ' + (item.toPlatform || 'external') + ')') : ['- None detected.']),
    '', '## Explicit platform-adapter edges', '',
    ...(graph.platformAdapterEdges.length ? graph.platformAdapterEdges.map(item =>
      '- ' + BT + item.from + BT + ' → ' + BT + (item.to || item.specifier) + BT +
      ' (' + item.kind + '; ' + item.fromPlatform + ' → ' + (item.toPlatform || 'external') + ')') : ['- None detected.']),
    '', '## Interpretation limits', '',
    '- This graph records syntactic import/re-export edges and literal loader calls identified by esbuild. It does not prove that conditional branches execute.',
    '- Computed require() and import() sites are separately listed for manual resolution; no invented edges are assigned.',
    '- Template-literal review sites are flagged only when a loader call appears inside a template interpolation; template text that merely contains loader-like source is not an executable dependency.',
    '- All tracked files, not only JavaScript files, are used to resolve relative imports. Glob patterns and root-relative browser URLs are listed separately from unresolved relative targets.',
    '- Generated targets are mapped to their build scripts where known; unknown generated paths remain unresolved.',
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
    ' edges, ' + graph.summary.unresolvedSites + ' unresolved/computed sites, ' + graph.summary.globPatterns +
    ' glob patterns, ' + graph.summary.rootRelativeUrls + ' root-relative URLs, ' + graph.summary.cycles +
    ' cycles (' + graph.summary.nonVendorCycles + ' non-vendor), ' + graph.summary.platformBoundaryCandidates +
    ' platform-boundary candidates and ' + graph.summary.platformAdapterEdges + ' explicit adapter edges.');
}
if (require.main === module) main().catch(error => { console.error(error && error.stack || error); process.exitCode = 1; });
module.exports = { trackedJavaScriptFiles, platformOf, isVendor, generatedMarker, resolveRelative,
  tokenizeForDynamicLoads, reExportSpecifiers, computedLoadSites, stronglyConnectedComponents, classifySpecifier,
  buildGraph, renderMarkdown, generate };
