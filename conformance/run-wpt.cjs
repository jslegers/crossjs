'use strict';
// Runs pinned WPT window, worker, any and HTML tests against CrossJS fallbacks.
// This focused runner serves static WPT resources; dynamic wptserve handlers remain out of scope.
const fs = require('fs'), path = require('path'), http = require('http');
const { root, lock, suiteDir, walk, tally, write } = require('./common.cjs');
const browserName = process.argv[2] || 'chromium';
const name = 'wpt-' + browserName;
const AREAS = [
  { id: 'web.text-encoding', dir: 'encoding', module: '/dist/browser/src/web/polyfills/text-encoding.mjs',
    setup: 'globalThis.TextEncoder=undefined;globalThis.TextDecoder=undefined;m.install(globalThis);' },
  { id: 'web.abort-controller', dir: 'dom/abort', module: '/dist/browser/src/web/polyfills/abort-controller.mjs',
    setup: 'globalThis.AbortController=undefined;globalThis.AbortSignal=undefined;const fresh=await import(M+"?fallback");Object.assign(globalThis,fresh.default);' },
  { id: 'web.url', dir: 'url', module: '/dist/browser/src/web/polyfills/url.mjs',
    setup: 'globalThis.URL=undefined;globalThis.URLSearchParams=undefined;Object.assign(globalThis,m.default);' },
  { id: 'web.streams', dir: 'streams', module: '/dist/browser/src/web/polyfills/streams.mjs',
    setup: 'globalThis.ReadableStream=undefined;globalThis.WritableStream=undefined;globalThis.TransformStream=undefined;Object.assign(globalThis,m.default);' },
  { id: 'web.fetch', dir: 'fetch', module: '/dist/browser/src/web/polyfills/fetch.mjs',
    setup: 'globalThis.fetch=undefined;Object.assign(globalThis,m.default);globalThis.fetch=m.fetch;' },
  { id: 'web.blob', dir: 'FileAPI', module: '/dist/browser/src/web/polyfills/blob.mjs',
    setup: 'globalThis.Blob=undefined;globalThis.File=undefined;Object.assign(globalThis,m.default);' },
  { id: 'web.form-data', dir: 'xhr/formdata', module: '/dist/browser/src/web/polyfills/form-data.mjs',
    setup: "globalThis.FormData=undefined;Object.assign(globalThis,m.default);" },
  { id: 'web.structured-clone', dir: 'html/webappapis/structured-clone', module: '/dist/browser/src/web/structured-clone.js',
    setup: 'globalThis.structuredClone=undefined;m.installStructuredClone(globalThis);' }
];
// WPT_AREAS=web.url,web.streams limits a run; the report then covers only those areas.
if (process.env.WPT_AREAS) { const only = process.env.WPT_AREAS.split(','); AREAS.splice(0, AREAS.length, ...AREAS.filter(a => only.includes(a.id))); }
function notRun(reason) { write(name, { status: 'not-run', browser: browserName, reason }); console.error(name + ': not run: ' + reason); process.exit(1); }
const suite = suiteDir('wpt');
if (!suite) notRun('Pinned checkout missing: run npm run suites:fetch');
let playwright; try { playwright = require('playwright'); } catch (_) { notRun('Playwright is not installed'); }
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.html': 'text/html' };

function page(area, rel, variant, search) {
  const src = fs.readFileSync(path.join(suite, rel), 'utf8');
  const scripts = [...src.matchAll(/^\/\/ META: script=(.+)$/gm)].map(m => path.posix.resolve('/' + path.posix.dirname(rel), m[1].trim()));
  const setup = variant === 'native' ? '' : `const M=${JSON.stringify(area.module)};const m=await import(M);${area.setup}`;
  // Scripts are added in order only after the implementation under test is installed.
  return `<!doctype html><meta charset=utf-8><div id=log></div><script src=/resources/testharness.js></script><script type=module>
setup({explicit_done:true,output:false});
add_completion_callback((tests,h)=>{window.__done={harness:h.status,message:h.message,tests:tests.map(t=>({name:t.name,status:t.status,message:t.message}))};});
window.GLOBAL={isWindow:()=>true,isWorker:()=>false,isShadowRealm:()=>false};
try{history.replaceState(null,'',${JSON.stringify(search || '/__run')});
${setup}
for(const s of ${JSON.stringify([...scripts, '/' + rel])}){await new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=()=>no(new Error('cannot load '+s));document.head.append(e);});}
done();}catch(e){window.__done={harness:1,message:String(e),tests:[]};}
</script>`;
}

