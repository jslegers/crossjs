'use strict';

const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const files = [
  'docs/API.md',
  'FEATURES.md',
  'src/es/docs/API.md',
  'src/node/docs/API.md',
  'src/util/docs/API.md',
  'src/web/docs/API.md'
];

function git(args) {
  return execFileSync('git', args, {
    cwd: process.cwd(),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  });
}

function fail(message, details) {
  console.error('\nGenerated documentation verification failed.');
  console.error(message);
  if (details) console.error(details.trimEnd());
  console.error('\nRegenerate and commit the documentation with:');
  console.error('  npm run docs:verify');
  console.error('  git add ' + files.join(' '));
  console.error('  git commit');
  process.exit(1);
}

const missing = files.filter(file => !fs.existsSync(file));
if (missing.length) {
  fail('Generated documentation files are missing:\n' + missing.map(file => '  - ' + file).join('\n'));
}

const untracked = [];
for (const file of files) {
  try {
    git(['ls-files', '--error-unmatch', '--', file]);
  } catch {
    untracked.push(file);
  }
}
if (untracked.length) {
  fail('Generated documentation files must be tracked by Git:\n' + untracked.map(file => '  - ' + file).join('\n'));
}

let whitespace;
try {
  whitespace = git(['diff', '--check', 'HEAD', '--', ...files]);
} catch (error) {
  fail('Unable to check generated documentation whitespace or Git state:', error.stderr || error.message);
}
if (whitespace.trim()) {
  fail('Whitespace errors were found in generated documentation:', whitespace);
}

let changed;
try {
  changed = git(['diff', '--name-only', 'HEAD', '--', ...files]).trim().split('\n').filter(Boolean);
} catch (error) {
  fail('Unable to inspect generated documentation changes:', error.stderr || error.message);
}

if (changed.length) {
  const summary = changed.map(file => '  - ' + file).join('\n');
  let diff = '';
  try {
    diff = git(['diff', '--no-ext-diff', '--no-color', 'HEAD', '--', ...changed]);
  } catch (error) {
    diff = error.stdout || error.stderr || error.message;
  }
  fail('These generated files differ from HEAD (including staged changes):\n' + summary + '\n\nReview the following diff:', diff);
}

console.log('Generated documentation is up to date (' + files.length + ' files checked).');
