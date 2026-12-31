'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');

const verifier = path.resolve(__dirname, '../../scripts/verify-generated-docs.cjs');
const files = [
  'docs/API.md',
  'FEATURES.md',
  'src/es/docs/API.md',
  'src/node/docs/API.md',
  'src/util/docs/API.md',
  'src/web/docs/API.md'
];

function runGit(cwd, args) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
}

function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-generated-docs-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  for (const file of files) {
    const target = path.join(cwd, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, '# generated fixture\n');
  }
  runGit(cwd, ['init', '--quiet']);
  runGit(cwd, ['config', 'user.name', 'CrossJS test']);
  runGit(cwd, ['config', 'user.email', 'crossjs-test@example.invalid']);
  runGit(cwd, ['add', '--all']);
  runGit(cwd, ['commit', '--quiet', '-m', 'fixture']);
  return cwd;
}

function verify(cwd) {
  return spawnSync(process.execPath, [verifier], { cwd, encoding: 'utf8' });
}

test('accepts a clean, fully tracked generated documentation set', t => {
  const cwd = fixture(t);
  const result = verify(cwd);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /6 files checked/);
});

test('detects an unstaged generated documentation change and prints its diff', t => {
  const cwd = fixture(t);
  fs.appendFileSync(path.join(cwd, 'docs/API.md'), '\nStale output\n');
  const result = verify(cwd);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /docs\/API\.md/);
  assert.match(result.stderr, /Stale output/);
});

test('detects staged generated documentation changes against HEAD', t => {
  const cwd = fixture(t);
  fs.appendFileSync(path.join(cwd, 'src/node/docs/API.md'), '\nStale staged output\n');
  runGit(cwd, ['add', 'src/node/docs/API.md']);
  const result = verify(cwd);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /including staged changes/);
  assert.match(result.stderr, /Stale staged output/);
});

test('detects missing generated documentation files', t => {
  const cwd = fixture(t);
  fs.rmSync(path.join(cwd, 'src/web/docs/API.md'));
  const result = verify(cwd);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /files are missing/);
  assert.match(result.stderr, /src\/web\/docs\/API\.md/);
});

test('API reference preserves nested browser and Node export conditions', () => {
  const api = fs.readFileSync(path.resolve(__dirname, '../../docs/API.md'), 'utf8');
  const utilRow = api.split('\\n').find(line => line.startsWith('| `./util` |'));
  assert.ok(utilRow, 'missing ./util package export row');
  assert.match(utilRow, /browser > types: `\.\/types\/util-browser\.d\.ts`/);
  assert.match(utilRow, /browser > default: `\.\/src\/util\/index-browser\.mjs`/);
  assert.match(utilRow, /node > import: `\.\/src\/util\/index\.mjs`/);
  assert.match(utilRow, /node > require: `\.\/src\/util\/index\.cjs`/);
});
