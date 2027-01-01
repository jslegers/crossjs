#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { expandPathPattern, walkFiles } = require('./generate-documentation-architecture.cjs');
const ROOT = path.resolve(__dirname, '../..');
const REGISTRY = 'conformance/documentation-registry.json';
const JSON_OUTPUT = 'conformance/documentation-inventory.json';
const MD_OUTPUT = 'docs/DOCUMENTATION-INVENTORY.md';
function read(root, file) { return JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')); }
function isCandidate(file) {
  const inScope = file.startsWith('docs/') || file.startsWith('conformance/') || file.startsWith('.github/') || /(^|\\/)(?:docs|examples)\\/|(^|\\/)(?:README|CHANGELOG|FEATURES|CONTRIBUTING)\\.md$/i.test(file) || ['README.md','CHANGELOG.md','FEATURES.md','CONTRIBUTING.md'].includes(file);
    ['README.md','CHANGELOG.md','FEATURES.md','CONTRIBUTING.md'].includes(file);
  return inScope && /\\.(?:md|json|ya?ml)$/i.test(file);
}
function audit(root = ROOT) {
  const registry = read(root, REGISTRY);
  const files = walkFiles(root);
  const candidates = files.filter(isCandidate).sort();
  const ownership = new Map();
  for (const entry of registry.entries) {
    for (const field of ['source_paths','output_paths']) for (const pattern of entry[field] || []) {
      const matches = expandPathPattern(root, pattern, files);
      for (const file of matches) if (isCandidate(file)) {
        const owners = ownership.get(file) || [];
        if (!owners.includes(entry.id)) owners.push(entry.id);
        ownership.set(file, owners);
      }
    }
  }
  const exclusions = registry.coverage_exclusions || [];
  const excluded = new Map();
  for (const item of exclusions) {
    if (!item || typeof item.path_pattern !== 'string' || typeof item.reason !== 'string' || !item.reason.trim()) {
      throw new Error('Each coverage exclusion requires path_pattern and a non-empty reason.');
    }
    const matches = expandPathPattern(root, item.path_pattern, files);
    for (const file of matches) if (isCandidate(file)) {
      if (ownership.has(file)) throw new Error('A covered file cannot also be excluded: ' + file);
      if (excluded.has(file)) throw new Error('A file matches multiple coverage exclusions: ' + file);
      excluded.set(file, item.reason);
    }
  }
  const uncovered = candidates.filter(file => !ownership.has(file) && !excluded.has(file));
  if (uncovered.length) throw new Error('Unowned documentation artifacts:\n' + uncovered.join('\n'));
  const records = candidates.map(file => ({
    path: file,
    owners: ownership.get(file) || [],
    disposition: ownership.has(file) ? 'owned' : 'excluded',
    ...(excluded.has(file) ? { exclusion_reason: excluded.get(file) } : {})
  }));
  return {
    schema_version: 1,
    generated_from: REGISTRY,
    candidate_count: candidates.length,
    owned_count: records.filter(x => x.disposition === 'owned').length,
    excluded_count: records.filter(x => x.disposition === 'excluded').length,
    unowned_count: uncovered.length,
    records
  };
}
function renderMarkdown(report) {
  const ownerCounts = new Map();
  for (const item of report.records) for (const owner of item.owners) ownerCounts.set(owner, (ownerCounts.get(owner) || 0) + 1);
  const rows = [...ownerCounts].sort((a,b)=>a[0].localeCompare(b[0])).map(([id,count]) => '| ' + id + ' | ' + count + ' |').join('\n');
  const excluded = report.records.filter(x=>x.disposition==='excluded').map(x=>'- ' + x.path + ': ' + x.exclusion_reason).join('\n') || '- None.';
  return '# CrossJS Documentation Inventory\n\n**Generated from:** conformance/documentation-registry.json.\n\n## Coverage summary\n\n- Documentation-like artifacts inspected: ' + report.candidate_count + '\n- Owned by a registry entry: ' + report.owned_count + '\n- Explicitly excluded by policy: ' + report.excluded_count + '\n- Unowned artifacts: ' + report.unowned_count + '\n\n## Registry coverage\n\n| Registry entry | Artifact references |\n|---|---:|\n' + rows + '\n\n## Explicit exclusions\n\n' + excluded + '\n\nThe machine-readable inventory at conformance/documentation-inventory.json records each candidate path, its owning registry entries and any explicit exclusion rationale. CI fails when a new documentation-like artifact is not owned or explicitly excluded.\n';
}
function generate(root=ROOT, check=false) {
  const report = audit(root);
  const json = JSON.stringify(report,null,2)+'\n';
  const markdown = renderMarkdown(report);
  const outputs = [[JSON_OUTPUT,json],[MD_OUTPUT,markdown]];
  for (const [file,content] of outputs) {
    const target=path.join(root,file);
    if(check) {
      if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==content) throw new Error('Generated documentation inventory is stale: '+file);
    } else {
      fs.mkdirSync(path.dirname(target),{recursive:true});
      fs.writeFileSync(target,content);
    }
  }
  return report;
}
if(require.main===module) {
  try { const result=generate(ROOT,process.argv.includes('--check')); process.stdout.write(JSON.stringify({candidate_count:result.candidate_count,owned_count:result.owned_count,excluded_count:result.excluded_count,unowned_count:result.unowned_count},null,2)+'\n'); }
  catch(error) { process.stderr.write(error.stack+'\n'); process.exitCode=1; }
}
module.exports={audit,generate,renderMarkdown,isCandidate};
