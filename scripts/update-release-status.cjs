'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const POLICY_PATH = path.join(ROOT, 'conformance/release-policy.json');
const ROADMAP_PATH = path.join(ROOT, 'docs/ROADMAP-WORK-REGISTRY.json');
const PACKAGE_PATH = path.join(ROOT, 'package.json');
const LOCK_PATH = path.join(ROOT, 'package-lock.json');
const README_PATH = path.join(ROOT, 'README.md');
const CJS_ENTRY_PATH = path.join(ROOT, 'src/index.cjs');
const ESM_ENTRY_PATH = path.join(ROOT, 'index.mjs');
const REPORT_PATH = path.join(ROOT, 'conformance/release-status.json');
const START = '<!-- crossjs:release-status:start -->';
const END = '<!-- crossjs:release-status:end -->';

function readJson(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }

function deriveRelease(policy, roadmap) {
  if (!Array.isArray(roadmap.work_items)) throw new Error('Roadmap registry must contain a work_items array.');
  const items = roadmap.work_items;
  const byId = new Map(items.map(item => [item.id, item]));
  if (byId.size !== items.length) throw new Error('Roadmap work item IDs must be unique.');
  const priorities = new Set(['P0', 'P1', 'P2', 'P3']);
  const statuses = new Set(roadmap.status_values || []);
  for (const item of items) {
    if (!item.id || !statuses.has(item.status)) throw new Error('Invalid roadmap work item or status: ' + (item.id || '<missing id>'));
    if (item.priority && !priorities.has(item.priority)) throw new Error('Unknown priority on ' + item.id + ': ' + item.priority);
  }
  const incomplete = items.filter(item => item.status !== 'done');
  const incompleteByPriority = Object.fromEntries([...priorities].map(priority => [
    priority, incomplete.filter(item => (item.priority || 'P1') === priority).map(item => item.id).sort()
  ]));
  const gates = policy.maturity_gates || {};
  const gateReady = name => {
    const required = gates[name] && gates[name].requires_all_priorities_done;
    if (!Array.isArray(required)) throw new Error('Missing priority gate configuration: ' + name);
    return required.every(priority => priorities.has(priority) && incompleteByPriority[priority].length === 0);
  };
  let status;
  if (!gateReady('experimental')) status = 'experimental';
  else if (!gateReady('alpha')) status = 'alpha';
  else status = 'beta';

  const rcGate = policy.maturity_gates && policy.maturity_gates['release-candidate'];
  const rcIds = rcGate && Array.isArray(rcGate.required_work_items) ? rcGate.required_work_items : [];
  const rcReady = Boolean(gateReady('alpha') && rcGate && rcGate.maintainer_approved === true && rcIds.length > 0 &&
    rcIds.every(id => byId.has(id) && byId.get(id).status === 'done'));
  if (rcReady) status = 'release-candidate';
  const stableGate = policy.maturity_gates && policy.maturity_gates.stable;
  const stableIds = stableGate && Array.isArray(stableGate.required_work_items) ? stableGate.required_work_items : [];
  const stableReady = Boolean(stableGate && stableGate.maintainer_approved === true && rcReady && stableIds.length > 0 &&
    stableIds.every(id => byId.has(id) && byId.get(id).status === 'done'));
  if (stableReady) status = 'stable';

  const baseVersion = policy.base_version;
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(baseVersion || '')) throw new Error('Release policy base_version must be a plain SemVer version.');
  const number = policy.prerelease_number;
  if (!Number.isSafeInteger(number) || number < 0) throw new Error('Release policy prerelease_number must be a non-negative integer.');
  const identifier = ({ experimental: '0.dev', alpha: 'alpha', beta: 'beta', 'release-candidate': 'rc' })[status];
  const version = status === 'stable' ? baseVersion : baseVersion + '-' + identifier + '.' + number;
  const blockers = status === 'release-candidate' || status === 'stable' ? [] :
    incomplete.filter(item => (item.priority || 'P1') === 'P0' || (item.priority || 'P1') === 'P1' || (status === 'alpha' && (item.priority || 'P1') === 'P2')).map(item => item.id).sort();
  return {
    version, status, roadmap: 'docs/ROADMAP-WORK-REGISTRY.json', policy: 'conformance/release-policy.json',
    blockingWorkItems: blockers,
    counts: { total: items.length, done: items.filter(item => item.status === 'done').length, incomplete: incomplete.length,
      byStatus: Object.fromEntries([...statuses].map(value => [value, items.filter(item => item.status === value).length])) },
    incompleteByPriority
  };
}

