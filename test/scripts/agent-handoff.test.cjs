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
  findDuplicateHandoffs,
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


test('two concurrent publishers retry a rejected shared-branch push without losing either capsule', t => {
  const source = createRepository();
  const remote = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-handoff-remote-'));
  const contributorA = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-handoff-a-'));
  const contributorB = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-handoff-b-'));
  const branch = 'dev/architecture-audit-quality';

  git(remote, ['init', '--bare']);
  git(source.root, ['push', remote, source.base + ':refs/heads/' + branch]);

  for (const clone of [contributorA, contributorB]) {
    const cloned = spawnSync('git', ['clone', '--branch', branch, remote, clone], {
      encoding: 'utf8'
    });
    assert.equal(cloned.status, 0, cloned.stderr || cloned.stdout);
    git(clone, ['config', 'user.name', 'CrossJS Concurrent Test']);
    git(clone, ['config', 'user.email', 'crossjs-concurrent@example.invalid']);
  }

  function publish(clone, contributor, filename, handoffId) {
    fs.writeFileSync(path.join(clone, filename), contributor + '\\n');
    git(clone, ['add', filename]);
    git(clone, ['commit', '-m', contributor + ' source work']);
    const head = git(clone, ['rev-parse', 'HEAD']);
    const created = createHandoff({
      repoRoot: clone,
      taskId: 'CONCURRENT-001',
      handoffId,
      contributor,
      base: source.base,
      head
    });
    git(clone, ['add', created.relativePath]);
    git(clone, ['commit', '-m', 'publish handoff ' + handoffId]);
    return created.relativePath;
  }

  const capsuleA = publish(contributorA, 'agent-a', 'agent-a.txt', 'handoff-agent-a');
  const capsuleB = publish(contributorB, 'agent-b', 'agent-b.txt', 'handoff-agent-b');

  git(contributorA, ['push', 'origin', branch]);
  const stalePush = spawnSync('git', ['push', 'origin', branch], {
    cwd: contributorB,
    encoding: 'utf8'
  });
  assert.notEqual(stalePush.status, 0, 'second publisher must encounter the stale-head rejection');

  git(contributorB, ['fetch', 'origin', branch]);
  git(contributorB, ['rebase', 'origin/' + branch]);
  git(contributorB, ['push', 'origin', branch]);

  git(contributorA, ['fetch', 'origin', branch]);
  git(contributorA, ['reset', '--hard', 'origin/' + branch]);
  assert.equal(validateHandoff({
    repoRoot: contributorA,
    capsulePath: capsuleA
  }).status, 'passed');
  assert.equal(validateHandoff({
    repoRoot: contributorA,
    capsulePath: capsuleB
  }).status, 'passed');
  assert.deepEqual(
    git(contributorA, ['ls-tree', '-r', '--name-only', 'HEAD', '.agent/handoffs/records/CONCURRENT-001'])
      .split('\n')
      .filter(Boolean)
      .sort(),
    [
      '.agent/handoffs/records/CONCURRENT-001/handoff-agent-a/commits.bundle',
      '.agent/handoffs/records/CONCURRENT-001/handoff-agent-a/manifest.json',
      '.agent/handoffs/records/CONCURRENT-001/handoff-agent-b/commits.bundle',
      '.agent/handoffs/records/CONCURRENT-001/handoff-agent-b/manifest.json'
    ]
  );

  t.after(() => {
    for (const directory of [source.root, remote, contributorA, contributorB]) {
      fs.rmSync(directory, { recursive: true, force: true });
    }
  });
});


