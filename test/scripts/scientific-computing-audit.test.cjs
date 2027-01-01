'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const audit=require('../../conformance/sci-001-scientific-computing-audit.json');

test('SCI-001 audit references repository evidence that exists',()=>{
  assert.equal(audit.schema_version,1);
  assert.equal(audit.id,'SCI-001');
  assert.equal(audit.modules.length,5);
  for(const file of audit.evidence_paths) assert.equal(fs.existsSync(path.resolve(__dirname,'../..',file)),true,file);
  for(const suite of audit.test_evidence.suites) assert.equal(fs.existsSync(path.resolve(__dirname,'../..',suite.path)),true,suite.path);
});
test('SCI-001 distinguishes typed storage from logical dtype metadata',()=>{
  const storage=audit.modules.find(x=>x.id==='numeric-storage-and-dtypes');
  assert.ok(storage.implemented.some(x=>/nine NumericStorage typed-array dtypes/i.test(x)));
  assert.ok(storage.limits.some(x=>/BigInt.*not a NumericStorage or NDArray typed-array dtype/.test(x)));
});
test('SCI-001 records concrete NumPy and SciPy capability gaps',()=>{
  const ndarray=audit.modules.find(x=>x.id==='ndarray-core');
  assert.ok(ndarray.limits.some(x=>/defaults to float64/.test(x)));
  assert.ok(ndarray.limits.some(x=>/No FFT, sparse arrays, signal processing/.test(x)));
  const array=audit.modules.find(x=>x.id==='array-utilities');
  assert.ok(array.implemented.some(x=>/variance and standardDeviation/.test(x)));
  assert.ok(array.limits.some(x=>/no FFT\/Fourier, convolution or spectral transform/.test(x)));
  assert.ok(audit.target_alignment.find(x=>x.target==='SciPy stats').fit.includes('variance/standardDeviation'));
  for(const target of ['SciPy sparse','SciPy fft','SciPy signal','SciPy integrate / optimize / linalg']) {
    assert.ok(audit.target_alignment.some(x=>x.target===target),target);
  }
  assert.ok(audit.target_alignment.find(x=>x.target==='NumPy').fit.includes('Broad NumPy parity is not established'));
});
