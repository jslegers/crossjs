'use strict';

/**
 * ENG-CI-001 first draft: dependency-complete CI gate checker.
 *
 * Validates:
 * 1) Policy file is well-formed.
 * 2) Gate job in ci.yml `needs` every required job (dependency closure).
 * 3) Optional: evaluate a test-run ledger and fail closed on required failures.
 *
 * No production dependencies. Pure Node.
 */

const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
const DEFAULT_POLICY = path.join(root, 'conformance/ci/dependency-complete-gate-policy.json');
const DEFAULT_WORKFLOW = path.join(root, '.github/workflows/ci.yml');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function extractGateNeeds(workflowSource, gateJob) {
  // Lightweight YAML-aware extraction without a YAML dependency:
  // find `  gateJob:` then the following `    needs:` list until indentation drops.
  const lines = workflowSource.split(/\r?\n/);
  const jobHeader = new RegExp('^  ' + gateJob.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ':\\s*$');
  let i = 0;
  while (i < lines.length && !jobHeader.test(lines[i])) i += 1;
  if (i >= lines.length) {
    throw new Error('Gate job not found in workflow: ' + gateJob);
  }
  i += 1;
  // Skip name/if until needs
  while (i < lines.length) {
    const line = lines[i];
    if (/^  [A-Za-z0-9_-]+:\s*$/.test(line)) break; // next job
    if (/^\s+needs:\s*$/.test(line)) {
      i += 1;
      const needs = [];
      while (i < lines.length) {
        const item = lines[i];
        const m = /^\s+-\s+([A-Za-z0-9_-]+)\s*$/.exec(item);
        if (m) {
          needs.push(m[1]);
          i += 1;
          continue;
        }
        break;
      }
      return needs;
    }
    if (/^\s+needs:\s*\[(.*)\]\s*$/.test(line)) {
      const inner = line.replace(/^\s+needs:\s*\[(.*)\]\s*$/, '$1');
      return inner.split(',').map(s => s.trim()).filter(Boolean);
    }
    i += 1;
  }
  throw new Error('needs list not found for gate job: ' + gateJob);
}

function validatePolicy(policy) {
  const failures = [];
  if (!policy || policy.schema_version !== 1) failures.push('policy.schema_version must be 1');
  if (!policy.gate_job) failures.push('policy.gate_job is required');
  if (!Array.isArray(policy.required_jobs) || policy.required_jobs.length === 0) {
    failures.push('policy.required_jobs must be a non-empty array');
  }
  return failures;
}

function validateDependencyClosure(policy, workflowSource) {
  const failures = [];
  const needs = extractGateNeeds(workflowSource, policy.gate_job);
  const needSet = new Set(needs);
  for (const job of policy.required_jobs) {
    if (!needSet.has(job)) {
      failures.push('gate job "' + policy.gate_job + '" does not need required job "' + job + '"');
    }
  }
  return { needs, failures };
}

/**
 * Evaluate ledger job results against the policy.
 * Skipped jobs are acceptable in this first draft when listed as required
 * (impact planner intentionally excludes them via job if-conditions). Failures,
 * cancellations, and timeouts of required jobs always fail the gate.
 */
function evaluateLedger(policy, ledger) {
  const failures = [];
  if (!ledger || typeof ledger !== 'object') {
    return { failures: ['ledger is missing or not an object'], results: {} };
  }
  const jobs = ledger.jobs || {};
  const results = {};
  for (const job of policy.required_jobs) {
    const entry = jobs[job];
    const result = entry && typeof entry.result === 'string' ? entry.result : 'missing';
    results[job] = result;
    if (result === 'missing') {
      failures.push('required job "' + job + '" missing from ledger');
      continue;
    }
    if ((policy.failure_results || []).includes(result)) {
      failures.push('required job "' + job + '" ended with ' + result);
    }
  }
  for (const field of policy.provenance_fields || []) {
    if (field === 'jobs') continue;
    if (ledger[field] === undefined || ledger[field] === null || ledger[field] === '') {
      failures.push('ledger missing provenance field "' + field + '"');
    }
  }
  return { failures, results };
}

function run(options = {}) {
  const policyPath = options.policyPath || DEFAULT_POLICY;
  const workflowPath = options.workflowPath || DEFAULT_WORKFLOW;
  const ledgerPath = options.ledgerPath || null;
  const policy = readJson(policyPath);
  const policyFailures = validatePolicy(policy);
  const workflowSource = fs.readFileSync(workflowPath, 'utf8');
  const closure = validateDependencyClosure(policy, workflowSource);
  let ledgerEval = { failures: [], results: {} };
  if (ledgerPath) {
    ledgerEval = evaluateLedger(policy, readJson(ledgerPath));
  }
  const failures = [...policyFailures, ...closure.failures, ...ledgerEval.failures];
  return {
    ok: failures.length === 0,
    policyPath,
    workflowPath,
    gateJob: policy.gate_job,
    requiredJobs: policy.required_jobs,
    gateNeeds: closure.needs,
    ledgerResults: ledgerEval.results,
    failures
  };
}

function main(argv = process.argv.slice(2)) {
  let ledgerPath = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--ledger' && argv[i + 1]) {
      ledgerPath = path.resolve(argv[++i]);
    }
  }
  const report = run({ ledgerPath });
  if (!report.ok) {
    console.error('dependency-complete gate FAILED');
    for (const failure of report.failures) console.error(' - ' + failure);
    process.exitCode = 1;
    return report;
  }
  console.log('dependency-complete gate OK');
  console.log('gate job:', report.gateJob);
  console.log('required jobs closed:', report.requiredJobs.length);
  if (ledgerPath) {
    console.log('ledger evaluated for', Object.keys(report.ledgerResults).length, 'required jobs');
  }
  return report;
}

if (require.main === module) {
  main();
}

module.exports = {
  extractGateNeeds,
  validatePolicy,
  validateDependencyClosure,
  evaluateLedger,
  run,
  main
};
