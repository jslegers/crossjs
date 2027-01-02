'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '../..');
const policy = JSON.parse(fs.readFileSync(path.join(root, '.github/ai-development-policy.json'), 'utf8'));
const agents = fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8');
const parallelPolicy = fs.readFileSync(path.join(root, 'docs/AGENT-PARALLEL-AND-FAILURE-POLICY.md'), 'utf8');

test('machine policy requires autonomous continuation while safe work remains', () => {
  const autonomy = policy.autonomy;
  assert.equal(autonomy.automaticWorkSelection, true);
  assert.equal(autonomy.automaticDependencyUnblocking, true);
  assert.equal(autonomy.idleAgentWork.enabled, true);
  assert.equal(autonomy.idleAgentWork.humanReassignmentRequired, false);
  assert.equal(autonomy.idleAgentWork.noIdleGap, true);
  assert.equal(autonomy.idleAgentWork.continueWithNextSafeWorkWhileBlocked, true);
  assert.equal(autonomy.executionOrderLoop.enabled, true);
  assert.equal(autonomy.executionOrderLoop.noIdleGap, true);
  assert.equal(autonomy.noIdleHumanInputGate.enabled, true);
  assert.equal(autonomy.noIdleHumanInputGate.forbidIdleOrWaitForRoutineReassignment, true);
  assert.equal(autonomy.noIdleHumanInputGate.neverTreatUnrunOrActionRequiredChecksAsPassed, true);
  assert.match(autonomy.noIdleHumanInputGate.humanInputOnlyWhen, /no issue can be repaired, no work item can be advanced/);
});

test('repository agent instructions enforce the same no-idle human-input gate', () => {
  assert.match(agents, /No-idle \/ human-input gate \(mandatory\)/);
  assert.match(agents, /Ask for human input only after a fresh audit/);
  assert.match(agents, /continue with disjoint safe work/);
});

test('parallel-agent policy requires execution-order continuation and durable handoffs', () => {
  assert.match(parallelPolicy, /No-idle \/ human-input gate \(mandatory\)/);
  assert.match(parallelPolicy, /Autonomous execution-order continuation \(mandatory\)/);
  assert.match(parallelPolicy, /no issue can be repaired/);
  assert.match(parallelPolicy, /Every switch and skipped candidate must include a concrete reason/);
});
