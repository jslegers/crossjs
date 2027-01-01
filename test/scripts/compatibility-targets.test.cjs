'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const targets=require('../../conformance/compatibility-targets.json');
const landscape=require('../../conformance/ecosystem-landscape.json');

test('compatibility target profiles have unique IDs and complete metadata',()=>{
  const ids=targets.targets.map(x=>x.id);
  assert.equal(new Set(ids).size,ids.length);
  for(const item of targets.targets){
    assert.ok(item.id && item.name && item.category,item.id);
    assert.ok(item.baseline,item.id);
    assert.ok(Array.isArray(item.languages)&&item.languages.length,item.id);
    assert.ok(Array.isArray(item.platforms)&&item.platforms.length,item.id);
    assert.ok(Array.isArray(item.families)&&item.families.length,item.id);
    assert.ok(Array.isArray(item.risks)&&item.risks.length,item.id);
    assert.ok(['candidate-high','candidate-medium','candidate-low'].includes(item.priority),item.id);
    assert.ok(['not-inventoried','domain-inventory-only','interoperability-planned','partial-interoperability-baseline','partial-existing-contracts','reference-only'].includes(item.status),item.id);
  }
});

test('Luciad server, desktop and browser profiles remain distinct',()=>{
  const byId=Object.fromEntries(targets.targets.map(x=>[x.id,x]));
  assert.notEqual(byId['luciad-fusion'].category,byId['luciad-lightspeed'].category);
  assert.ok(byId['luciad-fusion'].families.some(x=>/publication|service delivery/i.test(x)));
  assert.ok(byId['luciad-lightspeed'].families.some(x=>/desktop map|desktop/i.test(x)));
  assert.ok(byId['luciad-ria']);
  assert.ok(byId['cesiumjs']);
  assert.ok(byId['luciad-fusion'].risks.some(x=>/not a browser map SDK/i.test(x)));
});

test('scientific and ML profiles are bounded rather than blanket parity promises',()=>{
  const byId=Object.fromEntries(targets.targets.map(x=>[x.id,x]));
  for(const id of ['scipy','shapely','rasterio','xarray','tensorflow','keras','jax']) assert.ok(byId[id],id);
  for(const family of ['scipy.spatial','scipy.sparse','scipy.signal','scipy.fft','scipy.interpolate','scipy.stats']) assert.ok(byId.scipy.families.includes(family),family);
  assert.ok(byId.scipy.risks.some(x=>/suite-wide parity claim is explicitly out of scope/i.test(x)));
  assert.ok(byId.tensorflow.risks.some(x=>/Full training-framework parity is not implied/i.test(x)));
  assert.ok(byId.keras.risks.some(x=>/inference before training API emulation/i.test(x)));
});

test('cross-language targets are framed as interoperability/reference work',()=>{
  const byId=Object.fromEntries(targets.targets.map(x=>[x.id,x]));
  for(const id of ['julia-tables','r-stars','rust-ndarray','rust-geo','java-jts','cpp-eigen','cpp-xtensor']) assert.ok(byId[id],id);
  for(const id of ['rust-ndarray','rust-geo','java-jts','cpp-eigen','cpp-xtensor']) {
    assert.ok(byId[id].risks.some(x=>/not .*API|not a .*API/i.test(x)),id);
  }
});

test('ecosystem landscape includes distinct Luciad, Rust and Java candidates without rankings',()=>{
  const byId=Object.fromEntries(landscape.categories.map(x=>[x.id,x]));
  const names=landscape.categories.flatMap(x=>(x.candidates||[]).map(c=>c[0]));
  for(const name of ['LuciadFusion','LuciadLightspeed','Keras','ndarray','JTS Topology Suite']) assert.ok(names.includes(name),name);
  assert.ok(byId['rust-ecosystem']);
  assert.ok(byId['java-geospatial']);
  assert.match(landscape.ranking_policy,/No ranks or scores/);
});