test('handoff corrections are append-only and cannot replace an existing capsule', t => {
  const source = createRepository();
  const first = createHandoff({
    repoRoot: source.root,
    taskId: 'APPEND-ONLY-001',
    handoffId: 'checkpoint-original',
    contributor: 'agent-a',
    base: source.base,
    head: source.head
  });
  const originalManifest = fs.readFileSync(path.join(first.absolutePath, 'manifest.json'));
  const originalBundle = fs.readFileSync(path.join(first.absolutePath, 'commits.bundle'));

  assert.throws(() => createHandoff({
    repoRoot: source.root,
    taskId: 'APPEND-ONLY-001',
    handoffId: 'checkpoint-original',
    contributor: 'agent-a-correction',
    base: source.base,
    head: source.head
  }), /already exists or is unsafe/);

  const correction = createHandoff({
    repoRoot: source.root,
    taskId: 'APPEND-ONLY-001',
    handoffId: 'checkpoint-correction',
    contributor: 'agent-a',
    base: source.base,
    head: source.head
  });

  assert.deepEqual(fs.readFileSync(path.join(first.absolutePath, 'manifest.json')), originalManifest);
  assert.deepEqual(fs.readFileSync(path.join(first.absolutePath, 'commits.bundle')), originalBundle);
  assert.equal(validateHandoff({
    repoRoot: source.root,
    capsulePath: first.relativePath
  }).status, 'passed');
  assert.equal(validateHandoff({
    repoRoot: source.root,
    capsulePath: correction.relativePath
  }).status, 'passed');

  t.after(() => fs.rmSync(source.root, { recursive: true, force: true }));
});


test('rejects symlinked handoff archive directories before writing outside the repository', t => {
  const source = createRepository();
  const external = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-handoff-external-'));
  fs.symlinkSync(external, path.join(source.root, '.agent'), 'dir');

  assert.throws(() => createHandoff({
    repoRoot: source.root,
    taskId: 'SYMLINK-001',
    handoffId: 'outside-write',
    contributor: 'agent-a',
    base: source.base,
    head: source.head
  }), /Symlink directory components are not supported/);
  assert.deepEqual(fs.readdirSync(external), []);

  t.after(() => {
    fs.rmSync(source.root, { recursive: true, force: true });
    fs.rmSync(external, { recursive: true, force: true });
  });
});


