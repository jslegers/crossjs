#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

const RECORDS_ROOT = path.join('.agent', 'handoffs', 'records');
const ID_PATTERN = /^(?!.*\.\.)(?!.*\.$)(?!.*\.lock$)[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/i;

function fail(message) {
  throw new Error(message);
}

function git(repoRoot, args, options = {}) {
  const result = spawnSync('git', args, {
    cwd: repoRoot,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024
  });
  if (result.error) fail('Could not execute Git: ' + result.error.message);
  if (result.status !== 0) {
    fail('git ' + args.join(' ') + ' failed: ' + (result.stderr || result.stdout || '').trim());
  }
  const output = result.stdout || '';
  return options.trim === false ? output : output.trim();
}

function gitStatus(repoRoot, args) {
  const result = spawnSync('git', args, { cwd: repoRoot, encoding: 'utf8' });
  if (result.error) fail('Could not execute Git: ' + result.error.message);
  return result.status;
}

function repositoryRoot(cwd) {
  return git(cwd, ['rev-parse', '--show-toplevel']);
}

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function safeId(value, label) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) {
    fail(label + ' must be a 1-128 character identifier using letters, digits, dot, underscore or hyphen');
  }
  return value;
}

function isInside(parent, candidate) {
  const relative = path.relative(parent, candidate);
  return relative !== '' &&
    relative !== '..' &&
    !relative.startsWith('..' + path.sep) &&
    !path.isAbsolute(relative);
}

function rejectSymlinkComponents(base, relativePath) {
  let cursor = base;
  for (const part of relativePath.split(/[\\/]/)) {
    cursor = path.join(cursor, part);
    if (fs.lstatSync(cursor).isSymbolicLink()) fail('Symlink path components are not supported: ' + relativePath);
  }
}


function ensureSafeDirectoryTree(root, relativeDirectory) {
  let cursor = root;
  for (const part of relativeDirectory.split(path.sep).filter(Boolean)) {
    cursor = path.join(cursor, part);
    try {
      const stat = fs.lstatSync(cursor);
      if (stat.isSymbolicLink()) fail('Symlink directory components are not supported: ' + relativeDirectory);
      if (!stat.isDirectory()) fail('Handoff directory component is not a directory: ' + relativeDirectory);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      fs.mkdirSync(cursor);
    }
  }
}

function resolveArtifactSource(root, relativePath) {
  if (typeof relativePath !== 'string' || !relativePath || path.isAbsolute(relativePath)) {
    fail('Artifact path must be a non-empty repository-relative path');
  }

  const absolutePath = path.resolve(root, relativePath);
  if (!isInside(root, absolutePath)) fail('Artifact path escapes the repository: ' + relativePath);

  let cursor = root;
  for (const part of path.relative(root, absolutePath).split(path.sep)) {
    if (part === '.git') fail('Git internals cannot be included as handoff artifacts');
    cursor = path.join(cursor, part);
    if (fs.lstatSync(cursor).isSymbolicLink()) {
      fail('Symlink artifacts are not supported: ' + relativePath);
    }
  }

  if (!fs.statSync(absolutePath).isFile()) fail('Artifact must be a regular file: ' + relativePath);
  return absolutePath;
}

function listBundleHeads(root, bundlePath) {
  return git(root, ['bundle', 'list-heads', bundlePath])
    .split(/\r?\n/)
    .filter(Boolean)
    .map(line => {
      const match = /^([0-9a-f]{40,64})\s+(.+)$/.exec(line);
      if (!match) fail('Unrecognized Git bundle head: ' + line);
      return { sha: match[1], ref: match[2] };
    });
}