function packageReleaseMetadata(release) {
  return { version: release.version, status: release.status, roadmap: release.roadmap, policy: release.policy };
}

function buildReleaseStatusReport(release) {
  return { schemaVersion: 1, generatedBy: 'scripts/update-release-status.cjs', ...release };
}

function renderReadme(release) {
  const labels = { experimental: 'Experimental', alpha: 'Alpha', beta: 'Beta', 'release-candidate': 'Release candidate', stable: 'Stable' };
  const label = labels[release.status];
  if (!label) throw new Error('Unsupported release status: ' + release.status);
  return [START, '> **' + label + ' · ' + String.fromCharCode(96) + release.version + String.fromCharCode(96) + '**', '>',
    '> Release maturity is derived from the [roadmap work registry](docs/ROADMAP-WORK-REGISTRY.json) using the [release policy](conformance/release-policy.json).',
    END].join('\n');
}

function updateReadme(readme, release) {
  const block = renderReadme(release);
  const start = readme.indexOf(START);
  const end = readme.indexOf(END);
  if (start === -1 || end === -1 || end < start) throw new Error('README.md must contain one ordered release-status marker pair.');
  if (readme.indexOf(START, start + START.length) !== -1 || readme.indexOf(END, end + END.length) !== -1) throw new Error('README.md must contain exactly one release-status marker pair.');
  return readme.slice(0, start) + block + readme.slice(end + END.length);
}

function updateVersionSource(source, version, format) {
  const pattern = format === 'cjs'
    ? /(\bvar version = )'[^']+';/
    : /(\bexport const version = )'[^']+';/;
  const matches = source.match(new RegExp(pattern.source, 'g')) || [];
  if (matches.length !== 1) throw new Error('Expected exactly one ' + format + ' package version declaration.');
  return source.replace(pattern, '$1' + String.fromCharCode(39) + version + String.fromCharCode(39) + ';');
}

function buildOutputs() {
  const release = deriveRelease(readJson(POLICY_PATH), readJson(ROADMAP_PATH));
  const pkg = readJson(PACKAGE_PATH);
  pkg.version = release.version;
  pkg.crossjs = pkg.crossjs || {};
  pkg.crossjs.release = packageReleaseMetadata(release);
  const lock = readJson(LOCK_PATH);
  lock.version = release.version;
  if (lock.packages && lock.packages['']) lock.packages[''].version = release.version;
  return { release, releaseReport: JSON.stringify(buildReleaseStatusReport(release), null, 2) + '\n',
    packageJson: JSON.stringify(pkg, null, 2) + '\n',
    packageLock: JSON.stringify(lock, null, 2) + '\n',
    readme: updateReadme(fs.readFileSync(README_PATH, 'utf8'), { status: pkg.crossjs.release.status, version: pkg.version }),
    cjsEntry: updateVersionSource(fs.readFileSync(CJS_ENTRY_PATH, 'utf8'), pkg.version, 'cjs'),
    esmEntry: updateVersionSource(fs.readFileSync(ESM_ENTRY_PATH, 'utf8'), pkg.version, 'esm') };
}

function main() {
  const outputs = buildOutputs();
  const expected = [[PACKAGE_PATH, outputs.packageJson], [REPORT_PATH, outputs.releaseReport], [LOCK_PATH, outputs.packageLock], [README_PATH, outputs.readme],
    [CJS_ENTRY_PATH, outputs.cjsEntry], [ESM_ENTRY_PATH, outputs.esmEntry]];
  const stale = expected.filter(([file, content]) => !fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== content).map(([file]) => path.relative(ROOT, file));
  if (process.argv.includes('--check')) {
    if (stale.length) {
      console.error('Release status is stale. Run: npm run release:status');
      console.error(stale.map(file => '  - ' + file).join('\n'));
      process.exitCode = 1;
    } else console.log('Release status is current: ' + outputs.release.status + ' (' + outputs.release.version + ').');
    return;
  }
  for (const [file, content] of expected) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, content); }
  console.log('Updated release status: ' + outputs.release.status + ' (' + outputs.release.version + ').');
}

if (require.main === module) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { deriveRelease, renderReadme, updateReadme, updateVersionSource, packageReleaseMetadata, buildReleaseStatusReport };