test('ten-contributor pilot preserves all capsules and identifies duplicate submissions', t => {
  const started = Date.now();
  const source = createRepository();
  const remote = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-handoff-pilot-remote-'));
  const contributors = [];
  const branch = 'dev/architecture-audit-quality';
  const capsules = [];
  let rejectedPushes = 0;

  git(remote, ['init', '--bare']);
  git(source.root, ['push', remote, source.base + ':refs/heads/' + branch]);

  for (let index = 0; index < 10; index++) {
    const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-handoff-pilot-agent-'));
    contributors.push(clone);
    const cloned = spawnSync('git', ['clone', '--branch', branch, remote, clone], {
      encoding: 'utf8'
    });
    assert.equal(cloned.status, 0, cloned.stderr || cloned.stdout);
    git(clone, ['config', 'user.name', 'CrossJS Pilot Agent']);
    git(clone, ['config', 'user.email', 'crossjs-pilot@example.invalid']);
  }

  // All ten contributors intentionally start from the same remote head.
  for (let index = 0; index < 10; index++) {
    const clone = contributors[index];
    const filename = 'pilot-agent-' + index + '.txt';
    fs.writeFileSync(path.join(clone, filename), 'contributor ' + index + '\\n');
    git(clone, ['add', filename]);
    git(clone, ['commit', '-m', 'pilot contributor ' + index]);
    const head = git(clone, ['rev-parse', 'HEAD']);
    const handoffId = 'pilot-agent-' + index;
    const created = createHandoff({
      repoRoot: clone,
      taskId: 'PILOT-001',
      handoffId,
      contributor: 'agent-' + index,
      base: source.base,
      head
    });
    git(clone, ['add', created.relativePath]);
    git(clone, ['commit', '-m', 'publish ' + handoffId]);

    const firstPush = spawnSync('git', ['push', 'origin', branch], {
      cwd: clone,
      encoding: 'utf8'
    });
    if (firstPush.status !== 0) {
      rejectedPushes++;
      git(clone, ['fetch', 'origin', branch]);
      git(clone, ['rebase', 'origin/' + branch]);
      git(clone, ['push', 'origin', branch]);
    }
    capsules.push({ clone, path: created.relativePath, head, handoffId });
  }

  const first = capsules[0];
  git(first.clone, ['fetch', 'origin', branch]);
  git(first.clone, ['reset', '--hard', 'origin/' + branch]);
  const duplicate = createHandoff({
    repoRoot: first.clone,
    taskId: 'PILOT-001',
    handoffId: 'pilot-agent-0-duplicate',
    contributor: 'agent-0-retry',
    base: source.base,
    head: first.head
  });
  git(first.clone, ['add', duplicate.relativePath]);
  git(first.clone, ['commit', '-m', 'record duplicate pilot submission']);
  git(first.clone, ['push', 'origin', branch]);

  git(first.clone, ['fetch', 'origin', branch]);
  git(first.clone, ['reset', '--hard', 'origin/' + branch]);
  for (const capsule of capsules) {
    assert.equal(validateHandoff({
      repoRoot: first.clone,
      capsulePath: capsule.path
    }).status, 'passed');
  }
  assert.equal(validateHandoff({
    repoRoot: first.clone,
    capsulePath: duplicate.relativePath
  }).status, 'passed');

  const recordRoot = path.join(first.clone, '.agent', 'handoffs', 'records', 'PILOT-001');
  const manifests = fs.readdirSync(recordRoot).map(id =>
    JSON.parse(fs.readFileSync(path.join(recordRoot, id, 'manifest.json'), 'utf8'))
  );
  const identities = new Set();
  const duplicateIdentities = [];
  for (const manifest of manifests) {
    const identity = manifest.taskId + ':' + manifest.headCommit;
    if (identities.has(identity)) duplicateIdentities.push(identity);
    identities.add(identity);
  }
  assert.equal(manifests.length, 11);
  assert.equal(rejectedPushes, 9);
  assert.equal(duplicateIdentities.length, 1);
  const detectedDuplicates = findDuplicateHandoffs({ repoRoot: first.clone });
  assert.equal(detectedDuplicates.length, 1);
  assert.equal(detectedDuplicates[0].taskId, 'PILOT-001');
  assert.equal(detectedDuplicates[0].headCommit, first.head);
  assert.equal(detectedDuplicates[0].handoffs.length, 2);
  const duplicateScan = spawnSync(process.execPath, [
    require.resolve('../../scripts/agent-handoff.cjs'),
    'duplicates'
  ], { cwd: first.clone, encoding: 'utf8' });
  assert.equal(duplicateScan.status, 0, duplicateScan.stderr || duplicateScan.stdout);
  assert.equal(JSON.parse(duplicateScan.stdout).duplicates.length, 1);

  const recoveryTarget = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-handoff-pilot-recovery-'));
  git(recoveryTarget, ['init']);
  const recoveryStarted = Date.now();
  for (const id of fs.readdirSync(recordRoot)) {
    recoverHandoff({
      capsuleRepo: first.clone,
      capsulePath: path.posix.join('.agent/handoffs/records/PILOT-001', id),
      targetRepo: recoveryTarget
    });
  }
  const recoveryMs = Date.now() - recoveryStarted;
  assert.equal(git(recoveryTarget, ['for-each-ref', '--format=%(refname)', 'refs/heads']), '');
  assert.equal(git(recoveryTarget, ['status', '--porcelain']), '');
  assert.equal(
    git(recoveryTarget, ['for-each-ref', '--format=%(refname)', 'refs/crossjs/handoffs']).split('\n').filter(Boolean).length,
    11
  );
  t.diagnostic(
    '10-contributor pilot: 10 publishers, ' + rejectedPushes +
    ' stale-push retries, 11 capsules retained, 1 duplicate task/head identity detected; publication elapsed=' +
    (Date.now() - started) + 'ms; 11 clean-clone recoveries elapsed=' + recoveryMs + 'ms.'
  );

  t.after(() => {
    fs.rmSync(source.root, { recursive: true, force: true });
    fs.rmSync(remote, { recursive: true, force: true });
    fs.rmSync(recoveryTarget, { recursive: true, force: true });
    for (const directory of contributors) {
      fs.rmSync(directory, { recursive: true, force: true });
    }
  });
});
