'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const {
  createHandoff,
  validateHandoff,
  recoverHandoff,
  validateManifestShape,
  parseArguments
} = require('../../scripts/agent-handoff.cjs');

function git(cwd, args) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return (result.stdout || '').trim();
}

function createRepository() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-handoff-'));
  git(root, ['init', '-b', 'dev/architecture-audit-quality']);
  git(root, ['config', 'user.name', 'CrossJS Test']);
  git(root, ['config', 'user.email', 'crossjs-test@example.invalid']);

  fs.writeFileSync(path.join(root, 'source.txt'), 'base\n');
  git(root, ['add', '.']);
  git(root, ['commit', '-m', 'base']);
  const base = git(root, ['rev-parse', 'HEAD']);

  fs.writeFileSync(path.join(root, 'source.txt'), 'head\n');
  fs.writeFileSync(path.join(root, 'research.md'), '# Evidence\n');
  git(root, ['add', '.']);
  git(root, ['commit', '-m', 'contributor work']);

  return { root, base, head: git(root, ['rev-parse', 'HEAD']) };
}

test('creates, verifies and recovers a self-contained handoff without checkout', t => {
  const source = createRepository();
  const created = createHandoff({
    repoRoot: source.root,
    taskId: 'TEST-001',
    handoffId: 'checkpoint-001',
    contributor: 'agent-a',
    base: source.base,
    head: source.head,
    artifacts: ['research.md']
  });

  assert.deepEqual(created.manifest.changedPaths, ['research.md', 'source.txt']);
  assert.equal(validateHandoff({
    repoRoot: source.root,
    capsulePath: created.relativePath
  }).status, 'passed');

  assert.equal(
    git(source.root, ['for-each-ref', '--format=%(refname)', 'refs/crossjs/handoff-build']),
    ''
  );

  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-recovery-'));
  git(target, ['init']);
  const branchBefore = git(target, ['branch', '--show-current']);
  const recovered = recoverHandoff({
    capsuleRepo: source.root,
    capsulePath: created.relativePath,
    targetRepo: target
  });

  assert.equal(recovered.headCommit, source.head);
  assert.equal(recovered.checkoutPerformed, false);
  assert.equal(git(target, ['rev-parse', recovered.ref]), source.head);
  assert.equal(git(target, ['branch', '--show-current']), branchBefore);
  assert.equal(
    git(target, ['for-each-ref', '--format=%(refname)', 'refs/heads']),
    ''
  );

  t.after(() => {
    fs.rmSync(source.root, { recursive: true, force: true });
    fs.rmSync(target, { recursive: true, force: true });
  });
});

test('rejects altered bundle and research artifacts', t => {
  const source = createRepository();
  const created = createHandoff({
    repoRoot: source.root,
    taskId: 'TEST-002',
    handoffId: 'checkpoint-002',
    contributor: 'agent-a',
    base: source.base,
    head: source.head,
    artifacts: ['research.md']
  });

  fs.appendFileSync(
    path.join(created.absolutePath, 'artifacts', 'research.md'),
    'tampered\n'
  );
  assert.throws(() => validateHandoff({
    repoRoot: source.root,
    capsulePath: created.relativePath
  }), /hash or size mismatch/);

  t.after(() => fs.rmSync(source.root, { recursive: true, force: true }));
});

test('rejects invalid manifest fields and unsafe identifiers', t => {
  assert.ok(validateManifestShape({ schemaVersion: 1 }).length > 0);
  const source = createRepository();

  assert.throws(() => createHandoff({
    repoRoot: source.root,
    taskId: '../escape',
    handoffId: 'bad',
    contributor: 'agent-a',
    base: source.base,
    head: source.head
  }), /taskId/);

  t.after(() => fs.rmSync(source.root, { recursive: true, force: true }));
});

test('rejects identifiers that cannot safely form Git refs', t => {
  const source = createRepository();
  assert.throws(() => createHandoff({
    repoRoot: source.root,
    taskId: 'TEST-005',
    handoffId: 'bad..id',
    contributor: 'agent-a',
    base: source.base,
    head: source.head
  }), /handoffId/);
  assert.throws(() => createHandoff({
    repoRoot: source.root,
    taskId: 'TEST-005',
    handoffId: 'name.lock',
    contributor: 'agent-a',
    base: source.base,
    head: source.head
  }), /handoffId/);
  t.after(() => fs.rmSync(source.root, { recursive: true, force: true }));
});

test('rejects a base commit that is not an ancestor of the submitted head', t => {
  const source = createRepository();

  assert.throws(() => createHandoff({
    repoRoot: source.root,
    taskId: 'TEST-003',
    handoffId: 'checkpoint-003',
    contributor: 'agent-a',
    base: source.head,
    head: source.base
  }), /ancestor/);

  t.after(() => fs.rmSync(source.root, { recursive: true, force: true }));
});

test('parses explicit handoff IDs and repeated artifact options', () => {
  const parsed = parseArguments([
    '--task-id', 'TASK-1',
    '--id', 'handoff-2',
    '--artifact', 'docs/a.md',
    '--artifact', 'docs/b.md'
  ]);
  assert.equal(parsed.values.taskId, 'TASK-1');
  assert.equal(parsed.values.handoffId, 'handoff-2');
  assert.deepEqual(parsed.values.artifacts, ['docs/a.md', 'docs/b.md']);
});

test('rejects symlink evidence files', t => {
  const source = createRepository();
  const link = path.join(source.root, 'research-link.md');
  fs.symlinkSync(path.join(source.root, 'research.md'), link);
  assert.throws(() => createHandoff({
    repoRoot: source.root,
    taskId: 'TEST-004',
    handoffId: 'checkpoint-004',
    contributor: 'agent-a',
    base: source.base,
    head: source.head,
    artifacts: ['research-link.md']
  }), /Symlink artifacts are not supported/);
  t.after(() => fs.rmSync(source.root, { recursive: true, force: true }));
});
