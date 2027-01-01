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
  // Build output is generated from canonical source and is not an authored documentation artifact.
  if (file.startsWith('dist/')) return false;
  const inScope = file.startsWith('docs/') || file.startsWith('conformance/') || file.startsWith('.github/') ||
    /(^|\/)(?:docs|examples)\/|(^|\/)(?:README|CHANGELOG|FEATURES|CONTRIBUTING)\.md$/i.test(file) ||
    ['README.md','CHANGELOG.md','FEATURES.md','CONTRIBUTING.md'].includes(file);
  return inScope && /\.(?:md|json|ya?ml)$/i.test(file);
}
function audit(root = ROOT) {
  const registry = read(root, REGISTRY);
  const files = walkFiles(root);
  const candidates = files.filter(isCandidate).sort();
  const ownership = new Map();
  for (const entry of registry.entries) for (const field of ['source_paths','output_paths']) for (const pattern of entry[field] || []) {
    for (const file of expandPathPattern(root, pattern, files)) if (isCandidate(file)) {
      const owners = ownership.get(file) || [];
      if (!owners.includes(entry.id)) owners.push(entry.id);
      ownership.set(file, owners);
    }
  }
  const excluded = new Map(), exclusionReports = [];
  for (const item of registry.coverage_exclusions || []) {
    if (!item || typeof item.path_pattern !== 'string' || typeof item.reason !== 'string' || !item.reason.trim()) {
      throw new Error('Each coverage exclusion requires path_pattern and a non-empty reason.');
    }
    let matched = 0;
    for (const file of expandPathPattern(root, item.path_pattern, files)) if (isCandidate(file)) {
      matched++;
      if (ownership.has(file)) throw new Error('A covered file cannot also be excluded: ' + file);
      if (excluded.has(file)) throw new Error('A file matches multiple coverage exclusions: ' + file);
      excluded.set(file, item.reason);
    }
    exclusionReports.push({path_pattern:item.path_pattern,reason:item.reason,matched_count:matched});
  }
  const uncovered = candidates.filter(file => !ownership.has(file) && !excluded.has(file));
  if (uncovered.length) throw new Error('Unowned documentation artifacts:\n' + uncovered.join('\n'));
  const records = candidates.filter(file => ownership.has(file)).map(file => ({
    path:file, owners:ownership.get(file), disposition:'owned'
  }));
  return {
    schema_version:1, generated_from:REGISTRY, candidate_count:candidates.length,
    owned_count:records.length, excluded_count:excluded.size, unowned_count:uncovered.length,
    records, exclusions:exclusionReports
  };
}
function renderMarkdown(report) {
  const counts = new Map();
  for (const item of report.records) for (const owner of item.owners) counts.set(owner,(counts.get(owner)||0)+1);
  const rows = [...counts].sort((a,b)=>a[0].localeCompare(b[0])).map(([id,count])=>'| '+id+' | '+count+' |').join('\n');
  const exclusions = report.exclusions.map(x=>'- '+x.path_pattern+' ('+x.matched_count+' artifact(s)): '+x.reason).join('\n') || '- None.';
  return '# CrossJS Documentation Inventory\n\n**Generated from:** conformance/documentation-registry.json.\n\n## Coverage summary\n\n- Documentation-like artifacts inspected: '+report.candidate_count+'\n- Owned by a registry entry: '+report.owned_count+'\n- Explicitly excluded by policy: '+report.excluded_count+'\n- Unowned artifacts: '+report.unowned_count+'\n\n## Registry coverage\n\n| Registry entry | Artifact references |\n|---|---:|\n'+rows+'\n\n## Explicit exclusions\n\n'+exclusions+'\n\nThe machine-readable inventory at conformance/documentation-inventory.json records each owned candidate path and its registry owners. Excluded paths are intentionally not enumerated in this publication. CI fails when a new documentation-like artifact is not owned or explicitly excluded.\n';
}
function generate(root=ROOT,check=false) {
  const report=audit(root), json=JSON.stringify(report,null,2)+'\n', markdown=renderMarkdown(report);
  for (const [file,content] of [[JSON_OUTPUT,json],[MD_OUTPUT,markdown]]) {
    const target=path.join(root,file);
    if(check) {
      const actual=fs.existsSync(target)?fs.readFileSync(target,'utf8'):'';
      if(actual!==content) {
        let firstDifference=0;
        while(firstDifference<actual.length&&firstDifference<content.length&&actual[firstDifference]===content[firstDifference]) firstDifference++;
        throw new Error('Generated documentation inventory is stale: '+file+' (first difference '+firstDifference+'; actual length '+actual.length+'; expected length '+content.length+'; actual excerpt '+JSON.stringify(actual.slice(Math.max(0,firstDifference-80),firstDifference+160))+'; expected excerpt '+JSON.stringify(content.slice(Math.max(0,firstDifference-80),firstDifference+160))+')');
      }
    } else {
      fs.mkdirSync(path.dirname(target),{recursive:true});
      fs.writeFileSync(target,content);
    }
  }
  return report;
}
if(require.main===module) {
  try {
    const result=generate(ROOT,process.argv.includes('--check'));
    process.stdout.write(JSON.stringify({candidate_count:result.candidate_count,owned_count:result.owned_count,excluded_count:result.excluded_count,unowned_count:result.unowned_count},null,2)+'\n');
  } catch(error) { process.stderr.write(error.stack+'\n'); process.exitCode=1; }
}
module.exports={audit,generate,renderMarkdown,isCandidate};
