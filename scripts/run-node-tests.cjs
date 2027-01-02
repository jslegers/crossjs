'use strict';

// Stream TAP output as it is produced and bound execution time so an open handle
// or stalled test cannot leave CI apparently frozen forever.
var cp = require('node:child_process');
var fs = require('node:fs');
var path = require('node:path');
var kind = process.argv[2];
var root = path.resolve(__dirname, '..');
var dirs = kind === 'parity' ? [] : ['node', 'browser', 'web', 'compat'];
var args = ['--test', '--test-reporter=tap', '--test-concurrency=2'];
if (kind !== 'parity') args.push('--require', './test/mocha-shim.cjs');
var files = kind === 'parity'
  ? ['test/node/rc2-parity.test.mjs']
  : dirs.flatMap(function (dir) {
    return fs.readdirSync(path.join(root, 'test', dir)).filter(function (file) {
      return file.endsWith('.test.cjs') || file.endsWith('.test.mjs') || file === 'exports.test.mjs';
    }).sort().map(function (file) { return 'test/' + dir + '/' + file; });
  });
args = args.concat(files);
var timeoutMs = Number(process.env.CROSSJS_TEST_TIMEOUT_MS || 900000);
if (!Number.isFinite(timeoutMs) || timeoutMs < 1000) timeoutMs = 900000;
var child = cp.spawn(process.execPath, args, {
  cwd: root,
  stdio: ['ignore', 'pipe', 'pipe'],
  detached: process.platform !== 'win32'
});
var output = '';
var timedOut = false;
var killTimer;
var cancelledSignal = null;
function terminate(signal) {
  if (cancelledSignal) return;
  cancelledSignal = signal;
  clearTimeout(timer);
  process.stderr.write('Node test runner received ' + signal + '; terminating test process.\\n');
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
function append(chunk, stream) {
  var text = chunk.toString();
  output += text;
  stream.write(chunk);
}
child.stdout.on('data', function (chunk) { append(chunk, process.stdout); });
child.stderr.on('data', function (chunk) { append(chunk, process.stderr); });
var timer = setTimeout(function () {
  timedOut = true;
  process.stderr.write('\nNode test suite exceeded ' + timeoutMs + ' ms; terminating child process.\n');
  if (process.platform !== 'win32' && child.pid) {
    try { process.kill(-child.pid, 'SIGTERM'); } catch (_) { child.kill('SIGTERM'); }
  } else child.kill('SIGTERM');
  killTimer = setTimeout(function () {
    if (process.platform !== 'win32' && child.pid) {
      try { process.kill(-child.pid, 'SIGKILL'); } catch (_) { child.kill('SIGKILL'); }
    } else child.kill('SIGKILL');
  }, 3000);
}, timeoutMs);
child.on('error', function (error) {
  clearTimeout(timer);
  if (killTimer) clearTimeout(killTimer);
  process.stderr.write('Node test runner spawn error: ' + error.message + '\n');
  process.exitCode = 1;
});
child.on('close', function (status, signal) {
  clearTimeout(timer);
  if (killTimer) clearTimeout(killTimer);
  function count(name) {
    var match = output.match(new RegExp('^# ' + name + ' (\d+)$', 'm'));
    return match ? Number(match[1]) : null;
  }
  var failed = output.split(/\r?\n/).filter(function (line) {
    return /^\s*not ok \d+ - /.test(line) && line.indexOf('# TODO') === -1;
  }).map(function (line) { return line.trim(); });
  var details = [], lines = output.split(/\r?\n/);
  for (var i = 0; i < lines.length; i++) {
    if (/^\s*not ok \d+ - /.test(lines[i]) && lines[i].indexOf('# TODO') === -1) {
      var detail = [lines[i]];
      for (var j = i + 1; j < lines.length; j++) { detail.push(lines[j]); if (lines[j].trim() === '...') break; }
      details.push(detail.join('\n'));
    }
  }
  var major = Number(process.versions.node.split('.')[0]);
  var report = {
    suite: kind, status: !timedOut && status === 0 ? 'passed' : 'failed',
    total: count('tests'), passed: count('pass'), failed: count('fail'),
    skipped: count('skipped'), failureTests: failed, failureDetails: details,
    timedOut: timedOut, timeoutMs: timeoutMs, exitSignal: signal || null,
    node: process.version, nodeMajor: major
  };
  // Keep the full TAP stream available above, but finish with a compact,
  // human-readable summary so CI logs do not need to be searched manually.
  process.stdout.write('\\n=== Node test summary (' + kind + ', ' + process.version + ') ===\\n');
  process.stdout.write('Result: ' + report.status.toUpperCase() +
    ' | tests: ' + (report.total == null ? 'unknown' : report.total) +
    ' | passed: ' + (report.passed == null ? 'unknown' : report.passed) +
    ' | failed: ' + (report.failed == null ? 'unknown' : report.failed) +
    ' | skipped: ' + (report.skipped == null ? 'unknown' : report.skipped) + '\\n');
  if (timedOut) process.stdout.write('Timeout: suite exceeded ' + timeoutMs + ' ms.\\n');
  if (signal) process.stdout.write('Child process signal: ' + signal + '\\n');
  if (details.length) {
    process.stdout.write('\\nFailed tests and diagnostics:\\n');
    details.forEach(function (detail, index) {
      process.stdout.write('\\n' + (index + 1) + ') ' + detail + '\\n');
    });
  } else if (status !== 0 && !timedOut && !cancelledSignal) {
    process.stdout.write('The test process failed without a TAP not-ok record; inspect stderr above.\\n');
  } else if (report.status === 'passed') {
    process.stdout.write('No failed tests.\\n');
  }
  var reports = path.join(root, 'reports');
  fs.mkdirSync(reports, { recursive: true });
  var stem = kind === 'parity' ? 'node-parity' : 'node-regression';
  fs.writeFileSync(path.join(reports, stem + '-node' + major + '.json'), JSON.stringify(report, null, 2) + '\n');
  fs.writeFileSync(path.join(reports, stem + '.json'), JSON.stringify(report, null, 2) + '\n');
  if (cancelledSignal) process.exitCode = cancelledSignal === 'SIGINT' ? 130 : 143;
  else if (timedOut) process.exitCode = 124;
  else if (status !== 0) process.exitCode = status || 1;
});
