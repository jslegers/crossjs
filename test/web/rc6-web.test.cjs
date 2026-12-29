'use strict';
const assert=require('node:assert/strict');
const {Blob,File}=require('../../src/web/polyfills/blob.cjs');
const {FormData}=require('../../src/web/polyfills/form-data.cjs');
const {ReadableStream,WritableStream}=require('../../src/web/polyfills/streams.cjs');
const {URL,URLSearchParams}=require('../../src/web/polyfills/url.cjs');
const {fetch}=require('../../src/web/polyfills/fetch.cjs');
const http=require('node:http');
(async()=>{
 const b=new Blob(['hello ',new Uint8Array([0x77,0x6f,0x72,0x6c,0x64])],{type:'text/plain'});assert.equal(b.size,11);assert.equal(await b.text(),'hello world');assert.equal(await b.slice(6).text(),'world');
 const f=new File(['abc'],'a.txt',{type:'text/plain',lastModified:123});assert.equal(f.name,'a.txt');assert.equal(f.lastModified,123);assert.equal(await f.text(),'abc');
 const fd=new FormData();fd.append('a','1');fd.append('a','2');fd.append('file',f);assert.deepEqual(fd.getAll('a'),['1','2']);assert.equal(fd.get('file').name,'a.txt');fd.set('a','3');assert.deepEqual(fd.getAll('a'),['3']);
 let byobController;const bs=new ReadableStream({type:'bytes',start(c){byobController=c;},pull(c){c.enqueue(new Uint8Array([1,2,3,4]));c.close();}});const br=bs.getReader({mode:'byob'});const v=new Uint8Array(2);const first=await br.read(v);assert.deepEqual(Array.from(first.value),[1,2]);const second=await br.read(new Uint8Array(4));assert.deepEqual(Array.from(second.value),[3,4]);assert.equal((await br.read(new Uint8Array(1))).done,true);br.releaseLock();
 let release;const gate=new Promise(r=>release=r);const ws=new WritableStream({async write(x){await gate;}} ,{highWaterMark:1});const w=ws.getWriter();const pending=w.write('x');assert.equal(w.desiredSize,0);let ready=false;const readyPromise=w.ready.then(()=>ready=true);await Promise.resolve();assert.equal(ready,false);release();await pending;await readyPromise;assert.equal(ready,true);await w.close();w.releaseLock();
 const p=new URLSearchParams([['b','2'],['a','1'],['a','3']]);p.sort();assert.equal(p.toString(),'a=1&a=3&b=2');const u=new URL('../x?y=1','https://example.test/a/b');assert.equal(u.href,'https://example.test/x?y=1');
 const server=http.createServer((req,res)=>{if(req.url==='/redirect'){res.writeHead(302,{location:'/payload'});res.end();}else{res.writeHead(200,{'content-type':'text/plain','x-method':req.method});res.end(req.method+':'+req.url);}});await new Promise(r=>server.listen(0,'127.0.0.1',r));try{const base='http://127.0.0.1:'+server.address().port;const response=await fetch(base+'/payload');assert.equal(await response.text(),'GET:/payload');assert.equal(response.status,200);const redirected=await fetch(base+'/redirect');assert.equal(await redirected.text(),'GET:/payload');const posted=await fetch(base+'/submit',{method:'POST',body:'body'});assert.equal(await posted.text(),'POST:/submit');}finally{await new Promise(r=>server.close(r));}
 console.log('RC6 Web regression tests passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
