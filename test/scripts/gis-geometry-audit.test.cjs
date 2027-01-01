'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const audit=require('../../conformance/gis-001-geometry-crs-audit.json');

test('GIS-001 audit references repository evidence that exists',()=>{
  assert.equal(audit.schema_version,1);
  assert.equal(audit.id,'GIS-001');
  assert.equal(audit.modules.length,3);
  assert.ok(audit.evidence_paths.length>=15);
  for(const file of audit.evidence_paths) assert.equal(fs.existsSync(path.resolve(__dirname,'../..',file)),true,file);
});
test('GIS-001 separates implemented behavior, limits and architecture candidates',()=>{
  for(const module of audit.modules){
    assert.ok(module.implemented.length,module.id);
    assert.ok(module.limits.length,module.id);
    assert.ok(module.architecture_candidates,module.id);
  }
  assert.ok(audit.modules.find(x=>x.id==='geodesy').limits.some(x=>/geographic\s*↔\s*geocentric/i.test(x)));
  assert.ok(audit.modules.find(x=>x.id==='spatial-indexes').limits.some(x=>/CRS-agnostic/i.test(x)));
  assert.ok(audit.modules.find(x=>x.id==='gltf-interoperability').limits.some(x=>/not the full CesiumJS renderer/i.test(x)));
});
test('GIS-001 test evidence count reconciles with listed suites',()=>{
  const sum=audit.test_evidence.suites.reduce((n,x)=>n+x.cases,0);
  assert.equal(sum,audit.test_evidence.total_cases);
  assert.equal(sum,53);
});
