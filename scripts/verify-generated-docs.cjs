'use strict';

const { execFileSync } = require('node:child_process');

const files = ['docs/API.md', 'FEATURES.md', 'src/web/docs/API.md'];

function git(args, options = {}) {
  return execFileSync('git', args, {
    cwd: process.cwd(),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options
  });
}

function fail(message, details) {
  console.error('\nGenerated documentation verification failed.');
  console.error(message);
  if (details) console.error(details.trimEnd());
  console.error('\nRegenerate and commit the documentation with:');
  console.error('  npm run docs');
  console.error('  npm run docs:web');
  console.error('  git add docs/API.md FEATURES.md src/web/docs/API.md');
  console.error('  git commit');
  process.exit(1);
}

try {
  const whitespace = git(['diff', '--check', '--', ...files]);
  if (whitespace.trim()) {
    fail('Whitespace errors were found in generated documentation:', whitespace);
  }
} catch (error) {
  fail('git diff --check reported whitespace errors:', error.stdout || error.stderr || error.message);
}

let changed;
try {
  changed = git(['diff', '--name-only', '--', ...files]).trim().split('\n').filter(Boolean);
} catch (error) {
  fail('Unable to inspect generated documentation changes:', error.stderr || error.message);
}

if (changed.length) {
  const summary = changed.map(file => '  - ' + file).join('\n');
  let diff = '';
  try {
    diff = git(['diff', '--no-ext-diff', '--no-color', '--', ...changed]);
  } catch (error) {
    diff = error.stdout || error.stderr || error.message;
  }
  fail('These generated files differ from the committed versions:\n' + summary + '\n\nReview the following diff:', diff);
}

console.log('Generated documentation is up to date (3 files checked).');
