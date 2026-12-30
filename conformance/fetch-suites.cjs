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
  // Blob filtering is valuable for sparse suites such as WPT, but it leaves
  // a promisor remote that must lazily fetch every file during checkout.
  // Test262 is checked out in full, so fetch its blobs up front: this avoids
  // fragile lazy-fetch RPCs (notably on older Git/libcurl combinations).
  const fetchArgs = ['fetch', '-q', '--depth', '1'];
  if (s.sparse.length) fetchArgs.push('--filter=blob:none');
  fetchArgs.push('origin', s.commit);
  git(...fetchArgs);
  git('checkout', '-q', 'FETCH_HEAD');
}
