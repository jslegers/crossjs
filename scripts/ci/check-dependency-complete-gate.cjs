'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..', '..');
const DEFAULT_POLICY = path.join(root, 'conformance/ci/dependency-complete-gate-policy.json');
const DEFAULT_WORKFLOW = path.join(root, '.github/workflows/ci.yml');
function readJson(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }
function extractGateNeeds(source, gateJob) {
  const lines = source.split(/\r?\n/);
  const escaped = gateJob.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const header = new RegExp('^  ' + escaped + ':\\s*$');
  let i = 0;
  while (i < lines.length && !header.test(lines[i])) i++;
  if (i === lines.length) throw new Error('Gate job not found: ' + gateJob);
  for (i++; i < lines.length && !/^  [A-Za-z0-9_-]+:\s*$/.test(lines[i]); i++) {
    if (/^\s+needs:\s*$/.test(lines[i])) {
      const needs = [];
      for (i++; i < lines.length; i++) {
        const match = /^\s+-\s+([A-Za-z0-9_-]+)\s*$/.exec(lines[i]);
        if (!match) break;
        needs.push(match[1]);
      }
      return needs;
    }
    const inline = /^\s+needs:\s*\[(.*)\]\s*$/.exec(lines[i]);
    if (inline) return inline[1].split(',').map(x => x.trim()).filter(Boolean);
  }
  throw new Error('needs list not found for gate job: ' + gateJob);
}
function validatePolicy(policy) {
  const failures = [];
  if (!policy || policy.schema_version !== 1) failures.push('policy.schema_version must be 1');
  if (!policy || typeof policy.gate_job !== 'string' || !policy.gate_job) failures.push('policy.gate_job is required');
  for (const field of ['required_jobs','acceptable_results','failure_results','provenance_fields','always_required_jobs','planner_known_jobs','replacement_job_groups']) {
    if (!Array.isArray(policy && policy[field])) failures.push('policy.' + field + ' must be an array');
  }
  if (Array.isArray(policy && policy.required_jobs) && !policy.required_jobs.length) failures.push('policy.required_jobs must be non-empty');
  const required = new Set((policy && policy.required_jobs) || []);
  for (const job of (policy && policy.always_required_jobs) || []) if (!required.has(job)) failures.push('always-required job "' + job + '" is not in required_jobs');
  for (const group of (policy && policy.replacement_job_groups) || []) {
    if (!Array.isArray(group) || group.length < 2) failures.push('replacement job groups must contain at least two job names');
    else for (const job of group) if (!required.has(job)) failures.push('replacement job "' + job + '" is not in required_jobs');
  }
  if (policy && policy.planner_job && !required.has(policy.planner_job)) failures.push('planner_job must be included in required_jobs');
  return failures;
}
function validateDependencyClosure(policy, source) {
  const needs = extractGateNeeds(source, policy.gate_job);
  const failures = [];
  const needSet = new Set(needs);
  for (const job of policy.required_jobs || []) if (!needSet.has(job)) failures.push('gate job "' + policy.gate_job + '" does not need required job "' + job + '"');
  for (const job of needs) if (!(policy.required_jobs || []).includes(job)) failures.push('gate job needs unclassified job "' + job + '"');
  return { needs, failures };
}
function readPlannerExecutionJobs(policy, ledger, failures) {
  const raw = ledger.jobs && ledger.jobs[policy.planner_job] && ledger.jobs[policy.planner_job].outputs &&
    ledger.jobs[policy.planner_job].outputs[policy.planner_output];
  if (raw === undefined || raw === null || raw === '') {
    failures.push('planner output "' + policy.planner_output + '" missing from job "' + policy.planner_job + '"');
    return new Set();
  }
  let parsed = raw;
  if (typeof raw === 'string') {
    try { parsed = JSON.parse(raw); } catch (_) {
      failures.push('planner output "' + policy.planner_output + '" is not valid JSON'); return new Set();
    }
  }
  if (!Array.isArray(parsed) || parsed.some(x => typeof x !== 'string' || !x) || new Set(parsed).size !== parsed.length) {
    failures.push('planner output "' + policy.planner_output + '" must be an array of unique job names'); return new Set();
  }
  const known = new Set(policy.planner_known_jobs || []);
  for (const job of parsed) if (!known.has(job)) failures.push('planner selected unknown job "' + job + '"');
  if (!known.has(policy.gate_job)) failures.push('gate_job must be included in planner_known_jobs');
  return new Set(parsed);
}
function evaluateLedger(policy, ledger) {
  const failures = [];
  if (!ledger || typeof ledger !== 'object' || Array.isArray(ledger)) return { failures: ['ledger is missing or not an object'], results: {}, selectedJobs: [] };
  const jobs = ledger.jobs && typeof ledger.jobs === 'object' && !Array.isArray(ledger.jobs) ? ledger.jobs : {};
  const selected = readPlannerExecutionJobs(policy, { jobs }, failures);
  const selectedJobs = [...selected].sort();
  const acceptable = new Set(policy.acceptable_results || []);
  const failureResults = new Set(policy.failure_results || []);
  const always = new Set(policy.always_required_jobs || []);
  const results = {};
  for (const group of policy.replacement_job_groups || []) {
    const active = group.filter(job => selected.has(job));
    if (active.length > 1) failures.push('planner selected mutually exclusive replacement jobs: ' + active.join(', '));
  }
  for (const job of policy.required_jobs || []) {
    const entry = jobs[job];
    const result = entry && typeof entry.result === 'string' ? entry.result : 'missing';
    results[job] = result;
    if (result === 'missing') { failures.push('required job "' + job + '" missing from ledger'); continue; }
    if (!acceptable.has(result)) { failures.push('required job "' + job + '" has unaccepted result "' + result + '"'); continue; }
    if (failureResults.has(result)) { failures.push('required job "' + job + '" ended with ' + result); continue; }
    if (result === 'skipped' && (always.has(job) || selected.has(job))) failures.push('required job "' + job + '" was selected or always-required but was skipped');
  }
  for (const field of policy.provenance_fields || []) if (field !== 'jobs' && (ledger[field] === undefined || ledger[field] === null || ledger[field] === '')) failures.push('ledger missing provenance field "' + field + '"');
  return { failures, results, selectedJobs };
}
function run(options = {}) {
  const policyPath = options.policyPath || DEFAULT_POLICY;
  const workflowPath = options.workflowPath || DEFAULT_WORKFLOW;
  const policy = readJson(policyPath);
  const policyFailures = validatePolicy(policy);
  const closure = validateDependencyClosure(policy, fs.readFileSync(workflowPath, 'utf8'));
  const ledgerEval = options.ledgerPath ? evaluateLedger(policy, readJson(options.ledgerPath)) : { failures: [], results: {}, selectedJobs: [] };
  const failures = [...policyFailures, ...closure.failures, ...ledgerEval.failures];
  return { ok: !failures.length, policyPath, workflowPath, gateJob: policy.gate_job, requiredJobs: policy.required_jobs, gateNeeds: closure.needs, selectedJobs: ledgerEval.selectedJobs, ledgerResults: ledgerEval.results, failures };
}
function main(argv = process.argv.slice(2)) {
  let ledgerPath = null;
  for (let i = 0; i < argv.length; i++) if (argv[i] === '--ledger' && argv[i + 1]) ledgerPath = path.resolve(argv[++i]);
  const report = run({ ledgerPath });
  if (!report.ok) { console.error('dependency-complete gate FAILED'); for (const failure of report.failures) console.error(' - ' + failure); process.exitCode = 1; return report; }
  console.log('dependency-complete gate OK');
  console.log('gate job:', report.gateJob);
  console.log('required jobs closed:', report.requiredJobs.length);
  if (ledgerPath) console.log('planner-selected jobs:', report.selectedJobs.join(', '));
  return report;
}
if (require.main === module) main();
module.exports = { extractGateNeeds, validatePolicy, validateDependencyClosure, readPlannerExecutionJobs, evaluateLedger, run, main };
