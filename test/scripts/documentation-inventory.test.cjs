'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {audit,generate,isCandidate}=require('../../scripts/docs/documentation-inventory.cjs');
const root=path.resolve(__dirname,'../..');
test('every documentation-like artifact has one or more owners or an explicit policy exclusion',()=>{
  const report=audit(root);
  assert.ok(report.candidate_count>0);
  assert.equal(report.unowned_count,0);
  assert.equal(report.owned_count+report.excluded_count,report.candidate_count);
  assert.ok(report.exclusions.every(x=>x.matched_count>0));
  assert.ok(report.records.every(x=>x.disposition==='owned'));
});
test('new unowned documentation artifacts fail coverage validation',()=>{
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'crossjs-doc-inventory-'));
  try {
    fs.mkdirSync(path.join(temp,'docs'),{recursive:true});
    fs.mkdirSync(path.join(temp,'conformance'),{recursive:true});
    fs.writeFileSync(path.join(temp,'conformance/documentation-registry.json'),JSON.stringify({
      entries:[{id:'DOC-TEST',source_paths:['conformance/documentation-registry.json'],output_paths:['docs/owned.md']}],
      coverage_exclusions:[]
    }));
    fs.writeFileSync(path.join(temp,'docs/owned.md'),'owned');
    fs.writeFileSync(path.join(temp,'docs/unowned.md'),'unowned');
    assert.throws(()=>audit(temp),/Unowned documentation artifacts/);
  } finally { fs.rmSync(temp,{recursive:true,force:true}); }
});
test('generated inventory is current',()=>{
  const result=generate(root,true);
  assert.equal(result.unowned_count,0);
});

test('candidate discovery includes source documentation and repository readmes',()=>{
  assert.equal(isCandidate('docs/CORE-ARCHITECTURE.md'),true);
  assert.equal(isCandidate('src/util/docs/API.md'),true);
  assert.equal(isCandidate('bench/README.md'),true);
  assert.equal(isCandidate('browser-tests/web/README.md'),true);
  assert.equal(isCandidate('vendor/node_modules/acorn/README.md'),true);
  assert.equal(isCandidate('dist/browser/src/util/examples/manifest.json'),false);
  assert.equal(isCandidate('dist/esm/vendor/node_modules/@webqit/realdom/README.md'),false);
  assert.equal(isCandidate('src/util/storage.mjs'),false);
});