function validateManifestShape(manifest) {
  const errors = [];
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    return ['manifest must be an object'];
  }

  const allowed = [
    'schemaVersion', 'handoffId', 'taskId', 'contributor', 'repository',
    'baseCommit', 'headCommit', 'commits', 'changedPaths', 'createdAt',
    'toolchain', 'bundle', 'artifacts'
  ];
  for (const key of Object.keys(manifest)) {
    if (!allowed.includes(key)) errors.push('unknown manifest property: ' + key);
  }

  if (manifest.schemaVersion !== 1) errors.push('schemaVersion must equal 1');
  for (const field of ['handoffId', 'taskId']) {
    if (typeof manifest[field] !== 'string' || !ID_PATTERN.test(manifest[field])) {
      errors.push(field + ' is invalid');
    }
  }
  if (typeof manifest.contributor !== 'string' || !manifest.contributor.trim() || manifest.contributor.length > 256) {
    errors.push('contributor is required');
  }
  if (manifest.repository !== 'CrossJS') errors.push('repository must be CrossJS');

  for (const field of ['baseCommit', 'headCommit']) {
    if (typeof manifest[field] !== 'string' || !/^[0-9a-f]{40,64}$/.test(manifest[field])) {
      errors.push(field + ' must be a full Git object ID');
    }
  }
  if (!Array.isArray(manifest.commits) ||
      manifest.commits.some(value => typeof value !== 'string' || !/^[0-9a-f]{40,64}$/.test(value))) {
    errors.push('commits must contain full Git object IDs');
  }
  if (!Array.isArray(manifest.changedPaths) ||
      manifest.changedPaths.some(value =>
        typeof value !== 'string' || !value || path.isAbsolute(value) ||
        value.split(/[\\/]/).includes('..')) ||
      new Set(manifest.changedPaths || []).size !== (manifest.changedPaths || []).length) {
    errors.push('changedPaths must contain unique safe repository-relative paths');
  }
  if (typeof manifest.createdAt !== 'string' || Number.isNaN(Date.parse(manifest.createdAt))) {
    errors.push('createdAt must be an ISO date-time');
  }

  const toolchainKeys = ['node', 'git'];
  if (!manifest.toolchain ||
      typeof manifest.toolchain.node !== 'string' ||
      typeof manifest.toolchain.git !== 'string' ||
      Object.keys(manifest.toolchain).some(key => !toolchainKeys.includes(key))) {
    errors.push('toolchain must contain only Node.js and Git versions');
  }

  const bundleKeys = ['path', 'sha256', 'sizeBytes'];
  if (!manifest.bundle ||
      manifest.bundle.path !== 'commits.bundle' ||
      !/^[0-9a-f]{64}$/.test(manifest.bundle.sha256 || '') ||
      !Number.isSafeInteger(manifest.bundle.sizeBytes) ||
      manifest.bundle.sizeBytes < 1 ||
      Object.keys(manifest.bundle).some(key => !bundleKeys.includes(key))) {
    errors.push('bundle metadata is invalid');
  }

  if (!Array.isArray(manifest.artifacts)) {
    errors.push('artifacts must be an array');
  } else {
    const seen = new Set();
    for (const artifact of manifest.artifacts) {
      const artifactKeys = ['path', 'sha256', 'sizeBytes'];
      if (!artifact ||
          typeof artifact.path !== 'string' ||
          !artifact.path.startsWith('artifacts/') ||
          artifact.path.split(/[\\/]/).includes('..') ||
          Object.keys(artifact).some(key => !artifactKeys.includes(key))) {
        errors.push('artifact path or properties are invalid');
        continue;
      }
      if (seen.has(artifact.path)) errors.push('duplicate artifact path: ' + artifact.path);
      seen.add(artifact.path);
      if (!/^[0-9a-f]{64}$/.test(artifact.sha256 || '') ||
          !Number.isSafeInteger(artifact.sizeBytes) ||
          artifact.sizeBytes < 0) {
        errors.push('artifact metadata is invalid: ' + artifact.path);
      }
    }
  }

  return errors;
}

