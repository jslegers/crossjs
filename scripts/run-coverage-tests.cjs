'use strict';

// Node 18/20 do not expand glob patterns passed to `node --test`.
// The repository has no test/coverage directory, so run the project's
// existing unit-test files explicitly instead of targeting a nonexistent path.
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

var args = ['--test', '--require', './test/mocha-shim.cjs'].concat(files.map(function (file) {
  return path.relative(root, file);
}));
var result = childProcess.spawnSync(process.execPath, args, {
  cwd: root,
  stdio: 'inherit'
});

if (result.error) {
  process.stderr.write(String(result.error) + '\n');
  process.exit(1);
}
process.exit(result.status === null ? 1 : result.status);
