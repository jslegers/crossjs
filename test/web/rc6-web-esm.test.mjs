import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import * as CrossJS from '../../index.mjs';
test('RC6 ESM exposes independent Blob, File, FormData and byte streams', async () => {
  const blob = new CrossJS.Blob(['crossjs']); assert.equal(await blob.text(), 'crossjs');
  const file = new CrossJS.File(['data'], 'sample.txt'); assert.equal(file.name, 'sample.txt');
  const form = new CrossJS.FormData(); form.append('file', file); assert.equal(form.get('file').name, 'sample.txt');
  const stream = new CrossJS.ReadableStream({type:'bytes',start(c){c.enqueue(new Uint8Array([9,8]));c.close();}});
  const reader = stream.getReader({mode:'byob'}); assert.deepEqual(Array.from((await reader.read(new Uint8Array(4))).value),[9,8]);
});
test('RC6 ESM Fetch uses the Node HTTP transport', async () => {
  const server=http.createServer((req,res)=>{res.statusCode=202;res.setHeader('x-crossjs','yes');res.end('independent');});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try { const r=await CrossJS.fetch(`http://127.0.0.1:${server.address().port}/`); assert.equal(r.status,202);assert.equal(r.headers.get('x-crossjs'),'yes');assert.equal(await r.text(),'independent'); }
  finally { await new Promise(resolve=>server.close(resolve)); }
});
