'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const audit=require('../../conformance/ml-001-tensor-compute-audit.json');

test('ML-001 audit points to the active PR and existing declaration/test files',()=>{
  assert.equal(audit.audit_id,'ML-001');
  assert.equal(audit.pr,197);
  for(const file of audit.scope.declaration_paths) assert.equal(fs.existsSync(path.resolve(__dirname,'../..',file)),true,file);
  for(const file of audit.verification.focused_tests) assert.equal(fs.existsSync(path.resolve(__dirname,'../..',file)),true,file);
});
test('ML-001 does not claim Tensor GPU dispatch or external tensor-standard parity',()=>{
  assert.equal(audit.surfaces.find(x=>x.id==='tensor').execution,'CPU only');
  assert.equal(audit.surfaces.find(x=>x.id==='compute-registry').integrated_with_tensor,false);
  assert.equal(audit.surfaces.find(x=>x.id==='transformers-adapter').runtime_dependency,false);
  assert.ok(audit.findings.some(x=>x.id==='ML001-F03'&&x.status==='open'));
  assert.ok(audit.findings.some(x=>x.id==='ML001-F05'&&/CrossJS-specific CPU storage descriptor/.test(x.title)));
});
