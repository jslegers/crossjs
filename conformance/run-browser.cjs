'use strict';
// Loads every module of the built browser graph and checks behaviour in one Playwright browser.
const fs = require('fs'), path = require('path'), http = require('http');
const { root, walk, tally, write } = require('./common.cjs');
const browserName = process.argv[2] || 'chromium', name = 'playwright-' + browserName;
function notRun(reason) { write(name, { status: 'not-run', browser: browserName, reason }); console.error(name + ': not run: ' + reason); process.exit(1); }
let playwright; try { playwright = require('playwright'); } catch (_) { notRun('Playwright is not installed'); }
const dist = path.join(root, 'dist/browser');
if (!fs.existsSync(dist)) notRun('Run npm run build first');
const server = http.createServer((req, res) => {
  const file = path.resolve(dist, '.' + req.url.split('?')[0]);
  if (req.url === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end('<!doctype html>'); }
  if (!file.startsWith(dist + path.sep) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': 'text/javascript' }); res.end(fs.readFileSync(file));
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  let browser;
  try { browser = await (browserName === 'edge' ? playwright.chromium.launch({ channel: 'msedge' }) : playwright[browserName].launch()); }
  catch (e) { server.close(); notRun('Browser failed to launch: ' + e.message.split('\n')[0]); }
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:' + server.address().port + '/');
  const results = [];
  const check = async (test, fn, arg) => {
    try { if (await page.evaluate(fn, arg) !== true) throw new Error('assertion returned false'); results.push({ test, status: 'passed' }); }
    catch (e) { results.push({ test, status: 'failed', reason: e.message.split('\n')[0] }); }
  };
  for (const file of walk(dist, f => f.endsWith('.mjs'))) {
    const rel = '/' + path.relative(dist, file).split(path.sep).join('/');
    await check('import ' + rel, async p => !!(await import(p)), rel);
  }
  await check('es polyfills behave when natives are removed', async () => {
    delete Array.prototype.at; delete Object.hasOwn; delete String.prototype.replaceAll; delete Promise.withResolvers;
    for (const n of ['array-at', 'object-has-own', 'string-replace-all', 'promise-with-resolvers']) (await import(`/modules/es/${n}.mjs`)).default.install(globalThis);
    const d = Promise.withResolvers(); d.resolve(1);
    return [1, 2].at(-1) === 2 && Object.hasOwn({ a: 1 }, 'a') && 'aa'.replaceAll('a', 'b') === 'bb' && await d.promise === 1;
  });
  await check('Buffer base64 round trip', async () => { const m = await import('/browser.mjs'); return m.Buffer.from('ok').toString('base64') === 'b2s='; });
  await check('EventEmitter delivers once', async () => { const { EventEmitter } = await import('/browser.mjs'); const e = new EventEmitter(); let n = 0; e.once('x', () => n++); e.emit('x'); e.emit('x'); return n === 1; });
  const version = browser.version();
  await browser.close(); server.close();
  const summary = tally(results);
  write(name, { status: summary.failed ? 'failed' : 'passed', browser: browserName, browserVersion: version, summary, results });
  console.log(name, JSON.stringify(summary));
  if (summary.failed) process.exitCode = 1;
})();
