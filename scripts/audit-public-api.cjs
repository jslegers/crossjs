'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const compatibility = require(path.join(root, 'compatibility.json'));
const testMap = require(path.join(root, 'conformance/api-test-map.json'));
const policy = require(path.join(root, 'conformance/public-api-overrides.json'));
const luciad = require(path.join(root, 'conformance/luciad-api-inventory.json'));
const apiDocsPath = path.join(root, 'docs/API.md');
const apiDocs = fs.existsSync(apiDocsPath) ? fs.readFileSync(apiDocsPath, 'utf8') : '';
const tick = String.fromCharCode(96);
const apiDocEntries = apiDocs.split(/^### /m).slice(1).map(function (block) {
  const header = block.split(/\r?\n/, 1)[0];
  const kind = /^(Module|Class|Function): /.exec(header);
  const nameParts = header.split(tick);
  const source = new RegExp('\\*\\*Source:\\*\\* ' + tick + '([^' + tick + ']+)' + tick).exec(block);
  return kind && nameParts.length > 1 && source ? { kind: kind[1], name: nameParts[1], source: source[1] } : null;
}).filter(Boolean);

function flattenTargets(value, conditions, output) {
  conditions = conditions || [];
  output = output || [];
  if (typeof value === 'string') {
    if (value.startsWith('./')) output.push({ target: value, conditions: conditions });
    return output;
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return output;
  for (const [condition, child] of Object.entries(value)) flattenTargets(child, conditions.concat(condition), output);
  return output;
}
function expandTarget(target) {
  const absolute = path.resolve(root, target);
  const wildcard = absolute.indexOf('*');
  if (wildcard < 0) return fs.existsSync(absolute) ? [target] : [];
  const separator = absolute.lastIndexOf(path.sep, wildcard);
  const directory = absolute.slice(0, separator);
  const prefix = absolute.slice(separator + 1, wildcard);
  const suffix = absolute.slice(wildcard + 1);
  if (!fs.existsSync(directory) || !fs.statSync(directory).isDirectory()) return [];
  return fs.readdirSync(directory).filter(function (name) {
    const candidate = path.join(directory, name);
    return name.startsWith(prefix) && name.endsWith(suffix) && fs.statSync(candidate).isFile();
  }).map(function (name) {
    return './' + path.relative(root, path.join(directory, name)).split(path.sep).join('/');
  }).sort();
}
function normalizePath(value) { return value.replace(/^\.\//, '').replace(/\\/g, '/'); }
function normalizeExportKey(name) { return name === '.' ? '' : name.replace(/^\.\//, '').replace(/\//g, '.'); }
function matchesRule(name, rule) {
  if (rule.exact) return name === rule.exact;
  return rule.prefix ? name.startsWith(rule.prefix) : false;
}
function featureStatusFor(files) {
  const normalized = new Set(files.map(normalizePath));
  const features = compatibility.features.filter(function (feature) {
    return feature.module && normalized.has(normalizePath(feature.module));
  });
  if (!features.length) return null;
  const statuses = new Set(features.map(function (feature) { return feature.status; }));
  if (statuses.size === 1) return { status: features[0].status, featureIds: features.map(function (feature) { return feature.id; }) };
  if (statuses.has('partial')) return { status: 'partial', featureIds: features.map(function (feature) { return feature.id; }) };
  if (statuses.has('experimental')) return { status: 'experimental', featureIds: features.map(function (feature) { return feature.id; }) };
  if (statuses.has('planned')) return { status: 'planned', featureIds: features.map(function (feature) { return feature.id; }) };
  return { status: 'partial', featureIds: features.map(function (feature) { return feature.id; }) };
}
function testAreasFor(name, sourceFiles, isWildcard) {
  const areas = new Set();
  const normalized = normalizeExportKey(name);
  if (normalized && Object.prototype.hasOwnProperty.call(testMap, normalized)) areas.add(normalized);
  for (const feature of compatibility.features) {
    if (feature.module && sourceFiles.some(function (file) { return normalizePath(file) === normalizePath(feature.module); }) &&
        Object.prototype.hasOwnProperty.call(testMap, feature.id)) areas.add(feature.id);
  }
  for (const area of policy.exportTestAreas[name] || []) {
    if (Object.prototype.hasOwnProperty.call(testMap, area)) areas.add(area);
  }
  if (isWildcard) {
    const prefix = normalized.replace(/\*$/, '');
    for (const area of Object.keys(testMap)) {
      if (area.startsWith(prefix) || (prefix === 'web.polyfills.' && area.startsWith('web.'))) areas.add(area);
    }
  }
  return Array.from(areas).sort();
}
function inferRuntime(name, conditions) {
  const requirements = ['Node.js ' + (pkg.engines && pkg.engines.node ? pkg.engines.node : 'version unspecified')];
  if (name.startsWith('./node/')) requirements.push('Node.js native APIs are authoritative; browser conditional targets are constrained fallbacks');
  else if (name.startsWith('./web/')) requirements.push('Browser/Web Platform host APIs; availability varies outside browsers');
  else if (name.startsWith('./es/')) requirements.push('ECMAScript host built-ins and syntax required by the selected module');
  else if (name.startsWith('./util/') || name === './util') requirements.push('Portable JavaScript runtime; browser availability depends on conditional exports');
  else if (name.startsWith('./io') || name === './io') requirements.push('Host stream, compression and file capabilities vary by codec and runtime');
  else if (name.startsWith('./runtime') || name === './runtime') requirements.push('Injected or detected host runtime with relevant filesystem/worker capabilities');
  if (conditions.includes('browser')) requirements.push('Browser condition selected by the package resolver');
  return Array.from(new Set(requirements));
}
function classify(name, sourceFiles, featureStatus) {
  const exact = policy.overrides[name];
  if (exact) return Object.assign({}, exact, { reviewRequired: false, classificationSource: 'explicit override' });
  if (featureStatus) return {
    status: featureStatus.status,
    integrationClass: 'crossjs-implementation',
    notes: 'Inherited from compatibility.json and scoped to listed feature records, not the entire upstream standard.',
    reviewRequired: false,
    classificationSource: 'compatibility registry',
    featureIds: featureStatus.featureIds
  };
  const rule = policy.rules.find(function (candidate) { return matchesRule(name, candidate); });
  if (rule) return Object.assign({}, rule.values, {
    reviewRequired: true,
    classificationSource: 'conservative domain default; module review remains open'
  });
  return {
    status: 'review-required',
    integrationClass: 'unclassified',
    notes: 'No reviewed status override or compatibility-registry mapping exists yet.',
    reviewRequired: true,
    classificationSource: 'unclassified'
  };
}
const markerPatterns = [
  { label: 'TODO/FIXME/XXX marker', pattern: /\b(?:TODO|FIXME|XXX|IMPLEMENT_ME)\b/i },
  { label: 'explicit not-implemented error', pattern: /throw\s+new\s+(?:Error|TypeError|NotImplementedError)\s*\([^;\n]{0,220}(?:not implemented|not supported|unsupported)/i },
  { label: 'stub marker', pattern: /\b(?:stub implementation|placeholder implementation|notImplemented)\b/i }
];
function inspectSignals(files) {
  const signals = [];
  for (const file of files) {
    const absolute = path.join(root, file);
    if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) continue;
    const lines = fs.readFileSync(absolute, 'utf8').split(/\r?\n/);
    let count = 0;
    for (let index = 0; index < lines.length; index++) {
      for (const marker of markerPatterns) {
        if (marker.pattern.test(lines[index])) {
          signals.push({ file: file, line: index + 1, signal: marker.label, excerpt: lines[index].trim().slice(0, 180) });
          count++;
          break;
        }
      }
      if (count >= 12) break;
    }
  }
  return signals;
}
const entries = [];
const errors = [];
const warnings = [];
for (const [name, definition] of Object.entries(pkg.exports || {})) {
  const rawTargets = flattenTargets(definition);
  const targets = [];
  for (const raw of rawTargets) {
    const expanded = expandTarget(raw.target);
    if (!expanded.length) {
      errors.push(name + ': export target does not resolve: ' + raw.target);
      targets.push({ target: raw.target, conditions: raw.conditions, resolved: [], exists: false });
      continue;
    }
    for (const file of expanded) targets.push({ target: raw.target, conditions: raw.conditions, resolved: [file], exists: true });
  }
  const implementationFiles = Array.from(new Set(targets.filter(function (target) {
    return target.exists && !target.conditions.includes('types') && !/\.d\.(?:ts|mts|cts)$/.test(target.resolved[0]) && /\.(?:cjs|mjs|js)$/.test(target.resolved[0]);
  }).map(function (target) { return target.resolved[0]; }))).sort();
  const typeFiles = Array.from(new Set(targets.filter(function (target) {
    return target.exists && (target.conditions.includes('types') || /\.d\.(?:ts|mts|cts)$/.test(target.resolved[0]));
  }).map(function (target) { return target.resolved[0]; }))).sort();
  const dataFiles = Array.from(new Set(targets.filter(function (target) {
    return target.exists && !implementationFiles.includes(target.resolved[0]) && !typeFiles.includes(target.resolved[0]);
  }).map(function (target) { return target.resolved[0]; }))).sort();
  const isWildcard = name.includes('*');
  const areas = testAreasFor(name, implementationFiles, isWildcard);
  const tests = Array.from(new Set(areas.flatMap(function (area) { return testMap[area] || []; }))).sort();
  const featureStatus = featureStatusFor(implementationFiles);
  const classification = classify(name, implementationFiles, featureStatus);
  const conditionVariants = Array.from(new Set(targets.map(function (target) {
    return target.conditions.join(' > ') || 'default';
  }))).sort();
  const runtimeRequirements = classification.runtimeRequirements || inferRuntime(name, targets.flatMap(function (target) { return target.conditions; }));
  const signals = inspectSignals(implementationFiles);
  const docSources = new Set(implementationFiles.flatMap(function (file) {
    return [file, file.replace(/\.mjs$/, '.cjs'), file.replace(/\.js$/, '.cjs')];
  }));
  const documentedSymbols = apiDocEntries.filter(function (entry) {
    return docSources.has(normalizePath(entry.source));
  }).map(function (entry) { return { kind: entry.kind, name: entry.name, source: entry.source }; });
  const apiReferenceListed = apiDocs.includes('| ' + String.fromCharCode(96) + name + String.fromCharCode(96) + ' |');
  if (!apiReferenceListed) warnings.push(name + ': missing from generated package export table in docs/API.md');
  if (!typeFiles.length) warnings.push(name + ': no explicit TypeScript declaration target');
  if (implementationFiles.length && !documentedSymbols.length) warnings.push(name + ': no JSDoc API symbols linked to its implementation targets');
  if (!tests.length) warnings.push(name + ': no test-map association');
  if (!implementationFiles.length && !dataFiles.length) warnings.push(name + ': no resolved implementation or data target');
  if (signals.length) warnings.push(name + ': ' + signals.length + ' placeholder/TODO review signal(s) in public target files');
  entries.push({
    export: name,
    status: classification.status,
    integrationClass: classification.integrationClass || 'first-party',
    reviewRequired: classification.reviewRequired,
    classificationSource: classification.classificationSource,
    notes: classification.notes || '',
    featureIds: classification.featureIds || [],
    runtimeRequirements: runtimeRequirements,
    conditionVariants: conditionVariants,
    implementationFiles: implementationFiles,
    typeFiles: typeFiles,
    dataFiles: dataFiles,
    testAreas: areas,
    testFiles: tests,
    testEvidence: tests.length ? 'Mapped test-file association; assertion-level coverage is not inferred.' : 'No mapped test evidence.',
    apiReferenceListed: apiReferenceListed,
    documentedSymbols: documentedSymbols,
    placeholderSignals: signals
  });
}
const statusCounts = {};
for (const entry of entries) statusCounts[entry.status] = (statusCounts[entry.status] || 0) + 1;
const luciadStatusCounts = {};
for (const capability of luciad.capabilities || []) luciadStatusCounts[capability.status] = (luciadStatusCounts[capability.status] || 0) + 1;
const report = {
  schemaVersion: 1,
  generatedAt: 'deterministic',
  package: pkg.name,
  packageVersion: pkg.version,
  nodeEngine: pkg.engines && pkg.engines.node,
  packageExportCount: entries.length,
  statusCounts: statusCounts,
  reviewRequiredCount: entries.filter(function (entry) { return entry.reviewRequired; }).length,
  missingTargetCount: errors.length,
  warningCount: warnings.length,
  entries: entries,
  luciad: {
    product: luciad.product,
    targetRelease: luciad.targetRelease,
    inventoryStatus: luciad.inventoryStatus,
    implementationStatus: luciad.implementationStatus,
    capabilityCount: (luciad.capabilities || []).length,
    statusCounts: luciadStatusCounts,
    reference: luciad.officialReference
  },
  errors: errors,
  warnings: warnings
};
const reports = path.join(root, 'reports');
fs.mkdirSync(reports, { recursive: true });
const jsonPath = path.join(reports, 'public-api-audit.json');
const mdPath = path.join(reports, 'public-api-audit.md');
const json = JSON.stringify(report, null, 2) + '\n';
const rows = entries.map(function (entry) {
  const source = entry.implementationFiles.length ? entry.implementationFiles.map(function (file) { return String.fromCharCode(96) + file + String.fromCharCode(96); }).join('<br>') :
    (entry.dataFiles.length ? entry.dataFiles.map(function (file) { return String.fromCharCode(96) + file + String.fromCharCode(96); }).join('<br>') : '—');
  const tests = entry.testFiles.length ? entry.testFiles.map(function (file) { return String.fromCharCode(96) + file + String.fromCharCode(96); }).join('<br>') : '—';
  const runtime = entry.runtimeRequirements.join('<br>');
  const types = entry.typeFiles.length ? entry.typeFiles.map(function (file) { return String.fromCharCode(96) + file + String.fromCharCode(96); }).join('<br>') : '—';
  const symbols = entry.documentedSymbols.length ? entry.documentedSymbols.map(function (symbol) { return symbol.name; }).join(', ') : '—';
  const signals = entry.placeholderSignals.length ? entry.placeholderSignals.map(function (signal) {
    return signal.file + ':' + signal.line + ' (' + signal.signal + ')';
  }).join('<br>') : '—';
  return '| ' + String.fromCharCode(96) + entry.export + String.fromCharCode(96) + ' | ' + entry.status + ' | ' + entry.integrationClass + ' | ' + source + ' | ' + symbols + ' | ' + types + ' | ' + runtime + ' | ' + tests + ' | ' + (entry.reviewRequired ? 'yes' : 'no') + ' | ' + signals + ' |';
});
const markdown = [
  '# Public API audit',
  '',
  '> Generated from package exports, compatibility metadata, explicit audit overrides and the API-to-test map. Package version: ' + String.fromCharCode(96) + pkg.version + String.fromCharCode(96) + '.',
  '',
  '- Package export keys: **' + entries.length + '**',
  '- Review-required entries: **' + report.reviewRequiredCount + '**',
  '- Missing export targets: **' + errors.length + '**',
  '- Warnings (test/type/source review signals): **' + warnings.length + '**',
  '- Status counts: ' + Object.entries(statusCounts).map(function (pair) { return String.fromCharCode(96) + pair[0] + String.fromCharCode(96) + ': ' + pair[1]; }).join(', '),
  '',
  'A mapped test file is evidence of an association only; this report does not infer assertion-level coverage or standards conformance. TODO/stub matches are review signals, not automatic proof that an API is a placeholder.',
  '',
  '## Package export matrix',
  '',
  '| Export | Status | Integration | Source target(s) | JSDoc symbols linked to source | Type target(s) | Runtime requirements | Mapped tests | Review required | Placeholder signals |',
  '|---|---|---|---|---|---|---|---|---|',
  ...rows,
  '',
  '## LuciadRIA compatibility target',
  '',
  '- Product: **' + luciad.product + '**',
  '- Target release: **' + luciad.targetRelease + '**',
  '- Domain inventory rows: **' + (luciad.capabilities || []).length + '**',
  '- Inventory status: **' + luciad.inventoryStatus + '**',
  '- Implementation status: **' + luciad.implementationStatus + '**',
  '- Luciad is tracked separately from ECMAScript/Node/Web compatibility features; no Luciad package export or implementation is inferred from shared geodesy/geometry utilities.',
  '- See [Luciad API compatibility inventory](../docs/LUCIAD-API-COMPATIBILITY.md) and [machine-readable inventory](../conformance/luciad-api-inventory.json).',
  '',
  '## Structural errors',
  '',
  ...(errors.length ? errors.map(function (error, index) { return (index + 1) + '. ' + error; }) : ['No unresolved package export targets.']),
  '',
  '## Review warnings',
  '',
  ...(warnings.length ? warnings.map(function (warning, index) { return (index + 1) + '. ' + warning; }) : ['No review warnings.']),
  '',
  '## Regeneration',
  '',
  'Run npm run audit:api after changing package exports, compatibility metadata, the API-to-test map or audit overrides. Generated JSON and Markdown reports are committed for inspectable review history.',
  ''
].join('\n');
if (process.argv.includes('--check')) {
  const stale = [];
  if (!fs.existsSync(jsonPath) || fs.readFileSync(jsonPath, 'utf8') !== json) stale.push('reports/public-api-audit.json');
  if (!fs.existsSync(mdPath) || fs.readFileSync(mdPath, 'utf8') !== markdown) stale.push('reports/public-api-audit.md');
  if (stale.length) {
    console.error('Public API audit is stale. Run npm run audit:api.');
    stale.forEach(function (file) { console.error('  ' + file); });
    process.exit(1);
  }
} else {
  fs.writeFileSync(jsonPath, json);
  fs.writeFileSync(mdPath, markdown);
}
console.log('Public API audit: ' + (errors.length ? 'FAIL' : 'PASS'));
console.log('  Package exports: ' + entries.length + '; review required: ' + report.reviewRequiredCount + '; warnings: ' + warnings.length);
console.log('  LuciadRIA: ' + (luciad.capabilities || []).length + ' domain rows (' + luciad.inventoryStatus + ')');
if (errors.length) process.exit(1);
