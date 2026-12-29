'use strict';

// Run the complete unit-test tree with streamed output and a hard watchdog.
// This runner is used by the per-Node-version coverage pass, which must also
// terminate promptly when a workflow is cancelled or a test leaks a handle.
var fs = require('node:fs');
var path = require('node:path');
var childProcess = require('node:child_process');

var root = path.resolve(__dirname, '..');
var testRoot = path.join(root, 'test');
var extensions = /\.test\.(?:cjs|mjs|js)$/;
var files = [];

function collect(directory) {
  fs.readdirSync(directory, { withFileTypes: true })
    .sort(function (a, b) { return a.name.localeCompare(b.name); })
    .forEach(function (entry) {
      var fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) collect(fullPath);
      else if (entry.isFile() && extensions.test(entry.name) && entry.name !== 'io.test.mjs') files.push(fullPath);
    });
}

if (!fs.existsSync(testRoot) || !fs.statSync(testRoot).isDirectory()) {
  process.stderr.write('Test directory not found: ' + path.relative(root, testRoot) + '\n');
  process.exit(1);
}
collect(testRoot);
if (files.length === 0) {
  process.stderr.write('No unit test files found under ' + path.relative(root, testRoot) +
    '. Expected files ending in .test.cjs, .test.mjs, or .test.js.\n');
  process.exit(1);
}

var args = ['--test', '--test-reporter=tap', '--test-concurrency=2', '--require', './test/mocha-shim.cjs']
  .concat(files.map(function (file) { return path.relative(root, file); }));
var timeoutMs = Number(process.env.CROSSJS_COVERAGE_TEST_TIMEOUT_MS || 900000);
if (!Number.isFinite(timeoutMs) || timeoutMs < 1000) timeoutMs = 900000;
var child = childProcess.spawn(process.execPath, args, {
  cwd: root,
  stdio: ['ignore', 'inherit', 'inherit'],
  detached: process.platform !== 'win32'
});
var timedOut = false;
var killTimer;
var cancelledSignal = null;
var timer = setTimeout(function () {
  timedOut = true;
  process.stderr.write('\nComplete unit coverage suite exceeded ' + timeoutMs + ' ms; terminating child process.\n');
  if (process.platform !== 'win32' && child.pid) {
    try { process.kill(-child.pid, 'SIGTERM'); } catch (_) { child.kill('SIGTERM'); }
  } else child.kill('SIGTERM');
  killTimer = setTimeout(function () {
    if (process.platform !== 'win32' && child.pid) {
      try { process.kill(-child.pid, 'SIGKILL'); } catch (_) { child.kill('SIGKILL'); }
    } else child.kill('SIGKILL');
  }, 3000);
}, timeoutMs);

function terminate(signal) {
  if (cancelledSignal) return;
  cancelledSignal = signal;
  clearTimeout(timer);
  process.stderr.write('Coverage test runner received ' + signal + '; terminating test process.\\n');
  if (process.platform !== 'win32' && child.pid) {
    try { process.kill(-child.pid, 'SIGTERM'); } catch (_) { child.kill('SIGTERM'); }
  } else child.kill('SIGTERM');
  killTimer = setTimeout(function () {
    if (process.platform !== 'win32' && child.pid) {
      try { process.kill(-child.pid, 'SIGKILL'); } catch (_) { child.kill('SIGKILL'); }
    } else child.kill('SIGKILL');
  }, 3000);
}
process.on('SIGINT', function () { terminate('SIGINT'); });
process.on('SIGTERM', function () { terminate('SIGTERM'); });

child.on('error', function (error) {
  clearTimeout(timer);
  if (killTimer) clearTimeout(killTimer);
  process.stderr.write('Coverage test runner spawn error: ' + error.message + '\n');
  process.exitCode = 1;
});
child.on('close', function (status, signal) {
  clearTimeout(timer);
  if (killTimer) clearTimeout(killTimer);
  if (cancelledSignal) process.exitCode = cancelledSignal === 'SIGINT' ? 130 : 143;
  else if (timedOut) process.exitCode = 124;
  else if (status !== 0) {
    process.stderr.write('Coverage test runner exited with status ' + status + (signal ? ' (' + signal + ')' : '') + '.\n');
    process.exitCode = status || 1;
  }
});
