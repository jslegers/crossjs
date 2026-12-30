'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const db = require(path.join(root, 'compatibility.json'));
const core = require(path.join(root, 'index.cjs'));
const errors = [];
const warnings = [];
for (const [name, target] of Object.entries(pkg.exports || {})) {
  const paths = typeof target === 'string' ? [target] : Object.values(target).filter(value => typeof value === 'string' && value.startsWith('.'));
  for (const file of paths) {
    if (file.includes('*')) {
      const absolute = path.join(root, file);
      const directory = path.dirname(absolute);
      const parts = path.basename(absolute).split('*');
      const matches = fs.existsSync(directory) && fs.readdirSync(directory).some(entry =>
        entry.startsWith(parts[0]) && entry.endsWith(parts[1])
      );
      if (!matches) errors.push('Wildcard export ' + name + ' has no matching files for ' + file);
    } else if (!fs.existsSync(path.join(root, file))) {
      errors.push('Export ' + name + ' points to missing file ' + file);
    }
  }
}
for (const feature of db.features) {
  if (feature.status === 'planned') continue;
  const parts = feature.id.split('.');
  const domain = parts[0];
  const slug = parts.slice(1).join('-').replace(/[A-Z]/g, match => '-' + match.toLowerCase());
  const candidates = [
    path.join(root, 'src', domain, slug + '.cjs'),
    path.join(root, 'src', domain, 'polyfills', slug + '.cjs'),
    path.join(root, 'src', domain, slug + '.js'),
    path.join(root, 'src', domain, 'cjs', slug + '.cjs')
  ];
  if (!candidates.some(fs.existsSync)) errors.push('Feature ' + feature.id + ' is marked ' + feature.status + ' but has no implementation source');
}
for (const id of Object.keys(core.polyfills)) {
  if (!db.features.some(feature => feature.id === id)) errors.push('Registered core feature ' + id + ' is missing from compatibility.json');
}
const docs = fs.readFileSync(path.join(root, 'docs/API.md'), 'utf8');
const sourceRoot = path.join(root, 'src');
let annotated = 0;
const utilityClasses = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.cjs$/.test(entry.name)) {
      const source = fs.readFileSync(file, 'utf8');
      for (const match of source.matchAll(/\/\*\*([\s\S]*?)\*\//g)) {
        if (!/@publicApi\b/.test(match[1])) continue;
        annotated++;
        if (path.relative(root, file).startsWith('src/util/')) {
          const className = (match[1].match(/@class\s+([^\s*]+)/) || [])[1];
          if (className) utilityClasses.push(className);
        }
        const title = (match[1].match(/@(?:function|class|module)\s+([^\s*]+)/) || [])[1];
        if (title && !docs.includes(title)) errors.push('JSDoc public API entry ' + title + ' missing from docs/API.md (' + path.relative(root, file) + ')');
      }
    }
  }
}
walk(sourceRoot);
if (utilityClasses.length && !docs.includes('## Standalone utility class index')) errors.push('Generated API docs are missing the standalone utility class index; run npm run docs');
for (const className of utilityClasses) {
  if (!docs.includes(`- **${className}**`)) errors.push('Public utility class ' + className + ' missing from generated utility class index');
}
if (!annotated) errors.push('No @publicApi JSDoc annotations found');
if (!docs.includes('Generated JSDoc entries: ' + annotated)) errors.push('API docs are stale; run npm run docs');
const result = {
  status: errors.length ? 'failed' : 'passed',
  publicJSDocEntries: annotated,
  registeredFeatures: Object.keys(core.polyfills).length,
  compatibilityRecords: db.features.length,
  packageExports: Object.keys(pkg.exports || {}).length,
  errors,
  warnings
};
const reports = path.join(root, 'reports');
fs.mkdirSync(reports, { recursive: true });
fs.writeFileSync(path.join(reports, 'api-accuracy.json'), JSON.stringify(result, null, 2) + '\n');
const markdown = [
  '# API accuracy report', '',
  '**Status:** ' + (result.status === 'passed' ? 'PASS' : 'FAIL'), '',
  '| Measure | Count |', '|---|---:|',
  '| Public JSDoc entries | ' + annotated + ' |',
  '| Registered features | ' + result.registeredFeatures + ' |',
  '| Compatibility records | ' + result.compatibilityRecords + ' |',
  '| Package exports | ' + result.packageExports + ' |',
  '', '## Issues', '',
  ...(errors.length ? errors.map((error, index) => (index + 1) + '. ' + error) : ['No API inventory errors found.']),
  '', '## Scope', '',
  'This check validates package export targets, feature-registry implementation paths and generated JSDoc inventory. It does not prove runtime behavior or standards conformance.', ''
].join('\n');
fs.writeFileSync(path.join(reports, 'api-accuracy.md'), markdown);
console.log('API accuracy: ' + (errors.length ? 'FAIL' : 'PASS'));
console.log('  Public JSDoc entries: ' + annotated);
console.log('  Registered features: ' + result.registeredFeatures);
console.log('  Package exports:     ' + result.packageExports);
if (errors.length) {
  console.error('Required actions:');
  errors.forEach((error, index) => console.error('  ' + (index + 1) + '. ' + error));
  process.exit(1);
}
console.log('  Markdown report: reports/api-accuracy.md');
);
      if (!fs.existsSync(directory) || !fs.readdirSync(directory).some(entry => pattern.test(entry))) {
        errors.push('Wildcard export ' + name + ' has no matching files for ' + file);
      }
    } else if (!fs.existsSync(path.join(root, file))) {
      errors.push('Export ' + name + ' points to missing file ' + file);
    }
  }
}
for (const feature of db.features) {
  if (feature.status === 'planned') continue;
  const parts = feature.id.split('.');
  const domain = parts[0];
  const slug = parts.slice(1).join('-').replace(/[A-Z]/g, match => '-' + match.toLowerCase());
  const candidates = [
    path.join(root, 'src', domain, slug + '.cjs'),
    path.join(root, 'src', domain, 'polyfills', slug + '.cjs'),
    path.join(root, 'src', domain, slug + '.js'),
    path.join(root, 'src', domain, 'cjs', slug + '.cjs')
  ];
  if (!candidates.some(fs.existsSync)) errors.push('Feature ' + feature.id + ' is marked ' + feature.status + ' but has no implementation source');
}
for (const id of Object.keys(core.polyfills)) {
  if (!db.features.some(feature => feature.id === id)) errors.push('Registered core feature ' + id + ' is missing from compatibility.json');
}
const docs = fs.readFileSync(path.join(root, 'docs/API.md'), 'utf8');
const sourceRoot = path.join(root, 'src');
let annotated = 0;
const utilityClasses = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.cjs$/.test(entry.name)) {
      const source = fs.readFileSync(file, 'utf8');
      for (const match of source.matchAll(/\/\*\*([\s\S]*?)\*\//g)) {
        if (!/@publicApi\b/.test(match[1])) continue;
        annotated++;
        if (path.relative(root, file).startsWith('src/util/')) {
          const className = (match[1].match(/@class\s+([^\s*]+)/) || [])[1];
          if (className) utilityClasses.push(className);
        }
        const title = (match[1].match(/@(?:function|class|module)\s+([^\s*]+)/) || [])[1];
        if (title && !docs.includes(title)) errors.push('JSDoc public API entry ' + title + ' missing from docs/API.md (' + path.relative(root, file) + ')');
      }
    }
  }
}
walk(sourceRoot);
if (utilityClasses.length && !docs.includes('## Standalone utility class index')) errors.push('Generated API docs are missing the standalone utility class index; run npm run docs');
for (const className of utilityClasses) {
  if (!docs.includes(`- **${className}**`)) errors.push('Public utility class ' + className + ' missing from generated utility class index');
}
if (!annotated) errors.push('No @publicApi JSDoc annotations found');
if (!docs.includes('Generated JSDoc entries: ' + annotated)) errors.push('API docs are stale; run npm run docs');
const result = {
  status: errors.length ? 'failed' : 'passed',
  publicJSDocEntries: annotated,
  registeredFeatures: Object.keys(core.polyfills).length,
  compatibilityRecords: db.features.length,
  packageExports: Object.keys(pkg.exports || {}).length,
  errors,
  warnings
};
const reports = path.join(root, 'reports');
fs.mkdirSync(reports, { recursive: true });
fs.writeFileSync(path.join(reports, 'api-accuracy.json'), JSON.stringify(result, null, 2) + '\n');
const markdown = [
  '# API accuracy report', '',
  '**Status:** ' + (result.status === 'passed' ? 'PASS' : 'FAIL'), '',
  '| Measure | Count |', '|---|---:|',
  '| Public JSDoc entries | ' + annotated + ' |',
  '| Registered features | ' + result.registeredFeatures + ' |',
  '| Compatibility records | ' + result.compatibilityRecords + ' |',
  '| Package exports | ' + result.packageExports + ' |',
  '', '## Issues', '',
  ...(errors.length ? errors.map((error, index) => (index + 1) + '. ' + error) : ['No API inventory errors found.']),
  '', '## Scope', '',
  'This check validates package export targets, feature-registry implementation paths and generated JSDoc inventory. It does not prove runtime behavior or standards conformance.', ''
].join('\n');
fs.writeFileSync(path.join(reports, 'api-accuracy.md'), markdown);
console.log('API accuracy: ' + (errors.length ? 'FAIL' : 'PASS'));
console.log('  Public JSDoc entries: ' + annotated);
console.log('  Registered features: ' + result.registeredFeatures);
console.log('  Package exports:     ' + result.packageExports);
if (errors.length) {
  console.error('Required actions:');
  errors.forEach((error, index) => console.error('  ' + (index + 1) + '. ' + error));
  process.exit(1);
}
console.log('  Markdown report: reports/api-accuracy.md');