function workerPage(area, rel, variant) {
  const src = fs.readFileSync(path.join(suite, rel), 'utf8');
  const scripts = [...src.matchAll(/^\/\/ META: script=(.+)$/gm)].map(m => path.posix.resolve('/' + path.posix.dirname(rel), m[1].trim()));
  const setup = variant === 'native' ? '' : `const M=${JSON.stringify(area.module)};const m=await import(M);${area.setup}`;
    const code = `self.GLOBAL={isWindow:()=>false,isWorker:()=>true,isShadowRealm:()=>false};\n${setup}\n` +
    `const harness=await (await fetch(new URL('/resources/testharness.js',self.location.origin))).text();new Function(harness)();` +
    `setup({explicit_done:true,output:false});add_completion_callback((tests,h)=>postMessage({__crossjsDone:{harness:h.status,message:h.message,tests:tests.map(t=>({name:t.name,status:t.status,message:t.message}))}}));` +
    `for(const u of ${JSON.stringify(scripts)}){const t=await(await fetch(new URL(u,self.location.origin))).text();new Function(t)();}` +
    `const t=await(await fetch(new URL(${JSON.stringify('/' + rel)},self.location.origin))).text();new Function(t)();done();`;
  return `<!doctype html><meta charset=utf-8><script>const source=${JSON.stringify(code)};const blob=new Blob([source],{type:'text/javascript'});const w=new Worker(URL.createObjectURL(blob),{type:'module'});w.onmessage=e=>{if(e.data&&e.data.__crossjsDone)window.__done=e.data.__crossjsDone;};w.onerror=e=>window.__done={harness:1,message:e.message,tests:[]};</script>`;
}
function htmlPage(area, rel, variant) {
  let html = fs.readFileSync(path.join(suite, rel), 'utf8');
  const setup = variant === 'native' ? '' : `const M=${JSON.stringify(area.module)};const m=await import(M);${area.setup}`;
  // Convert inline/external scripts to inert placeholders. A module bootstrap installs
  // the fallback first, then restores scripts in document order (including testharness).
  let index = 0;
  html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, (whole, attrs, body) => {
    const n = index++;
    return `<script type="application/x-crossjs-deferred" data-crossjs-index="${n}" data-crossjs-attrs="${encodeURIComponent(attrs)}">${body.replace(/<\/script/gi,'<\\/script')}</script>`;
  });
  const bootstrap = `<script type="module">${setup}
const deferred=[...document.querySelectorAll('script[data-crossjs-index]')];
for(const old of deferred){const attrs=decodeURIComponent(old.dataset.crossjsAttrs||'');const temp=document.createElement('template');temp.innerHTML='<script '+attrs+'></scr'+'ipt>';const fresh=temp.content.firstChild;if(old.textContent&&!fresh.src)fresh.textContent=old.textContent;const isHarness=/testharness\.js(?:[?#]|$)/.test(fresh.src||attrs);if(fresh.src){await new Promise((ok,no)=>{fresh.onload=ok;fresh.onerror=()=>no(new Error('script load failed: '+fresh.src));old.replaceWith(fresh);});}else old.replaceWith(fresh);if(isHarness){const callback=document.createElement('script');callback.textContent="add_completion_callback((tests,h)=>{window.__done={harness:h.status,message:h.message,tests:tests.map(t=>({name:t.name,status:t.status,message:t.message}))};});";fresh.after(callback);}}
</script>`;
  html = html.replace(/<head([^>]*)>/i, `<head$1>${bootstrap}`);
  if (!/<head\b/i.test(html)) html = bootstrap + html;
  return html;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/__html') { const area=AREAS.find(a=>a.id===url.searchParams.get('area'));res.writeHead(200,{'content-type':'text/html'});return res.end(htmlPage(area,url.searchParams.get('test'),url.searchParams.get('variant'))); }
  if (url.pathname === '/__run') {
    const area = AREAS.find(a => a.id === url.searchParams.get('area'));
    res.writeHead(200, { 'content-type': 'text/html' });
    return res.end(page(area, url.searchParams.get('test'), url.searchParams.get('variant'), url.searchParams.get('search')));
  }
  // Same alias wptserve provides for idlharness.
  if (url.pathname === '/resources/WebIDLParser.js') url.pathname = '/resources/webidl2/lib/webidl2.js';
  const base = url.pathname.startsWith('/dist/') ? root : suite;
  const file = path.resolve(base, '.' + decodeURIComponent(url.pathname));
  if (!file.startsWith(base + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); res.end(data);
  });
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  let browser;
  try { browser = await (browserName === 'edge' ? playwright.chromium.launch({ channel: 'msedge' }) : playwright[browserName].launch()); }
  catch (e) { server.close(); notRun('Browser failed to launch: ' + e.message.split('\n')[0]); }
  const results = [], files = [], unexecuted = [];
  for (const area of AREAS) {
    const areaFiles = walk(path.join(suite, area.dir), f => /\.(js|html)$/.test(f));
    const maxFiles = Number(process.env.WPT_MAX_FILES) || 0;
    let selectedCount = 0;
    console.log('[wpt] ' + browserName + ' area=' + area.id + ' discovered=' + areaFiles.length + (maxFiles ? ' limit=' + maxFiles : ' full'));
    for (const f of areaFiles) {
      const rel = path.relative(suite, f).split(path.sep).join('/');
      const kind=rel.endsWith('.any.js')?'any':rel.endsWith('.window.js')?'window':rel.endsWith('.worker.js')?'worker':rel.endsWith('.html')?'html':null;if(!kind)continue;
      // WPT_KINDS=any,window limits the file types, e.g. to skip .html files that need wptserve.
      if (process.env.WPT_KINDS && !process.env.WPT_KINDS.split(',').includes(kind)) continue;
      if (maxFiles && selectedCount >= maxFiles) continue;
      selectedCount++;
      console.log('[wpt] selected ' + area.id + '/' + rel + ' (' + selectedCount + (maxFiles ? '/' + maxFiles : '') + ')');
      const source=fs.readFileSync(f,'utf8');
      const searches = kind==='html'?['']:[...source.matchAll(/^\/\/ META: variant=(.*)$/gm)].map(m => m[1].trim());
      const globalMeta=(source.match(/^\/\/ META: global=(.*)$/m)||[])[1]||'window';const globals=kind==='any'?globalMeta.split(',').map(v=>v.trim()):[kind==='worker'?'worker':'window'];
      for (const search of searches.length ? searches : ['']) for (const globalType of globals) for (const variant of ['native', 'crossjs']) {
        if(!['window','worker'].includes(globalType)){unexecuted.push({area:area.id,test:rel,reason:'unsupported WPT global: '+globalType});continue;}
        console.log('[wpt] running ' + area.id + '/' + rel + ' global=' + globalType + ' variant=' + variant);
        // A test can take the whole browser down; record it and carry on with a fresh one.
        if (!browser.isConnected()) browser = await (browserName === 'edge' ? playwright.chromium.launch({ channel: 'msedge' }) : playwright[browserName].launch());
        let tab;
        try { tab = await browser.newPage(); } catch (_) { browser = await (browserName === 'edge' ? playwright.chromium.launch({ channel: 'msedge' }) : playwright[browserName].launch()); tab = await browser.newPage(); }
        let done;
        try {
          const useWorker=globalType==='worker',route=kind==='html'?'__html':useWorker?'__worker':'__run';
          if(useWorker){const html=workerPage(area,rel,variant);await tab.route('**/__worker*',handler=>handler.fulfill({status:200,contentType:'text/html',body:html}));}
          await tab.goto(`http://127.0.0.1:${server.address().port}/${route}?area=${area.id}&variant=${variant}&test=${encodeURIComponent(rel)}&search=${encodeURIComponent(search)}`);
          done = await (await tab.waitForFunction(() => window.__done, null, { timeout: Number(process.env.WPT_TIMEOUT) || 30000 })).jsonValue();
        } catch (e) { done = { harness: 2, message: e.message.split('\n')[0], tests: [] }; }
        await tab.close().catch(() => {});
        const id = rel + search + ':' + globalType;
        files.push({ area: area.id, variant, test: id, harness: done.harness === 0 ? 'ok' : 'error', message: done.message || null });
        if (done.harness !== 0 && !done.tests.length) results.push({ area: area.id, variant, test: id, subtest: '(harness)', status: 'failed', reason: String(done.message).slice(0, 200) });
        for (const t of done.tests) results.push({ area: area.id, variant, test: id, subtest: t.name,
          status: t.status === 0 ? 'passed' : t.status === 3 || t.status === 4 ? 'skipped' : 'failed', ...(t.status ? { reason: String(t.message).slice(0, 200) } : {}) });
      }
    }
  }
  const version = browser.version();
  await browser.close(); server.close();
  const summary = {}, byArea = {};
  for (const v of ['native', 'crossjs']) summary[v] = tally(results.filter(r => r.variant === v));
  for (const a of AREAS) byArea[a.id] = Object.fromEntries(['native', 'crossjs'].map(v => [v, tally(results.filter(r => r.area === a.id && r.variant === v))]));
  const harnessErrors = files.filter(f => f.variant === 'crossjs' && f.harness !== 'ok').length;
  const failed = summary.crossjs.failed > 0 || harnessErrors > 0 || !summary.crossjs.total;
  write(name, { status: failed ? 'failed' : unexecuted.length || summary.crossjs.skipped ? 'partial' : 'passed', browser: browserName, browserVersion: version,
    commit: lock.wpt.commit, selectedAreas: AREAS.map(a => a.id), selectedKinds: process.env.WPT_KINDS || 'all', maxFilesPerArea: Number(process.env.WPT_MAX_FILES) || null, summary, byArea, anyJsRuns: files.length / 2, supportedTestTypes: ['.any.js', '.window.js', '.worker.js', '.html'], harnessErrors, unexecutedFiles: unexecuted, files, results });
  console.log(name, JSON.stringify(summary), 'unexecuted files:', unexecuted.length);
  if (failed) process.exitCode = 1;
})();
