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

// This runner is also invoked after earlier CI steps that may have failed.
// Prepare generated runtime artifacts and the public API audit independently so
// the complete-suite coverage result is not polluted by missing build outputs.
function runPrerequisite(script) {
  childProcess.execFileSync(process.execPath, [script], {
    cwd: root,
    stdio: 'inherit'
  });
}
[
  'scripts/build-urlpattern-polyfill.mjs',
  'scripts/build-protobufjs.mjs',
  'scripts/build-gltf.mjs',
  'scripts/build.cjs',
  'scripts/audit-public-api.cjs'
].forEach(runPrerequisite);

function collect(directory) {
  fs.readdirSync(directory, { withFileTypes: true })
    .sort(function (a, b) { return a.name.localeCompare(b.name); })
    .forEach(function (entry) {
      var fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) collect(fullPath);
      else if (entry.isFile() && extensions.test(entry.name)) files.push(fullPath);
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
  stdio: ['ignore', 'pipe', 'pipe'],
  detached: process.platform !== 'win32'
});
var timedOut = false;
var stdout = '';
var stderr = '';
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

child.stdout.on('data', function (chunk) {
  stdout += chunk.toString();
  process.stdout.write(chunk);
});
child.stderr.on('data', function (chunk) {
  stderr += chunk.toString();
  process.stderr.write(chunk);
});

child.on('error', function (error) {
  clearTimeout(timer);
  if (killTimer) clearTimeout(killTimer);
  process.stderr.write('Coverage test runner spawn error: ' + error.message + '\n');
  process.exitCode = 1;
});
child.on('close', function (status, signal) {
  clearTimeout(timer);
  if (killTimer) clearTimeout(killTimer);

  function count(name) {
    var match = stdout.match(new RegExp('^# ' + name + ' (\d+)$', 'm'));
    return match ? Number(match[1]) : null;
  }
  var lines = stdout.split(/\r?\n/);
  var failures = [];
  for (var i = 0; i < lines.length; i++) {
    if (/^\s*not ok \d+ - /.test(lines[i]) && lines[i].indexOf('# TODO') === -1) {
      var detail = [lines[i]];
      for (var j = i + 1; j < lines.length; j++) {
        detail.push(lines[j]);
        if (lines[j].trim() === '...') break;
      }
      failures.push(detail.join('\n'));
    }
  }

  process.stdout.write('\n=== Coverage test summary (' + process.version + ') ===\n');
  process.stdout.write('Result: ' + (!timedOut && status === 0 && !cancelledSignal ? 'PASSED' : 'FAILED') +
    ' | tests: ' + (count('tests') == null ? 'unknown' : count('tests')) +
    ' | passed: ' + (count('pass') == null ? 'unknown' : count('pass')) +
    ' | failed: ' + (count('fail') == null ? 'unknown' : count('fail')) +
    ' | skipped: ' + (count('skipped') == null ? 'unknown' : count('skipped')) + '\n');

  if (failures.length) {
    process.stdout.write('\nFailed tests and diagnostics:\n');
    failures.forEach(function (failure, index) {
      process.stdout.write('\n' + (index + 1) + ') ' + failure + '\n');
    });
  } else if (timedOut) {
    process.stdout.write('Timeout: complete coverage suite exceeded ' + timeoutMs + ' ms.\n');
  } else if (cancelledSignal) {
    process.stdout.write('Cancelled by ' + cancelledSignal + '.\n');
  } else if (status !== 0) {
    process.stdout.write('No TAP failure record was emitted. Process status: ' + status +
      (signal ? ' (' + signal + ')' : '') + '.\n');
    if (stderr.trim()) process.stdout.write('\nCaptured stderr:\n' + stderr.trim() + '\n');
  } else {
    process.stdout.write('No failed tests.\n');
  }

  if (cancelledSignal) process.exitCode = cancelledSignal === 'SIGINT' ? 130 : 143;
  else if (timedOut) process.exitCode = 124;
  else if (status !== 0) {
    process.stderr.write('Coverage test runner exited with status ' + status + (signal ? ' (' + signal + ')' : '') + '.\n');
    process.exitCode = status || 1;
  }
});
