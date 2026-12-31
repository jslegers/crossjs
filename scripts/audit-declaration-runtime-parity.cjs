'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

function matchingBrace(source, start) {
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let index = start; index < source.length; index++) {
    const char = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (char.charCodeAt(0) === 92) escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "'" || char === '"' || char === '`') { quote = char; continue; }
    if (char === '{') depth++;
    else if (char === '}' && --depth === 0) return index;
  }
  throw new Error('Unclosed export list');
}
function splitSpecifiers(body) {
  return body.split(',').map(value => value.trim()).filter(Boolean).map(specifier => {
    const typeOnly = /^type\s+/.test(specifier);
    const value = specifier.replace(/^type\s+/, '').trim();
    const parts = value.split(/\s+as\s+/);
    return { name: parts[parts.length - 1], typeOnly };
  });
}
function splitTopLevelComma(source) {
  const parts = [];
  const stack = [];
  let start = 0, quote = null, escaped = false;
  const pairs = { ')': '(', ']': '[', '}': '{', '>': '<' };
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "'" || char === '"' || char === String.fromCharCode(96)) { quote = char; continue; }
    if (char === '(' || char === '[' || char === '{' || char === '<') stack.push(char);
    else if (pairs[char] && char !== '>' || (char === '>' && source[index - 1] !== '=')) {
      if (stack[stack.length - 1] === pairs[char]) stack.pop();
    } else if (char === ',' && stack.length === 0) {
      parts.push(source.slice(start, index).trim());
      start = index + 1;
    }
  }
  parts.push(source.slice(start).trim());
  return parts.filter(Boolean);
}
function extractDeclarationExports(source) {
  const names = new Set();
  const unsupported = [];
  const pattern = /\bexport\s+(type\s+)?\{/g;
  let match;
  while ((match = pattern.exec(source))) {
    const open = source.indexOf('{', match.index);
    const close = matchingBrace(source, open);
    const block = source.slice(open + 1, close);
    if (!match[1]) for (const item of splitSpecifiers(block)) if (!item.typeOnly) names.add(item.name);
    pattern.lastIndex = close + 1;
  }
  const otherExports = /\bexport\s+(?!type\b|\{|default\b)([^;\n]+)/g;
  while ((match = otherExports.exec(source))) {
    const statement = match[1].trim();
    if (/^(declare\s+)?(const|let|var)\b/.test(statement)) {
      const body = statement.replace(/^(?:declare\s+)?(?:const|let|var)\s+/, '');
      for (const declaration of splitTopLevelComma(body)) {
        const identifier = /^([A-Za-z_$][\w$]*)/.exec(declaration);
        if (identifier) names.add(identifier[1]);
      }
    } else if (/^(declare\s+)?(abstract\s+)?(function|class|enum|namespace)\b/.test(statement)) {
      const identifier = /^(?:declare\s+)?(?:abstract\s+)?(?:function|class|enum|namespace)\s+([A-Za-z_$][\w$]*)/.exec(statement);
      if (identifier) names.add(identifier[1]);
    } else if (/^\*/.test(statement)) {
      const namespace = /^\*\s+as\s+([A-Za-z_$][\w$]*)/.exec(statement);
      if (namespace) names.add(namespace[1]);
      else unsupported.push('star export: ' + statement.slice(0, 100));
    }
    else if (/^=/.test(statement)) names.add('default');
    else if (!/^(?:interface|type)\b/.test(statement) && !/^as\s+namespace\b/.test(statement)) unsupported.push('unclassified export: ' + statement.slice(0, 100));
  }
  if (/\bexport\s+default\b/.test(source)) names.add('default');
  if (/\bexport\s*=/.test(source)) names.add('default');
  return { names: Array.from(names).sort(), unsupported };
}
function extractRuntimeExports(source) {
  const names = new Set();
  const pattern = /\bexport\s+const\s*\{/g;
  let match;
  while ((match = pattern.exec(source))) {
    const open = source.indexOf('{', match.index);
    const close = matchingBrace(source, open);
    for (const item of splitSpecifiers(source.slice(open + 1, close))) names.add(item.name);
    pattern.lastIndex = close + 1;
  }
  if (!names.size && /\bexport\s+default\b/.test(source)) names.add('default');
  return Array.from(names).sort();
}
function compareDeclarationRuntime(declarationSource, runtimeSource) {
  const declaration = extractDeclarationExports(declarationSource);
  const runtime = extractRuntimeExports(runtimeSource);
  const declared = new Set(declaration.names);
  const actual = new Set(runtime);
  return {
    declarationNames: declaration.names,
    runtimeNames: runtime,
    missingInDeclaration: runtime.filter(name => !declared.has(name)),
    missingInRuntime: declaration.names.filter(name => !actual.has(name)),
    unsupportedDeclarationForms: declaration.unsupported
  };
}
function run() {
  const declarationPath = path.join(root, 'types/util-browser.d.ts');
  const runtimePath = path.join(root, 'src/util/index-browser.mjs');
  const result = compareDeclarationRuntime(fs.readFileSync(declarationPath, 'utf8'), fs.readFileSync(runtimePath, 'utf8'));
  const compared = result.declarationNames.length + result.missingInDeclaration.length;
  result.schemaVersion = 1;
  result.scope = 'explicit named exports of the browser-conditioned crossjs/util root';
  result.declaration = 'types/util-browser.d.ts';
  result.runtime = 'src/util/index-browser.mjs';
  result.status = result.missingInDeclaration.length || result.missingInRuntime.length || result.unsupportedDeclarationForms.length ? 'review' : 'matched';
  const reports = path.join(root, 'reports');
  fs.mkdirSync(reports, { recursive: true });
  fs.writeFileSync(path.join(reports, 'declaration-runtime-parity.json'), JSON.stringify(result, null, 2) + '\n');
  const markdown = [
    '# Declaration-to-runtime export parity',
    '',
    '- Scope: **' + result.scope + '**',
    '- Declaration exports: **' + result.declarationNames.length + '**',
    '- Runtime exports: **' + result.runtimeNames.length + '**',
    '- Missing from declarations: **' + result.missingInDeclaration.length + '**',
    '- Missing from runtime: **' + result.missingInRuntime.length + '**',
    '- Unsupported declaration forms: **' + result.unsupportedDeclarationForms.length + '**',
    '',
    '## Differences',
    '',
    ...(result.missingInDeclaration.length ? result.missingInDeclaration.map(name => '- Runtime-only: `' + name + '`') : ['- No runtime-only names.']),
    ...(result.missingInRuntime.length ? result.missingInRuntime.map(name => '- Declaration-only: `' + name + '`') : ['- No declaration-only names.']),
    ...(result.unsupportedDeclarationForms.length ? result.unsupportedDeclarationForms.map(item => '- Review: ' + item) : ['- No unsupported declaration forms in this scoped file.']),
    '',
    'This is a named-export inventory check, not a TypeScript signature, overload, generic, type-compatibility or behavioral check. It currently covers only the browser-conditioned `crossjs/util` root.',
    ''
  ].join('\n');
  fs.writeFileSync(path.join(reports, 'declaration-runtime-parity.md'), markdown);
  console.log('Declaration/runtime parity (' + result.scope + '): ' + result.status);
  console.log('  declarations: ' + result.declarationNames.length + '; runtime: ' + result.runtimeNames.length +
    '; missing declarations: ' + result.missingInDeclaration.length + '; missing runtime: ' + result.missingInRuntime.length);
  if (result.status !== 'matched') process.exitCode = 1;
}
if (require.main === module) run();
module.exports = { matchingBrace, splitSpecifiers, extractDeclarationExports, extractRuntimeExports, compareDeclarationRuntime };
