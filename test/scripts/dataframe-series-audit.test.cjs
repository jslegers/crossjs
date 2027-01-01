'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const audit=require('../../conformance/df-001-dataframe-series-index-audit.json');

test('DF-001 audit references repository evidence that exists',()=>{
  assert.equal(audit.schema_version,1);
  assert.equal(audit.id,'DF-001');
  assert.equal(audit.modules.length,4);
  for(const file of audit.evidence_paths) assert.equal(fs.existsSync(path.resolve(__dirname,'../..',file)),true,file);
  for(const suite of audit.test_evidence.suites) assert.equal(fs.existsSync(path.resolve(__dirname,'../..',suite.path)),true,suite.path);
});
test('DF-001 records duplicate-label and null/missing/NaN contracts',()=>{
  const text=JSON.stringify(audit);
  for(const term of ['duplicate labels','Cartesian','null','missing','NaN','BigInt']) assert.ok(text.includes(term),term);
  assert.ok(audit.modules.find(x=>x.id==='series').limits.some(x=>/toObject\(\).*duplicate labels overwrite/i.test(x)));
  assert.ok(audit.modules.find(x=>x.id==='arrow-csv-interchange').limits.some(x=>/not Arrow IPC/i.test(x)));
});
test('DF-001 avoids claiming full pandas or Polars parity',()=>{
  assert.match(audit.status,/first-draft/);
  assert.ok(audit.target_alignment.some(x=>x.target==='pandas DataFrame / Series / Index'&&/Full pandas parity is not established/.test(x.fit)));
  assert.ok(audit.target_alignment.some(x=>x.target==='Polars DataFrame / LazyFrame'&&/lazy query plans/.test(x.fit)));
});
