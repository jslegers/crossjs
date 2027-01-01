#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '../..');
const SOURCE = 'conformance/documentation-registry.json';
const OUTPUT = 'docs/DOCUMENTATION-ARCHITECTURE.md';
const ALLOWED_STATUS = new Set([
  'generated_and_validated','machine_source_manual_markdown_sync',
  'machine_registry_with_manual_publications','machine_source_with_manual_narrative',
  'partially_generated_and_audited','mixed_machine_and_ci_evidence',
  'human_authored_summary','human_authored_release_record','manual_navigation'
]);
const ALLOWED_AUTHORITY = new Set([
  'machine_registry','human_readable_normative_source','source_and_generated_inventory',
  'machine_registry_and_ci','human_authored_with_machine_references',
  'human_authored_release_record','human_authored_navigation'
]);
const AUTHORITY_STATUSES = {
  machine_registry: new Set(['generated_and_validated','machine_source_manual_markdown_sync','machine_registry_with_manual_publications','machine_source_with_manual_narrative']),
  human_readable_normative_source: new Set(['human_authored_summary']),
  source_and_generated_inventory: new Set(['generated_and_validated','partially_generated_and_audited']),
  machine_registry_and_ci: new Set(['mixed_machine_and_ci_evidence']),
  human_authored_with_machine_references: new Set(['human_authored_summary']),
  human_authored_release_record: new Set(['human_authored_release_record']),
  human_authored_navigation: new Set(['manual_navigation'])
};
function read(root, file) { return JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')); }
function isInside(root, target) {
  const relative = path.relative(root, target);
  return relative === '' || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative));
}
function normalizePattern(pattern) {
  if (typeof pattern !== 'string' || !pattern.trim()) throw new Error('Path patterns must be non-empty strings.');
  const normalized = pattern.replaceAll('\\', '/');
  if (normalized.startsWith('/') || /^[A-Za-z]:/.test(normalized) || normalized.split('/').includes('..')) {
    throw new Error('Path pattern escapes repository root: ' + pattern);
  }
  return normalized.replace(/^\.\//, '');
}
function globToRegExp(pattern) {
  let out = '^';
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '*' && pattern[i + 1] === '*') {
      i++;
      if (pattern[i + 1] === '/') { i++; out += '(?:.*/)?'; }
      else out += '.*';
    } else if (c === '*') out += '[^/]*';
    else if (c === '?') out += '[^/]';
    else out += c.replace(/[|\\{}()[\]^$+?.]/g, '\\$&');
  }
  return new RegExp(out + '$');
}
function walkFiles(root, directory = '', output = []) {
  const absolute = path.join(root, directory);
  for (const entry of fs.readdirSync(absolute, { withFileTypes: true }).sort((a,b)=>a.name.localeCompare(b.name))) {
    if (directory === '' && ['.git','node_modules'].includes(entry.name)) continue;
    const relative = directory ? directory + '/' + entry.name : entry.name;
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) walkFiles(root, relative, output);
    else if (entry.isFile()) output.push(relative);
  }
  return output;
}
function expandPathPattern(root, rawPattern, allFiles) {
  const pattern = normalizePattern(rawPattern);
  const hasGlob = /[*?]/.test(pattern);
  const absolute = path.resolve(root, pattern);
  if (!isInside(root, absolute)) throw new Error('Path pattern escapes repository root: ' + rawPattern);
  if (!hasGlob) {
    if (!fs.existsSync(absolute)) throw new Error('Declared path does not exist: ' + pattern);
    const stat = fs.statSync(absolute);
    if (!stat.isFile() && !stat.isDirectory()) throw new Error('Declared path is not a file or directory: ' + pattern);
    return stat.isDirectory() ? allFiles.filter(p => p.startsWith(pattern.replace(/\/$/, '') + '/')) : [pattern];
  }
  const matcher = globToRegExp(pattern);
  const matches = allFiles.filter(p => matcher.test(p));
  if (!matches.length) throw new Error('Declared glob matches no tracked-tree files: ' + pattern);
  return matches;
}
function validate(root, data) {
  const errors = [], ids = new Set(), outputOwners = new Map();
  if (!data || data.schema_version !== 1) errors.push('Unsupported documentation registry schema_version.');
  if (!Array.isArray(data?.entries) || data.entries.length === 0) errors.push('Documentation registry entries must be a non-empty array.');
  if (!data?.policy || !Array.isArray(data.policy.principles) || !Array.isArray(data.policy.change_protocol) || !data.policy.archive_policy) {
    errors.push('Documentation registry policy is incomplete.');
  }
  if (!Array.isArray(data?.known_gaps)) errors.push('Documentation registry known_gaps must be an array.');
  let allFiles = [];
  try { allFiles = walkFiles(root); } catch (error) { errors.push('Unable to inventory repository files: ' + error.message); }
  for (const entry of data?.entries || []) {
    const label = entry?.id || '<missing-id>';
    if (typeof entry.id !== 'string' || !entry.id.trim() || ids.has(entry.id)) errors.push('Missing or duplicate documentation entry ID: ' + label);
    ids.add(entry.id);
    if (typeof entry.title !== 'string' || !entry.title.trim() || typeof entry.authority !== 'string' ||
        typeof entry.status !== 'string' || typeof entry.update_trigger !== 'string' || !entry.update_trigger.trim()) {
      errors.push('Incomplete documentation entry: ' + label);
    }
    if (!ALLOWED_AUTHORITY.has(entry.authority)) errors.push('Unknown documentation authority: ' + label + ' (' + entry.authority + ')');
    if (!ALLOWED_STATUS.has(entry.status)) errors.push('Unknown documentation status: ' + label + ' (' + entry.status + ')');
    if (AUTHORITY_STATUSES[entry.authority] && !AUTHORITY_STATUSES[entry.authority].has(entry.status)) errors.push('Documentation authority/status mismatch: ' + label + ' (' + entry.authority + ' => ' + entry.status + ')');
    for (const field of ['source_paths','output_paths']) {
      if (!Array.isArray(entry[field]) || !entry[field].length || entry[field].some(p => typeof p !== 'string' || !p.trim())) {
        errors.push('Missing or invalid ' + field + ': ' + label);
      }
    }
    const expanded = {source:[], output:[]};
    for (const [field, key] of [['source_paths','source'],['output_paths','output']]) {
      for (const pattern of entry[field] || []) {
        try {
          const matches = expandPathPattern(root, pattern, allFiles);
          expanded[key].push(...matches);
          if (key === 'output') for (const match of matches) {
            if (outputOwners.has(match)) errors.push('Output path has multiple owners: ' + match + ' (' + outputOwners.get(match) + ', ' + label + ')');
            else outputOwners.set(match, label);
          }
        } catch (error) { errors.push(label + ': ' + error.message); }
      }
    }
    if (entry.generator_paths !== undefined) {
      if (!Array.isArray(entry.generator_paths) || entry.generator_paths.length === 0) errors.push('generator_paths must be a non-empty array when supplied: ' + label);
      else for (const generator of entry.generator_paths) {
        try {
          const matches = expandPathPattern(root, generator, allFiles);
          if (matches.length !== 1 || !fs.statSync(path.join(root, matches[0])).isFile()) errors.push('Generator must resolve to one file: ' + generator + ' (' + label + ')');
        } catch (error) { errors.push(label + ': invalid generator: ' + error.message); }
      }
    } else if (typeof entry.generator === 'string' && /^(?:[\w.-]+\/)+[\w.-]+\.(?:cjs|mjs|js|py|sh)$/.test(entry.generator)) {
      try {
        const matches = expandPathPattern(root, entry.generator, allFiles);
        if (matches.length !== 1 || !fs.statSync(path.join(root, matches[0])).isFile()) errors.push('Generator must resolve to one file: ' + entry.generator);
      } catch (error) { errors.push(label + ': invalid generator: ' + error.message); }
    }
    if (!Array.isArray(entry.validation) || !entry.validation.length || entry.validation.some(x => typeof x !== 'string' || !x.trim())) {
      errors.push('Missing or invalid validation commands: ' + label);
    }
    if (expanded.source.length && expanded.output.length) {
      const overlap = expanded.output.filter(p => expanded.source.includes(p));
      if (overlap.length && !['human_readable_normative_source','human_authored_with_machine_references','human_authored_release_record','human_authored_navigation','machine_registry_and_ci'].includes(entry.authority)) {
        errors.push('Source/output overlap requires an explicitly human/CI-owned authority: ' + label + ' (' + overlap.join(', ') + ')');
      }
    }
  }
  for (const gap of data?.known_gaps || []) if (typeof gap !== 'string' || !gap.trim()) errors.push('Invalid known gap.');
  return errors;
}
function render(data) {
  const rows = data.entries.map(e => '| ' + [e.id,e.title,e.authority,e.status,e.source_paths.join('<br>'),e.output_paths.join('<br>'),e.generator || '—'].map(v => String(v).replaceAll('|','\\\\|')).join(' | ') + ' |').join('\n');
  return '# CrossJS Documentation Architecture\n\n**Generated from:** conformance/documentation-registry.json.\n\n## Purpose\n\nThis registry makes documentation ownership explicit. Machine-readable records and source code are authoritative wherever designated; Markdown is generated where automation exists and remains explicitly human-authored only where narrative judgment or release curation is required. The registry is an initial inventory, not a claim that every repository document has already been migrated.\n\n## Authority and generation inventory\n\n| ID | Knowledge area | Authority | Current status | Sources | Publications | Generator |\n|---|---|---|---|---|---|---|\n' + rows + '\n\n## Required update lifecycle\n\n' + data.policy.change_protocol.map((x,i)=>(i+1)+'. '+x).join('\n') + '\n\n## Core policies\n\n' + data.policy.principles.map(x=>'- '+x).join('\n') + '\n\n## Historical archive policy\n\n' + data.policy.archive_policy.principle + ' ' + data.policy.archive_policy.required_before_repository_reset + '\n\n**Automation status:** ' + data.policy.archive_policy.automation_status + '.\n\n## Known gaps\n\n' + data.known_gaps.map(x=>'- '+x).join('\n') + '\n\n## Validation\n\nRun node scripts/docs/generate-documentation-architecture.cjs --check and node --test test/scripts/documentation-architecture.test.cjs. The dedicated workflow validates registry integrity and generated-document freshness.\n';
}
function generate(root=ROOT, check=false) {
  const data=read(root,SOURCE), errors=validate(root,data);
  if(errors.length) throw new Error(errors.join('\n'));
  const output=render(data), target=path.join(root,OUTPUT);
  if(check) { if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==output) throw new Error('Generated documentation is stale: '+OUTPUT); }
  else fs.writeFileSync(target,output);
  return {entries:data.entries.length,errors,output:OUTPUT};
}
if(require.main===module) { try { process.stdout.write(JSON.stringify(generate(ROOT,process.argv.includes('--check')),null,2)+'\n'); } catch(e) { process.stderr.write(e.stack+'\n'); process.exitCode=1; } }
module.exports={validate,render,generate,expandPathPattern,globToRegExp,walkFiles};
