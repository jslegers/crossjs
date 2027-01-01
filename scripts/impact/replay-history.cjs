'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function evaluateReplay(entry, plan) {
  const problems = [];
  const selectedJobs = Array.isArray(plan.selectedJobs) ? plan.selectedJobs : [];
  const observedJobs = new Set(Array.isArray(entry.observedJobs) ? entry.observedJobs : []);
  const failedJobs = Array.isArray(entry.failedJobs) ? entry.failedJobs : [];
  const missingSelectedJobs = selectedJobs.filter(job => !observedJobs.has(job));
  const omittedFailedJobs = failedJobs.filter(job => !selectedJobs.includes(job));

  if (!entry.head || plan.head !== entry.head) problems.push('Historical head SHA does not match the replayed plan.');
  if (!entry.base || plan.base !== entry.base) problems.push('Historical base SHA does not match the replayed plan.');
  if (entry.ciConclusion !== 'success') problems.push('Historical full CI did not conclude successfully.');
  if (!entry.ciRun) problems.push('Historical CI run identity is missing.');
  if (!Array.isArray(entry.observedJobs) || entry.observedJobs.length === 0) problems.push('Observed CI job inventory is missing.');
  if (!Array.isArray(plan.changedFiles) || plan.changedFiles.length === 0) problems.push('Historical changed-file evidence is missing.');
  if (missingSelectedJobs.length) problems.push('Planner selected jobs absent from historical CI: ' + missingSelectedJobs.join(', '));
  if (omittedFailedJobs.length) problems.push('Planner would omit historically failed jobs: ' + omittedFailedJobs.join(', '));

  return {
    id: entry.id,
    ciRun: entry.ciRun,
    passed: problems.length === 0,
    changedFileCount: (plan.changedFiles || []).length,
    tier: plan.tier,
    fallback: plan.fallback,
    selectedJobs,
    omittedJobs: plan.omittedJobs || [],
    focusedTests: plan.focusedTests || [],
    contractFixtures: plan.contractFixtures || [],
    affectedAreas: plan.affectedAreas || [],
    dependencyRules: plan.dependencyRules || [],
    dependencyGraphDependants: plan.dependencyGraphDependants || [],
    missingSelectedJobs,
    omittedFailedJobs,
    problems
  };
}

function replayEntry(entry, plannerPath) {
  const child = spawnSync(process.execPath, [
    plannerPath,
    '--base', entry.base,
    '--head', entry.head
  ], { encoding: 'utf8' });
  if (child.error || child.status !== 0) {
    return {
      id: entry.id,
      ciRun: entry.ciRun,
      passed: false,
      problems: ['Impact planner failed: ' + (child.error ? child.error.message : child.stderr || 'non-zero exit')]
    };
  }
  let plan;
  try {
    plan = JSON.parse(child.stdout);
  } catch (error) {
    return {
      id: entry.id,
      ciRun: entry.ciRun,
      passed: false,
      problems: ['Impact planner did not emit valid JSON: ' + error.message]
    };
  }
  return evaluateReplay(entry, plan);
}

function main() {
  const manifestPath = path.join(__dirname, '../../conformance/impact-history.json');
  const plannerPath = path.join(__dirname, 'plan-ci.cjs');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!manifest || manifest.schemaVersion !== 1 || !Array.isArray(manifest.entries) || !manifest.entries.length) {
    throw new Error('Historical impact manifest is missing or malformed.');
  }
  const results = manifest.entries.map(entry => replayEntry(entry, plannerPath));
  const report = {
    schemaVersion: 1,
    planner: 'crossjs-impact-planner',
    mode: 'historical-replay',
    passed: results.every(result => result.passed),
    entries: results
  };
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  if (!report.passed) process.exitCode = 1;
}

if (require.main === module) main();
module.exports = { evaluateReplay, replayEntry };