function createHandoff(options) {
  const root = repositoryRoot(options.repoRoot || process.cwd());
  const taskId = safeId(options.taskId, 'taskId');
  if (typeof options.contributor !== 'string' || !options.contributor.trim()) {
    fail('contributor is required');
  }

  const base = git(root, ['rev-parse', '--verify', options.base + '^{commit}']);
  const head = git(root, ['rev-parse', '--verify', options.head + '^{commit}']);
  if (gitStatus(root, ['merge-base', '--is-ancestor', base, head]) !== 0) {
    fail('baseCommit must be an ancestor of headCommit');
  }

  const generatedId = new Date().toISOString().replace(/[-:.TZ]/g, '') + '-' + head.slice(0, 12);
  const handoffId = safeId(options.handoffId || generatedId, 'handoffId');
  const relativeDirectory = path.join(RECORDS_ROOT, taskId, handoffId);
  const destination = path.resolve(root, relativeDirectory);
  if (!isInside(root, destination)) {
    fail('Handoff destination is unsafe: ' + relativeDirectory);
  }
  ensureSafeDirectoryTree(root, path.dirname(relativeDirectory));
  if (fs.existsSync(destination)) {
    fail('Handoff destination already exists or is unsafe: ' + relativeDirectory);
  }
  const temporary = destination + '.tmp-' + process.pid;
  if (fs.existsSync(temporary)) fail('Temporary handoff path already exists');
  fs.mkdirSync(temporary);

  try {
    const bundlePath = path.join(temporary, 'commits.bundle');
    const temporaryRef = 'refs/crossjs/handoff-build/' + handoffId + '/' + process.pid;
    const baseRef = temporaryRef + '/base';
    const headRef = temporaryRef + '/head';

    try {
      git(root, ['update-ref', baseRef, base]);
      git(root, ['update-ref', headRef, head]);
      git(root, ['bundle', 'create', bundlePath, baseRef, headRef]);
    } finally {
      gitStatus(root, ['update-ref', '-d', baseRef]);
      gitStatus(root, ['update-ref', '-d', headRef]);
    }

    git(root, ['bundle', 'verify', bundlePath]);
    const bundleHeads = listBundleHeads(root, bundlePath);
    if (!bundleHeads.some(item => item.sha === base) || !bundleHeads.some(item => item.sha === head)) {
      fail('Created bundle does not advertise both base and head commits');
    }

    const commits = git(root, ['rev-list', '--reverse', base + '..' + head])
      .split(/\r?\n/)
      .filter(Boolean);
    const changedPaths = git(root, ['diff', '--name-only', '-z', base, head], { trim: false })
      .split('\0')
      .filter(Boolean)
      .sort();

    const artifacts = [];
    for (const input of options.artifacts || []) {
      const source = resolveArtifactSource(root, input);
      const relativePath = path.join('artifacts', path.relative(root, source));
      const target = path.join(temporary, relativePath);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
      artifacts.push({
        path: relativePath.split(path.sep).join('/'),
        sha256: sha256(target),
        sizeBytes: fs.statSync(target).size
      });
    }

    const manifest = {
      schemaVersion: 1,
      handoffId,
      taskId,
      contributor: options.contributor.trim(),
      repository: 'CrossJS',
      baseCommit: base,
      headCommit: head,
      commits,
      changedPaths,
      createdAt: new Date().toISOString(),
      toolchain: {
        node: process.version,
        git: git(root, ['--version'])
      },
      bundle: {
        path: 'commits.bundle',
        sha256: sha256(bundlePath),
        sizeBytes: fs.statSync(bundlePath).size
      },
      artifacts
    };

    const errors = validateManifestShape(manifest);
    if (errors.length) fail('Generated manifest is invalid: ' + errors.join('; '));
    fs.writeFileSync(
      path.join(temporary, 'manifest.json'),
      JSON.stringify(manifest, null, 2) + '\n',
      { flag: 'wx' }
    );
    fs.renameSync(temporary, destination);

    return {
      root,
      relativePath: relativeDirectory.split(path.sep).join('/'),
      absolutePath: destination,
      manifest
    };
  } catch (error) {
    fs.rmSync(temporary, { recursive: true, force: true });
    throw error;
  }
}

