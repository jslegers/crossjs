'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { extractGateNeeds, validatePolicy, validateDependencyClosure, evaluateLedger, run } =
  require('../../scripts/ci/check-dependency-complete-gate.cjs');
const policy = {
  schema_version:1,gate_job:'test-ledger',planner_job:'impact-plan',planner_output:'execution_jobs',
  required_jobs:['impact-plan','documentation','node','focused-node','browsers','vendor-provenance','report'],
  always_required_jobs:['impact-plan','documentation','vendor-provenance'],
  planner_known_jobs:['documentation','node','focused-node','browsers','report','test-ledger'],
  acceptable_results:['success','skipped'],failure_results:['failure','cancelled','timed_out'],
  replacement_job_groups:[],
  provenance_fields:['commit','runId','runAttempt','event','ref','jobs']
};
function makeLedger(selected, overrides={}) {
  return {
    commit:'abc123',runId:'42',runAttempt:1,event:'pull_request',ref:'refs/pull/203/merge',
    jobs:{
      'impact-plan':{result:'success',outputs:{execution_jobs:JSON.stringify(selected)}},
      documentation:{result:'success'},node:{result:'skipped'},'focused-node':{result:'skipped'},
      browsers:{result:'skipped'},'vendor-provenance':{result:'success'},report:{result:'skipped'},...overrides
    }
  };
}
test('repository policy and gate dependency closure are valid',()=>{
 const r=run(); assert.equal(r.ok,true,r.failures.join('; '));
 assert.ok(r.gateNeeds.includes('focused-node')); assert.ok(r.gateNeeds.includes('vendor-provenance'));
});
test('extractGateNeeds reads block and inline needs lists',()=>{
 assert.deepEqual(extractGateNeeds('jobs:\n  gate:\n    needs:\n      - a\n      - b','gate'),['a','b']);
 assert.deepEqual(extractGateNeeds('jobs:\n  gate:\n    needs: [a, b]','gate'),['a','b']);
});
test('dependency closure rejects missing and unclassified dependencies',()=>{
 const r=validateDependencyClosure({gate_job:'gate',required_jobs:['a']},'jobs:\n  gate:\n    needs: [a, b]');
 assert.ok(r.failures.some(x=>x.includes('unclassified job "b"')));
});
test('policy rejects an always-required job outside required_jobs',()=>{
 assert.ok(validatePolicy({...policy,always_required_jobs:['unknown']}).length);
});
test('docs-only plan permits skipped unselected matrix jobs',()=>{
 assert.deepEqual(evaluateLedger(policy,makeLedger(['documentation','test-ledger'])).failures,[]);
});
test('full-matrix plan rejects skipped selected jobs',()=>{
 const r=evaluateLedger(policy,makeLedger(['documentation','node','browsers','report','test-ledger']));
 assert.ok(r.failures.some(x=>x.includes('node')&&x.includes('selected')));
 assert.ok(r.failures.some(x=>x.includes('browsers')&&x.includes('selected')));
});
test('focused-node replaces node and passes when focused job succeeds',()=>{
 const r=evaluateLedger(policy,makeLedger(['documentation','focused-node','test-ledger'],{'focused-node':{result:'success'}}));
 assert.deepEqual(r.failures,[]);
});
test('mixed plans may select full Node and focused utility jobs additively',()=>{
 const r=evaluateLedger(policy,makeLedger(
  ['documentation','node','focused-node','test-ledger'],
  {node:{result:'success'},'focused-node':{result:'success'}}
 ));
 assert.deepEqual(r.failures,[]);
});
test('always-required job cannot be skipped',()=>{
 const r=evaluateLedger(policy,makeLedger(['documentation','test-ledger'],{documentation:{result:'skipped'}}));
 assert.ok(r.failures.some(x=>x.includes('always-required')));
});
test('malformed, missing, duplicate and unknown planner output fail closed',()=>{
 for(const raw of [null,'not-json','["documentation","surprise"]','["documentation","documentation"]']) {
  const l=makeLedger(['documentation','test-ledger']);
  if(raw===null) delete l.jobs['impact-plan'].outputs.execution_jobs; else l.jobs['impact-plan'].outputs.execution_jobs=raw;
  assert.ok(evaluateLedger(policy,l).failures.length);
 }
});
test('unknown job result status fails closed',()=>{
 const r=evaluateLedger(policy,makeLedger(['documentation','test-ledger'],{node:{result:'neutral'}}));
 assert.ok(r.failures.some(x=>x.includes('unaccepted result "neutral"')));
});
test('failure, cancellation, timeout and missing required jobs fail',()=>{
 for(const status of ['failure','cancelled','timed_out']) {
  const r=evaluateLedger(policy,makeLedger(['documentation','node','test-ledger'],{node:{result:status}}));
  assert.ok(r.failures.some(x=>x.includes(status)));
 }
 const l=makeLedger(['documentation','test-ledger']); delete l.jobs.browsers;
 assert.ok(evaluateLedger(policy,l).failures.some(x=>x.includes('browsers')&&x.includes('missing')));
});
test('missing provenance fails closed',()=>{
 const l=makeLedger(['documentation','test-ledger']); delete l.commit;
 assert.ok(evaluateLedger(policy,l).failures.some(x=>x.includes('commit')));
});
