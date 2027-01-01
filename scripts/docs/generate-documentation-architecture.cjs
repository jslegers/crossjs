#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '../..');
const SOURCE = 'conformance/documentation-registry.json';
const OUTPUT = 'docs/DOCUMENTATION-ARCHITECTURE.md';
function read(root, file) { return JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')); }
function validate(root, data) {
  const errors = [], ids = new Set(), owners = new Map();
  const allowed = new Set(['generated_and_validated','machine_source_manual_markdown_sync','machine_registry_with_manual_publications','machine_source_with_manual_narrative','partially_generated_and_audited','mixed_machine_and_ci_evidence','human_authored_summary','human_authored_release_record','manual_navigation']);
  if (data.schema_version !== 1) errors.push('Unsupported documentation registry schema_version.');
  for (const entry of data.entries || []) {
    if (!entry.id || ids.has(entry.id)) errors.push('Missing or duplicate documentation entry ID: ' + entry.id);
    ids.add(entry.id);
    if (!entry.title || !entry.authority || !entry.status || !entry.update_trigger) errors.push('Incomplete documentation entry: ' + entry.id);
    if (!allowed.has(entry.status)) errors.push('Unknown documentation status: ' + entry.id + ' (' + entry.status + ')');
    if (!Array.isArray(entry.source_paths) || !entry.source_paths.length || !Array.isArray(entry.output_paths) || !entry.output_paths.length) errors.push('Missing source/output paths: ' + entry.id);
    for (const p of entry.output_paths || []) {
      if (owners.has(p)) errors.push('Output path has multiple owners: ' + p + ' (' + owners.get(p) + ', ' + entry.id + ')');
      else owners.set(p, entry.id);
      if (!p.includes('**') && !fs.existsSync(path.join(root, p))) errors.push('Declared output does not exist: ' + p);
    }
    for (const p of entry.source_paths || []) if (!p.includes('**') && !fs.existsSync(path.join(root, p))) errors.push('Declared source does not exist: ' + p);
    if (entry.generator && !entry.generator.includes(' and ') && !fs.existsSync(path.join(root, entry.generator))) errors.push('Declared generator does not exist: ' + entry.generator);
    if (!Array.isArray(entry.validation) || !entry.validation.length) errors.push('Missing validation commands: ' + entry.id);
  }
  for (const gap of data.known_gaps || []) if (typeof gap !== 'string' || !gap.trim()) errors.push('Invalid known gap.');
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
module.exports={validate,render,generate};
