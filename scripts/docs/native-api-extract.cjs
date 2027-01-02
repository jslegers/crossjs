#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '../..');
const MANIFEST = 'conformance/native-api/sources.json';
const JSON_OUTPUT = 'conformance/native-api/catalog.json';
const VERSIONED_JSON_ROOT = 'conformance/native-api/versions/';
const MARKDOWN_OUTPUT = 'docs/NATIVE-API-CATALOG.md';
const SUPPORTED = new Set([
  'javascript-declarations', 'typescript-declarations', 'cpp-header', 'doxygen-xml',
  'rustdoc-json', 'wasm-text', 'wit', 'json-schema', 'protobuf'
]);

function inside(root, file) {
  const relative = path.relative(root, file);
  return relative === '' || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative));
}
function resolveFile(root, relative) {
  if (typeof relative !== 'string' || !relative.trim()) throw new Error('Source paths must be non-empty strings.');
  const absolute = path.resolve(root, relative);
  if (!inside(root, absolute)) throw new Error('Path escapes repository root: ' + relative);
  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) throw new Error('Source/evidence file does not exist: ' + relative);
  return absolute;
}
function lineAt(text, offset) { return text.slice(0, offset).split('\n').length; }
function add(out, name, kind, signature, line) {
  if (!name) return;
  out.push({ name, kind, ...(signature ? { signature } : {}), ...(line ? { line } : {}) });
}
function extractDeclarations(text, language) {
  const out = [];
  const pattern = /\bexport\s+(?:declare\s+)?(class|interface|type|function|const|enum|namespace|var)\s+([A-Za-z_$][\w$]*)/g;
  let match;
  while ((match = pattern.exec(text))) add(out, match[2], match[1], match[0].replace(/^\s*export\s+/, ''), lineAt(text, match.index));
  if (language === 'javascript') {
    const cjs = /(?:module\.exports\s*=\s*\{|exports\.)([A-Za-z_$][\w$]*)/g;
    while ((match = cjs.exec(text))) add(out, match[1], 'export', null, lineAt(text, match.index));
  }
  return out;
}
function extractCppHeader(text) {
  const out = [];
  let match;
  const types = /\b(class|struct|enum(?:\s+class)?)\s+([A-Za-z_]\w*)/g;
  while ((match = types.exec(text))) add(out, match[2], match[1].replace(/\s+/g, '-'), null, lineAt(text, match.index));
  const classPattern = /\b(class|struct)\s+([A-Za-z_]\w*)[^;{]*\{/g;
  while ((match = classPattern.exec(text))) {
    const className = match[2];
    const bodyStart = classPattern.lastIndex;
    let depth = 1, end = bodyStart;
    while (end < text.length && depth) {
      if (text[end] === '{') depth++;
      else if (text[end] === '}') depth--;
      end++;
    }
    const body = text.slice(bodyStart, end - 1);
    let access = match[1] === 'struct' ? 'public' : 'private';
    let offset = bodyStart;
    for (const line of body.split('\n')) {
      const accessMatch = line.match(/^\s*(public|private|protected)\s*:/);
      if (accessMatch) { access = accessMatch[1]; offset += line.length + 1; continue; }
      if (access === 'public') {
        let method = line.match(/^\s*(?:static\s+)?(?:virtual\s+)?(?:inline\s+)?([A-Za-z_][\w:\s*&<>]*?)\s+([A-Za-z_]\w*)\s*\(([^;{}]*)\)\s*(?:const)?\s*;/);
        if (method) add(out, className + '::' + method[2], 'method', method[2] + '(' + method[3].trim() + ')', lineAt(text, offset));
        else {
          method = line.match(/^\s*(?:explicit\s+)?(~?[A-Za-z_]\w*)\s*\(([^;{}]*)\)\s*;/);
          if (method && (method[1] === className || method[1] === '~' + className)) add(out, className + '::' + method[1], 'constructor', method[1] + '(' + method[2].trim() + ')', lineAt(text, offset));
        }
      }
      offset += line.length + 1;
    }
    classPattern.lastIndex = end;
  }
  return out;
}
function xmlText(block, tag) {
  const match = block.match(new RegExp('<' + tag + '[^>]*>([\\s\\S]*?)</' + tag + '>'));
  return match ? match[1].replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').trim() : '';
}
function extractDoxygen(text) {
  const out = [];
  const compounds = /<compounddef\b[^>]*kind="([^"]+)"[\s\S]*?<compoundname>([\s\S]*?)<\/compoundname>/g;
  let match;
  while ((match = compounds.exec(text))) add(out, match[2].replace(/<[^>]+>/g, '').trim(), match[1], null, lineAt(text, match.index));
  const members = /<memberdef\b[^>]*kind="([^"]+)"[\s\S]*?<\/memberdef>/g;
  while ((match = members.exec(text))) {
    const name = xmlText(match[0], 'name');
    const args = xmlText(match[0], 'argsstring');
    add(out, name, match[1], name + args, lineAt(text, match.index));
  }
  return out;
}
function extractRustdoc(value) {
  const out = [];
  const index = value && value.index && typeof value.index === 'object' ? value.index : {};
  const paths = value && value.paths && typeof value.paths === 'object' ? value.paths : {};
  for (const [id, item] of Object.entries(index)) {
    if (!item || item.is_stripped || item.visibility !== 'public' || !item.name) continue;
    const inner = item.inner && typeof item.inner === 'object' ? item.inner : {};
    const kind = Object.keys(inner)[0] || (paths[id] && paths[id].kind) || 'item';
    const pathName = paths[id] && Array.isArray(paths[id].path) ? paths[id].path.join('::') : item.name;
    add(out, pathName, kind, null, null);
  }
  return out;
}
function extractWat(text) {
  const out = [];
  let match;
  const imports = /\(import\s+"([^"]+)"\s+"([^"]+)"\s+\((func|memory|table|global)\b/g;
  while ((match = imports.exec(text))) add(out, match[1] + '.' + match[2], 'import-' + match[3], null, lineAt(text, match.index));
  const exports = /\(export\s+"([^"]+)"\s+\((func|memory|table|global)\b/g;
  while ((match = exports.exec(text))) add(out, match[1], 'export-' + match[2], null, lineAt(text, match.index));
  return out;
}
function extractWit(text) {
  const out = [];
  const clean = text.replace(/\/\/.*$/gm, '');
  let match;
  const types = /\b(world|interface|record|variant|enum|resource|type)\s+([A-Za-z0-9_-]+)/g;
  while ((match = types.exec(clean))) add(out, match[2], match[1], null, lineAt(text, match.index));
  const funcs = /([A-Za-z0-9_-]+)\s*:\s*func\s*\(([^)]*)\)\s*(?:->\s*([^;\n]+))?/g;
  while ((match = funcs.exec(clean))) add(out, match[1], 'function', match[1] + ': func(' + match[2].trim() + ')' + (match[3] ? ' -> ' + match[3].trim() : ''), lineAt(text, match.index));
  return out;
}
function extractJsonSchema(value) {
  const out = [], seen = new Set();
  function visit(schema, prefix, line) {
    if (!schema || typeof schema !== 'object' || seen.has(schema)) return;
    seen.add(schema);
    if (prefix === '') add(out, schema.title || schema.$id || 'root', 'schema', schema.type || null, line || 1);
    for (const key of ['$defs', 'definitions', 'properties']) {
      const entries = schema[key];
      if (!entries || typeof entries !== 'object') continue;
      for (const [name, child] of Object.entries(entries)) {
        const kind = key === 'properties' ? 'property' : 'definition';
        add(out, prefix ? prefix + '.' + name : name, kind, child && (child.type || child.$ref) || null, null);
        visit(child, prefix ? prefix + '.' + name : name, null);
      }
    }
    if (Array.isArray(schema.oneOf)) schema.oneOf.forEach((child, i) => visit(child, prefix + '.oneOf[' + i + ']', null));
    if (Array.isArray(schema.anyOf)) schema.anyOf.forEach((child, i) => visit(child, prefix + '.anyOf[' + i + ']', null));
  }
  visit(value, '', 1);
  return out;
}
function extractProtobuf(text) {
  const out = [];
  let match;
  const pkg = text.match(/\bpackage\s+([A-Za-z0-9_.]+)\s*;/);
  if (pkg) add(out, pkg[1], 'package', null, lineAt(text, pkg.index));
  const decl = /\b(message|enum|service)\s+([A-Za-z_]\w*)\s*\{/g;
  while ((match = decl.exec(text))) add(out, match[2], match[1], null, lineAt(text, match.index));
  const rpc = /\brpc\s+([A-Za-z_]\w*)\s*\(([^)]+)\)\s+returns\s*\(([^)]+)\)/g;
  while ((match = rpc.exec(text))) add(out, match[1], 'rpc', '(' + match[2].trim() + ') returns (' + match[3].trim() + ')', lineAt(text, match.index));
  const field = /^\s*(?:optional|required|repeated)?\s*([A-Za-z_][\w.]*)\s+([A-Za-z_]\w*)\s*=\s*(\d+)\s*;/gm;
  while ((match = field.exec(text))) add(out, match[2], 'field', match[1] + ' = ' + match[3], lineAt(text, match.index));
  return out;
}
function extract(format, text) {
  if (format === 'javascript-declarations') return extractDeclarations(text, 'javascript');
  if (format === 'typescript-declarations') return extractDeclarations(text, 'typescript');
  if (format === 'cpp-header') return extractCppHeader(text);
  if (format === 'doxygen-xml') return extractDoxygen(text);
  if (format === 'rustdoc-json') return extractRustdoc(JSON.parse(text));
  if (format === 'wasm-text') return extractWat(text);
  if (format === 'wit') return extractWit(text);
  if (format === 'json-schema') return extractJsonSchema(JSON.parse(text));
  if (format === 'protobuf') return extractProtobuf(text);
  throw new Error('Unsupported native API source format: ' + format);
}
function validateManifest(root, manifest) {
  if (!manifest || manifest.schema_version !== 1 || typeof manifest.catalog_version !== 'string' || !manifest.catalog_version.trim()) throw new Error('Invalid native API source manifest header.');
  if (!Array.isArray(manifest.records) || !manifest.records.length) throw new Error('Native API source manifest records must be a non-empty array.');
  const ids = new Set();
  for (const record of manifest.records) {
    if (!record || typeof record.id !== 'string' || !record.id.trim() || ids.has(record.id)) throw new Error('Missing or duplicate native API record ID.');
    ids.add(record.id);
    if (!SUPPORTED.has(record.format) || typeof record.language !== 'string' || typeof record.source_version !== 'string' || typeof record.source_kind !== 'string') throw new Error('Incomplete or unsupported source record: ' + record.id);
    resolveFile(root, record.path);
    if (!Array.isArray(record.evidence) || !record.evidence.length) throw new Error('Evidence references are required: ' + record.id);
    for (const evidence of record.evidence) {
      if (!evidence || typeof evidence.kind !== 'string' || !evidence.kind.trim()) throw new Error('Invalid evidence reference: ' + record.id);
      resolveFile(root, evidence.path);
    }
    if (['doxygen-xml', 'rustdoc-json', 'wasm-text'].includes(record.format) && (!record.toolchain || typeof record.toolchain.name !== 'string' || typeof record.toolchain.version !== 'string' || typeof record.toolchain.source_revision !== 'string')) throw new Error('Pinned toolchain name, version and source revision are required: ' + record.id);
    const license = record.license_review;
    if (!license || !['repository-owned', 'upstream-verified', 'review-required'].includes(license.status) || typeof license.note !== 'string' || !license.note.trim() || !Array.isArray(license.evidence)) throw new Error('Explicit license review status is required: ' + record.id);
    for (const evidence of license.evidence) {
      if (!evidence || typeof evidence.kind !== 'string' || !evidence.kind.trim()) throw new Error('Invalid license evidence reference: ' + record.id);
      resolveFile(root, evidence.path);
    }
  }
}
function buildCatalog(root = ROOT) {
  const manifest = JSON.parse(fs.readFileSync(resolveFile(root, MANIFEST), 'utf8'));
  validateManifest(root, manifest);
  const records = manifest.records.map(record => {
    const absolute = resolveFile(root, record.path);
    const source = fs.readFileSync(absolute, 'utf8');
    const symbols = extract(record.format, source).map(({ name, kind, line }) => ({ name, kind, ...(line ? { line } : {}) })).sort((a, b) => a.name.localeCompare(b.name) || a.kind.localeCompare(b.kind));
    return {
      id: record.id,
      language: record.language,
      format: record.format,
      path: record.path,
      source_version: record.source_version,
      source_kind: record.source_kind,
      ...(record.toolchain ? { toolchain: record.toolchain } : {}),
      license_review: record.license_review,
      source_sha256: crypto.createHash('sha256').update(source).digest('hex'),
      evidence: record.evidence,
      license_review: record.license_review,
      symbol_count: symbols.length,
      symbols
    };
  });
  return { schema_version: 1, catalog_version: manifest.catalog_version, generated_from: MANIFEST, records };
}
function renderMarkdown(catalog) {
  const lines = [
    '# Native API catalog', '',
    '**Catalog version:** ' + catalog.catalog_version, '',
    '**Generated from:** ' + catalog.generated_from, '',
    '> Source-derived inventory with provenance links. This is not a compatibility claim, a complete ABI guarantee, or approval to reuse upstream source.', '',
    '## Source inventory', '',
    '| Record | Language / format | Version | Source kind | License review | Symbols | SHA-256 |',
    '|---|---|---|---|---|---:|---|'
  ];
  for (const record of catalog.records) {
    lines.push('| [' + record.id + '](' + record.path + ') | ' + record.language + ' / ' + record.format + ' | ' + record.source_version + ' | ' + record.source_kind + ' | ' + record.license_review.status + ' | ' + record.symbol_count + ' | ' + record.source_sha256 + ' |');
  }
  for (const record of catalog.records) {
    lines.push('', '## ' + record.id, '', 'Source: [' + record.path + '](' + record.path + ')  ', 'Evidence: ' + record.evidence.map(e => '[' + e.kind + '](' + e.path + ')').join(', '), 'License review: ' + record.license_review.status + ' — ' + record.license_review.note + (record.license_review.evidence.length ? '; evidence: ' + record.license_review.evidence.map(e => '[' + e.kind + '](' + e.path + ')').join(', ') : ''), '', 'Symbols: ' + (record.symbols.map(x => "'" + x.name + "'").join(', ') || 'none'));
  }
  lines.push('', '## Extractor boundaries', '', '- JavaScript and TypeScript are declaration inventories; runtime behavior still requires tests.', '- C/C++ headers are conservatively parsed; Doxygen XML is preferred for richer native references.', '- Rust input is rustdoc JSON from a pinned toolchain; record the exact toolchain and source revision.', '- WebAssembly input is WAT emitted from a pinned binary/toolchain; imports/exports do not prove runtime capability.', '- WIT, JSON Schema and Protocol Buffers are contract/schema inputs, not implementation conformance evidence.', '- CI publishes a PR preview artifact. Versioned Markdown is retained under docs/api/<catalog-version>/.', '');
  return lines.join('\n');
}
function generate(root = ROOT, check = false) {
  const catalog = buildCatalog(root);
  const json = JSON.stringify(catalog) + '\n';
  const markdown = renderMarkdown(catalog);
  const versionedJson = VERSIONED_JSON_ROOT + catalog.catalog_version + '/catalog.json';
  const versioned = 'docs/api/' + catalog.catalog_version + '/NATIVE-API-CATALOG.md';
  const versionedMarkdown = '# Native API catalog ' + catalog.catalog_version + '\n\nThis versioned publication contains an immutable machine-readable catalog snapshot.\n\n- [Readable catalog](../../NATIVE-API-CATALOG.md)\n- [Versioned machine-readable catalog](../../../' + versionedJson + ')\n';
  const versionedJsonTarget = path.join(root, versionedJson);
  if (!check && fs.existsSync(versionedJsonTarget) && fs.readFileSync(versionedJsonTarget, 'utf8') !== json) throw new Error('Versioned native API catalog is immutable; increment catalog_version before changing its contents.');
  const outputs = [[JSON_OUTPUT, json], [versionedJson, json], [MARKDOWN_OUTPUT, markdown], [versioned, versionedMarkdown]];
  for (const [file, content] of outputs) {
    const target = path.join(root, file);
    if (check) {
      const actual = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
      if (actual !== content) throw new Error('Native API catalog is stale: ' + file);
    } else {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content);
    }
  }
  return { catalog_version: catalog.catalog_version, records: catalog.records.length, symbols: catalog.records.reduce((n, r) => n + r.symbol_count, 0), outputs: outputs.map(x => x[0]) };
}
if (require.main === module) {
  try { process.stdout.write(JSON.stringify(generate(ROOT, process.argv.includes('--check')), null, 2) + '\n'); }
  catch (error) { process.stderr.write(error.stack + '\n'); process.exitCode = 1; }
}
module.exports = { extract, extractDeclarations, extractCppHeader, extractDoxygen, extractRustdoc, extractWat, extractWit, extractJsonSchema, extractProtobuf, buildCatalog, renderMarkdown, generate, validateManifest };
