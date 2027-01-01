'use strict';

// Execute utility test files independently so an open handle is attributed to
// one file instead of preventing the entire npm test chain from progressing.
var childProcess = require('node:child_process');
var fs = require('node:fs');
var path = require('node:path');
var root = path.resolve(__dirname, '..');
var testDir = path.join(root, 'test', 'util');
var requestedFiles = process.argv.slice(2);
var files;
if (requestedFiles.length) {
  files = [];
  var seen = new Set();
  for (var requested of requestedFiles) {
    var normalized = String(requested).replace(/\\\\/g, '/');
    if (!/^test\\/util\\/.+\\.test\\.(?:cjs|mjs)$/.test(normalized)) {
      process.stderr.write('Unsupported utility test path: ' + requested + '\\n');
      process.exitCode = 1;
      process.exit();
    }
    var absolute = path.resolve(root, normalized);
    var relative = path.relative(testDir, absolute);
    if (!relative || relative.startsWith('..' + path.sep) || relative === '..' || path.isAbsolute(relative) ||
        !fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
      process.stderr.write('Utility test file does not exist or escapes the test directory: ' + requested + '\\n');
      process.exitCode = 1;
      process.exit();
    }
    var name = path.basename(absolute);
    if (!seen.has(name)) {
      seen.add(name);
      files.push(name);
    }
  }
} else {
  files = fs.readdirSync(testDir).filter(function (name) {
    return (name.endsWith('.test.mjs') || name.endsWith('.test.cjs'));
  }).sort();
}
var timeoutMs = Number(process.env.CROSSJS_UTIL_TEST_TIMEOUT_MS || 60000);
if (!Number.isFinite(timeoutMs) || timeoutMs < 1000) timeoutMs = 60000;
var index = 0;
var active = null;
var timer = null;
var killTimer = null;
var stopping = false;

function kill(signal) {
  if (!active || !active.pid) return;
  if (process.platform !== 'win32') {
    try { process.kill(-active.pid, signal); return; } catch (_) {}
  }
  try { active.kill(signal); } catch (_) {}
}

function stop(signal) {
  if (stopping) return;
  stopping = true;
  clearTimeout(timer);
  process.stderr.write('Utility test runner received ' + signal + '; terminating current file.\n');
  kill('SIGTERM');
  killTimer = setTimeout(function () { kill('SIGKILL'); }, 3000);
}

process.on('SIGINT', function () { stop('SIGINT'); });
process.on('SIGTERM', function () { stop('SIGTERM'); });

function next() {
  if (stopping) return;
  if (index >= files.length) {
    process.stdout.write('All ' + files.length + ' utility test files completed.\n');
    return;
  }
  var file = files[index++];
  process.stdout.write('\n--- utility tests: ' + file + ' ---\n');
  active = childProcess.spawn(process.execPath, ['--test', '--test-reporter=spec', path.join('test', 'util', file)], {
    cwd: root,
    stdio: 'inherit',
    detached: process.platform !== 'win32'
  });
  var finished = false;
  timer = setTimeout(function () {
    if (finished) return;
    finished = true;
    process.stderr.write('\nUtility test file stalled: ' + file + ' (exceeded ' + timeoutMs + ' ms).\n');
    kill('SIGTERM');
    killTimer = setTimeout(function () { kill('SIGKILL'); }, 3000);
    process.exitCode = 124;
  }, timeoutMs);
  active.on('error', function (error) {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    process.stderr.write('Unable to start ' + file + ': ' + error.message + '\n');
    process.exitCode = 1;
  });
  active.on('close', function (status, signal) {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    active = null;
    if (status !== 0) {
      process.stderr.write('Utility test file failed: ' + file +
        ' (exit ' + status + (signal ? ', signal ' + signal : '') + ').\n');
      process.exitCode = status || 1;
      return;
    }
    next();
  });
}

if (files.length === 0) {
  process.stderr.write('No utility test files found.\n');
  process.exitCode = 1;
} else {
  next();
}
