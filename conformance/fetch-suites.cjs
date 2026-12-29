'use strict';
// Fetches the exact upstream commits in suites.lock.json into .suites/ (or SUITES_DIR).
const fs = require('fs'), path = require('path'), cp = require('child_process');
const lock = require('./suites.lock.json');
const base = process.env.SUITES_DIR || path.join(__dirname, '..', '.suites');
for (const name of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(lock)) {
  const s = lock[name], dir = path.join(base, name);
  const git = (...a) => cp.execFileSync('git', a, { cwd: dir, stdio: 'inherit' });
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(path.join(dir, '.git'))) { git('init', '-q'); git('remote', 'add', 'origin', s.repo); }
  if (s.sparse.length) git('sparse-checkout', 'set', ...s.sparse);
  git('fetch', '-q', '--depth', '1', '--filter=blob:none', 'origin', s.commit);
  git('checkout', '-q', 'FETCH_HEAD');
}
