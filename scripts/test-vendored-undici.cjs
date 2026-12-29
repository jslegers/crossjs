'use strict';

// Run the upstream Undici JavaScript conformance suite against CrossJS's vendored
// source while c8 is collecting coverage. The temporary checkout supplies tests
// and fixtures only; symlinks ensure Node loads the actual vendored files so
// c8 attributes execution to modules/web/src/vendor/undici.
var fs = require('node:fs');
var os = require('node:os');
var path = require('node:path');
var childProcess = require('node:child_process');

if (!process.env.NODE_V8_COVERAGE) {
  process.stdout.write('Skipping upstream Undici suite outside c8 coverage run.\n');
  process.exit(0);
}

var root = path.resolve(__dirname, '..');
var vendor = path.join(root, 'modules/web/src/vendor/undici');
var checkout = fs.mkdtempSync(path.join(os.tmpdir(), 'crossjs-undici-tests-'));

function run(command, args, options) {
  var result = childProcess.spawnSync(command, args, Object.assign({
    cwd: checkout,
    stdio: 'inherit',
    env: process.env
  }, options || {}));

  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status === null ? 1 : result.status);
}

try {
  run('git', [
    'clone', '--quiet', '--depth', '1', '--branch', 'v8.14.1',
    'https://github.com/nodejs/undici.git', checkout
  ]);

  run('npm', [
    'ci', '--ignore-scripts', '--no-audit', '--no-fund'
  ]);

  // Replace only the upstream checkout's source entrypoints with symlinks to
  // the exact vendored files. Keep upstream tests, fixtures and dev tooling.
  ['index.js', 'index-fetch.js'].forEach(function (name) {
    var destination = path.join(checkout, name);
    if (fs.existsSync(destination)) fs.unlinkSync(destination);
    fs.symlinkSync(path.join(vendor, name), destination);
  });

  var lib = path.join(checkout, 'lib');
  if (fs.existsSync(lib)) fs.rmSync(lib, { recursive: true, force: true });
  fs.symlinkSync(path.join(vendor, 'lib'), lib, 'dir');

  // The GitHub Actions reporter in upstream Undici assumes stack locations are
  // always present. Vendored paths and Node 22 can legitimately produce a
  // null location, so use the normal terminal reporter in this nested run.
  var testEnv = Object.assign({}, process.env);
  delete testEnv.GITHUB_ACTIONS;

  run('npm', ['run', 'test:javascript'], { env: testEnv });

  // Upstream's default JavaScript script omits the HTTP/2 suites. Run them
  // explicitly so client-h2 and its Fetch integration are included in c8.
  run('npm', ['run', 'test:h2'], { env: testEnv });
} finally {
  fs.rmSync(checkout, { recursive: true, force: true });
}