function validateHandoff(options) {
  const root = repositoryRoot(options.repoRoot || process.cwd());
  const capsule = path.resolve(root, options.capsulePath);
  const records = path.resolve(root, RECORDS_ROOT);
  if (!isInside(records, capsule)) fail('Capsule must be inside ' + RECORDS_ROOT);

  rejectSymlinkComponents(records, path.relative(records, capsule));
  const realRecords = fs.realpathSync(records);
  const realCapsule = fs.realpathSync(capsule);
  if (!isInside(root, realRecords) ||
      !isInside(realRecords, realCapsule) ||
      fs.lstatSync(capsule).isSymbolicLink()) {
    fail('Capsule path resolves outside the repository handoff archive');
  }

  const manifestPath = path.join(capsule, 'manifest.json');
  const bundlePath = path.join(capsule, 'commits.bundle');
  if (!fs.existsSync(manifestPath) ||
      !fs.existsSync(bundlePath) ||
      fs.lstatSync(manifestPath).isSymbolicLink() ||
      fs.lstatSync(bundlePath).isSymbolicLink()) {
    fail('Capsule must contain regular manifest.json and commits.bundle files');
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const errors = validateManifestShape(manifest);
  if (errors.length) fail(errors.join('; '));
  if (path.basename(capsule) !== manifest.handoffId ||
      path.basename(path.dirname(capsule)) !== manifest.taskId) {
    fail('Capsule path does not match manifest taskId/handoffId');
  }
  if (sha256(bundlePath) !== manifest.bundle.sha256 ||
      fs.statSync(bundlePath).size !== manifest.bundle.sizeBytes) {
    fail('Bundle hash or size mismatch');
  }

  git(root, ['bundle', 'verify', bundlePath]);
  const bundleHeads = listBundleHeads(root, bundlePath);
  if (!bundleHeads.some(item => item.sha === manifest.baseCommit) ||
      !bundleHeads.some(item => item.sha === manifest.headCommit)) {
    fail('Bundle does not advertise the declared base and head');
  }

  for (const artifact of manifest.artifacts) {
    const artifactPath = path.resolve(capsule, artifact.path);
    if (!isInside(capsule, artifactPath) ||
        !fs.existsSync(artifactPath) ||
        !fs.statSync(artifactPath).isFile() ||
        !isInside(capsule, fs.realpathSync(artifactPath))) {
      fail('Missing or unsafe artifact: ' + artifact.path);
    }
    rejectSymlinkComponents(capsule, artifact.path);
    if (sha256(artifactPath) !== artifact.sha256 ||
        fs.statSync(artifactPath).size !== artifact.sizeBytes) {
      fail('Artifact hash or size mismatch: ' + artifact.path);
    }
  }

  return {
    status: 'passed',
    handoffId: manifest.handoffId,
    taskId: manifest.taskId,
    baseCommit: manifest.baseCommit,
    headCommit: manifest.headCommit,
    commits: manifest.commits.length,
    artifacts: manifest.artifacts.length
  };
}

function recoverHandoff(options) {
  const source = repositoryRoot(options.capsuleRepo || process.cwd());
  const capsule = path.resolve(source, options.capsulePath);
  validateHandoff({
    repoRoot: source,
    capsulePath: path.relative(source, capsule)
  });

  const manifest = JSON.parse(fs.readFileSync(path.join(capsule, 'manifest.json'), 'utf8'));
  const target = repositoryRoot(options.targetRepo);
  const bundlePath = path.join(capsule, 'commits.bundle');
  git(target, ['bundle', 'verify', bundlePath]);

  const advertisedHead = listBundleHeads(target, bundlePath)
    .find(item => item.sha === manifest.headCommit);
  if (!advertisedHead) fail('Bundle does not advertise headCommit');

  const destinationRef = 'refs/crossjs/handoffs/' + manifest.handoffId;
  if (gitStatus(target, ['show-ref', '--verify', '--quiet', destinationRef]) === 0) {
    fail('Recovery ref already exists: ' + destinationRef);
  }

  git(target, [
    'fetch', '--no-tags', bundlePath,
    advertisedHead.ref + ':' + destinationRef
  ]);

  const recovered = git(target, ['rev-parse', destinationRef + '^{commit}']);
  if (recovered !== manifest.headCommit) fail('Recovered commit does not match manifest headCommit');

  const recoveredCommits = git(target, [
    'rev-list', '--reverse', manifest.baseCommit + '..' + manifest.headCommit
  ]).split(/\r?\n/).filter(Boolean);
  if (JSON.stringify(recoveredCommits) !== JSON.stringify(manifest.commits)) {
    fail('Recovered commit sequence does not match manifest');
  }

  return {
    status: 'passed',
    ref: destinationRef,
    headCommit: recovered,
    checkoutPerformed: false
  };
}


function findDuplicateHandoffs(options = {}) {
  const root = repositoryRoot(options.repoRoot || process.cwd());
  const records = path.resolve(root, RECORDS_ROOT);
  if (!isInside(root, records)) fail('Handoff records path is outside the repository');
  if (!fs.existsSync(records)) return [];
  const realRecords = fs.realpathSync(records);
  if (!isInside(root, realRecords)) fail('Handoff records path resolves outside the repository');

  const identities = new Map();
  for (const taskEntry of fs.readdirSync(records, { withFileTypes: true })) {
    if (taskEntry.isSymbolicLink()) fail('Symlink task directories are not supported');
    if (!taskEntry.isDirectory()) continue;
    const taskDirectory = path.join(records, taskEntry.name);
    for (const handoffEntry of fs.readdirSync(taskDirectory, { withFileTypes: true })) {
      if (handoffEntry.isSymbolicLink()) fail('Symlink handoff directories are not supported');
      if (!handoffEntry.isDirectory()) continue;
      const capsulePath = path.join(taskDirectory, handoffEntry.name);
      validateHandoff({
        repoRoot: root,
        capsulePath: path.relative(root, capsulePath)
      });
      const manifest = JSON.parse(fs.readFileSync(path.join(capsulePath, 'manifest.json'), 'utf8'));
      const identity = manifest.taskId + ':' + manifest.headCommit;
      const entries = identities.get(identity) || [];
      entries.push(path.relative(root, capsulePath).split(path.sep).join('/'));
      identities.set(identity, entries);
    }
  }

  return [...identities.entries()]
    .filter(([, handoffs]) => handoffs.length > 1)
    .map(([identity, handoffs]) => {
      const separator = identity.indexOf(':');
      return {
        taskId: identity.slice(0, separator),
        headCommit: identity.slice(separator + 1),
        handoffs: handoffs.sort()
      };
    })
    .sort((left, right) =>
      left.taskId.localeCompare(right.taskId) ||
      left.headCommit.localeCompare(right.headCommit)
    );
}

function parseArguments(argumentsList) {
  const positional = [];
  const values = {};

  for (let index = 0; index < argumentsList.length; index++) {
    const token = argumentsList[index];
    if (!token.startsWith('--')) {
      positional.push(token);
      continue;
    }

    const key = token.slice(2);
    if (key === 'id') {
      if (!argumentsList[index + 1] || argumentsList[index + 1].startsWith('--')) fail('--id requires a value');
      values.handoffId = argumentsList[++index];
      continue;
    }
    if (key === 'artifact') {
      values.artifacts = values.artifacts || [];
      if (!argumentsList[index + 1] || argumentsList[index + 1].startsWith('--')) {
        fail('--artifact requires a path');
      }
      values.artifacts.push(argumentsList[++index]);
      continue;
    }

    if (!argumentsList[index + 1] || argumentsList[index + 1].startsWith('--')) {
      fail('--' + key + ' requires a value');
    }
    values[key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = argumentsList[++index];
  }

  return { positional, values };
}

function usage() {
  return [
    'CrossJS repository-contained handoff',
    '',
    '  node scripts/agent-handoff.cjs create --task-id ID --contributor ID --base SHA --head SHA [--id ID] [--artifact PATH ...]',
    '  node scripts/agent-handoff.cjs verify <capsule-path>',
    '  node scripts/agent-handoff.cjs recover <capsule-path> --into <existing-clean-repository>',
    '  node scripts/agent-handoff.cjs duplicates',
    '',
    'create writes a local capsule only; commit it through the shared development workflow.',
    'recover imports objects into refs/crossjs/handoffs/<id> and never checks out a branch.'
  ].join('\n');
}

function main(argumentsList) {
  const command = argumentsList[0];
  const parsed = parseArguments(argumentsList.slice(1));

  if (command === 'create') {
    const result = createHandoff(parsed.values);
    console.log(JSON.stringify({
      status: 'created-local-capsule',
      path: result.relativePath,
      handoffId: result.manifest.handoffId
    }, null, 2));
  } else if (command === 'verify') {
    if (!parsed.positional[0]) fail('verify requires a capsule path');
    console.log(JSON.stringify(validateHandoff({
      capsulePath: parsed.positional[0]
    }), null, 2));
  } else if (command === 'duplicates') {
    console.log(JSON.stringify({
      status: 'passed',
      duplicates: findDuplicateHandoffs()
    }, null, 2));
  } else if (command === 'recover') {
    if (!parsed.positional[0] || !parsed.values.into) {
      fail('recover requires a capsule path and --into');
    }
    console.log(JSON.stringify(recoverHandoff({
      capsulePath: parsed.positional[0],
      targetRepo: parsed.values.into
    }), null, 2));
  } else {
    console.log(usage());
    if (command) process.exitCode = 1;
  }
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error('Agent handoff failed: ' + error.message);
    process.exitCode = 1;
  }
}

module.exports = {
  createHandoff,
  validateHandoff,
  recoverHandoff,
  validateManifestShape,
  findDuplicateHandoffs,
  parseArguments
};
