'use strict';

const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const catalog = require(path.join(root, 'conformance/audit-catalog.json'));
const pkg = require(path.join(root, 'package.json'));
const ci = fs.readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');
const testMap = require(path.join(root, 'conformance/api-test-map.json'));

function exists(relativePath) {
  if (typeof relativePath !== 'string' || !relativePath || path.isAbsolute(relativePath)) return false;
  const absolute = path.resolve(root, relativePath);
  return absolute.startsWith(root + path.sep) && fs.existsSync(absolute) && fs.statSync(absolute).isFile();
}

function validateAuditCatalog(input, packageJson, workflow, apiMap) {
  const errors = [];
  const audits = input && Array.isArray(input.audits) ? input.audits : [];
  const ids = new Set();
  const commands = new Set();
  const testFiles = new Set();
  const contractFiles = new Set();

  if (!input || input.schemaVersion !== 1) errors.push('catalog schemaVersion must be 1');
  if (!audits.length) errors.push('catalog must contain at least one audit');

  for (const audit of audits) {
    if (!audit || typeof audit !== 'object') {
      errors.push('audit entry must be an object');
      continue;
    }
    if (!audit.id || ids.has(audit.id)) errors.push('audit id is missing or duplicated: ' + String(audit.id));
    else ids.add(audit.id);

    if (!audit.command || commands.has(audit.command)) errors.push(audit.id + ': command is missing or duplicated');
    else commands.add(audit.command);

    const command = packageJson.scripts && packageJson.scripts[audit.command];
    if (!command) errors.push(audit.id + ': npm command is not declared: ' + audit.command);
    if (audit.scriptFile && (!command || !command.includes(audit.scriptFile))) {
      errors.push(audit.id + ': npm command does not invoke ' + audit.scriptFile);
    }

    for (const field of ['testFiles', 'documentation', 'ciJobs', 'doesNotProve']) {
      if (!Array.isArray(audit[field]) || audit[field].length === 0) {
        errors.push(audit.id + ': ' + field + ' must be a non-empty array');
      }
    }

    for (const file of [audit.scriptFile, ...(audit.testFiles || []), ...(audit.contractFiles || []), ...(audit.documentation || [])]) {
      if (file && !exists(file)) errors.push(audit.id + ': evidence file missing: ' + file);
    }
    for (const file of audit.contractFiles || []) contractFiles.add(file);
    for (const file of audit.testFiles || []) {
      testFiles.add(file);
      if (exists(file)) {
        const source = fs.readFileSync(path.join(root, file), 'utf8');
        if (!/\b(?:test|it|optional)\s*\(/.test(source)) {
          errors.push(audit.id + ': test file has no recognizable test/it declaration: ' + file);
        }
      }
    }
    for (const job of audit.ciJobs || []) {
      const escaped = job.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (!new RegExp('^  ' + escaped + ':', 'm').test(workflow)) {
        errors.push(audit.id + ': CI job does not exist: ' + job);
      }
    }
    if (!audit.scope || !audit.scope.trim()) errors.push(audit.id + ': scope must be documented');
  }

  let mappedApiAreas = 0;
  let mappedTestFiles = new Set();
  for (const [area, files] of Object.entries(apiMap || {})) {
    mappedApiAreas++;
    if (!Array.isArray(files) || files.length === 0) {
      errors.push('API test map entry has no test files: ' + area);
      continue;
    }
    for (const file of files) {
      if (!exists(file)) errors.push(area + ': mapped test file missing: ' + file);
      mappedTestFiles.add(file);
    }
  }

  return {
    status: errors.length ? 'failed' : 'passed',
    auditCount: audits.length,
    uniqueAuditIds: ids.size,
    uniqueCommands: commands.size,
    catalogTestFiles: testFiles.size,
    catalogContractFiles: contractFiles.size,
    mappedApiAreas,
    mappedApiTestFiles: mappedTestFiles.size,
    errors
  };
}

function run() {
  const result = validateAuditCatalog(catalog, pkg, ci, testMap);
  const reports = path.join(root, 'reports');
  fs.mkdirSync(reports, { recursive: true });
  fs.writeFileSync(path.join(reports, 'audit-integrity.json'), JSON.stringify(result, null, 2) + '\n');
  const markdown = [
    '# Audit catalog integrity',
    '',
    '**Status:** ' + result.status.toUpperCase(),
    '',
    '- Audits catalogued: **' + result.auditCount + '**',
    '- Unique audit IDs: **' + result.uniqueAuditIds + '**',
    '- Unique npm commands: **' + result.uniqueCommands + '**',
    '- Catalogued test files: **' + result.catalogTestFiles + '**',
    '- Catalogued contract fixtures: **' + result.catalogContractFiles + '**',
    '- API areas with mapped tests: **' + result.mappedApiAreas + '**',
    '- Unique mapped API test files: **' + result.mappedApiTestFiles + '**',
    '',
    'This meta-audit checks wiring and evidence references. It does not grade the semantic quality of an audit or prove the behavior asserted by a test.',
    '',
    '## Findings',
    '',
    ...(result.errors.length ? result.errors.map((error, index) => (index + 1) + '. ' + error) : ['No catalog, command, file or CI-job integrity issues found.']),
    ''
  ].join('\n');
  fs.writeFileSync(path.join(reports, 'audit-integrity.md'), markdown);
  console.log('Audit catalog integrity: ' + result.status.toUpperCase());
  console.log('  Audits: ' + result.auditCount + '; contract fixtures: ' + result.catalogContractFiles + '; mapped API areas: ' + result.mappedApiAreas +
    '; mapped API test files: ' + result.mappedApiTestFiles);
  for (const error of result.errors) console.error('  ' + error);
  if (result.errors.length) process.exitCode = 1;
}

if (require.main === module) run();
module.exports = { exists, validateAuditCatalog };
