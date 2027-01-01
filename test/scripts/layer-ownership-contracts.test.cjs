'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const contracts=require('../../conformance/layer-ownership-contracts.json');
const core=require('../../conformance/core-architecture.json');

test('six-layer contract order and dependency direction are valid',()=>{
  const expected=['env','compat','foundation','domain','interoperability','ecosystems'];
  assert.deepEqual(contracts.ordered_layers.map(x=>x.id),expected);
  assert.deepEqual(contracts.ordered_layers.map(x=>({id:x.id,order:x.order})),core.dependency_model.ordered_layers.map(x=>({id:x.id,order:x.order})));
  const order=new Map(contracts.ordered_layers.map(x=>[x.id,x.order]));
  assert.equal(new Set(expected).size,expected.length);
  for(const layer of contracts.ordered_layers){
    assert.ok(layer.owns.length,layer.id);
    assert.ok(layer.must_not_own.length,layer.id);
    for(const dependency of layer.allowed_layer_dependencies){
      assert.ok(order.has(dependency),dependency);
      assert.ok(order.get(dependency)<=layer.order,layer.id+' -> '+dependency);
    }
    assert.ok(layer.required_contracts.length,layer.id);
  }
});
test('shared is a layerless independent root',()=>{
  assert.equal(contracts.shared.classification,'layerless-independent-root');
  assert.deepEqual(contracts.shared.may_import_layers,[]);
  assert.equal(contracts.shared.may_be_imported_by.length,6);
});
test('boundary contracts have unique ids and valid owners/consumers',()=>{
  const ids=contracts.boundary_contracts.map(x=>x.id);
  assert.equal(new Set(ids).size,ids.length);
  const layers=new Set([...contracts.ordered_layers.map(x=>x.id),'shared']);
  for(const contract of contracts.boundary_contracts){
    assert.ok(layers.has(contract.provider_layer),contract.id);
    for(const consumer of contract.consumer_layers) assert.ok(layers.has(consumer),contract.id+' -> '+consumer);
    assert.ok(contract.required_fields.length,contract.id);
    assert.ok(contract.invariants.length,contract.id);
  }
});
test('global dependency and provider invariants remain explicit',()=>{
  const text=JSON.stringify(contracts.global_invariants);
  for(const phrase of ['No external JavaScript production dependencies','vendor/','complete JavaScript fallback']) assert.ok(text.includes(phrase),phrase);
  assert.match(text,/Storage location.*execution target/);
  assert.equal(contracts.dependency_rules.higher_layer,false);
  assert.equal(contracts.dependency_rules.shared.includes('Every layer may depend on shared'),true);
});
test('middle-layer questions and migration gates are recorded',()=>{
  assert.deepEqual(contracts.open_middle_layer_questions.map(x=>x.id),['MID-001','MID-002','MID-003','MID-004','MID-005','MID-006','MID-007']);
  for(const question of contracts.open_middle_layer_questions){
    assert.equal(question.alternatives.length,3,question.id);
    for(const option of question.alternatives){assert.ok(option.advantages.length,question.id+option.id);assert.ok(option.tradeoffs.length,question.id+option.id);}
  }
  assert.ok(contracts.open_middle_layer_questions.find(x=>x.id==='MID-006').candidate_resolution.includes('shared'));
  assert.ok(contracts.open_middle_layer_questions.find(x=>x.id==='MID-007').candidate_resolution.includes('Column/ValueColumn'));
  assert.ok(contracts.no_source_relocation_until.length>=4);
  assert.equal(contracts.status,'first-draft');
});
test('bottom-up audit evidence referenced by the contract exists',()=>{
  const paths=[
    'conformance/gis-001-geometry-crs-audit.json',
    'conformance/df-001-dataframe-series-index-audit.json',
    'conformance/sci-001-scientific-computing-audit.json',
    'conformance/ml-001-tensor-compute-audit.json'
  ];
  for(const file of paths) assert.equal(fs.existsSync(path.resolve(__dirname,'../..',file)),true,file);
});
