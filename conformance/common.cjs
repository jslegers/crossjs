'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.resolve(__dirname, '..');
const lock = require('./suites.lock.json');
const out = path.join(root, 'reports');
function suiteDir(name) {
  const dir = path.join(process.env.SUITES_DIR || path.join(root, '.suites'), name);
  let head = null;
  try { head = cp.execFileSync('git', ['rev-parse', 'HEAD'], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (_) {}
  if (!fs.existsSync(path.join(dir, '.git')) || head !== lock[name].commit) return null;
  return dir;
}
function walk(dir, keep, found = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, keep, found); else if (keep(p)) found.push(p);
  }
  return found.sort();
}
function tally(results) {
  const t = { total: results.length, passed: 0, failed: 0, skipped: 0 };
  for (const r of results) t[r.status]++;
  return t;
}
function write(name, data) {
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(Object.assign({ suite: name, generatedAt: new Date().toISOString(), node: process.version }, data), null, 2) + '\n');
}
module.exports = { root, lock, out, suiteDir, walk, tally, write };
