'use strict';
var assert=require('assert');
var url=require('../../src/web/polyfills/url.cjs');
var streams=require('../../src/web/polyfills/streams.cjs');
var fetch=require('../../src/web/polyfills/fetch.cjs');
(async function(){
 var u=new url.URL('../items?x=1#top','https://example.test/a/b');assert.strictEqual(u.href,'https://example.test/items?x=1#top');u.searchParams.append('q','hello world');assert.strictEqual(u.search,'?x=1&q=hello+world');
 var p=new url.URLSearchParams('a=1&a=2');assert.deepStrictEqual(p.getAll('a'),['1','2']);p.set('a','3');assert.strictEqual(p.toString(),'a=3');p.append('b','1');p.delete('b','2');assert.strictEqual(p.has('b','1'),true);p.delete('b');assert.strictEqual(p.has('b'),false);
 var rs=new streams.ReadableStream({start:function(c){c.enqueue('a');c.enqueue('b');c.close();}});var reader=rs.getReader();assert.deepStrictEqual(await reader.read(),{value:'a',done:false});assert.deepStrictEqual(await reader.read(),{value:'b',done:false});assert.strictEqual((await reader.read()).done,true);reader.releaseLock();
 var out=[];var ws=new streams.WritableStream({write:function(x){out.push(x);}});var w=ws.getWriter();await w.write(1);await w.write(2);await w.close();assert.deepStrictEqual(out,[1,2]);w.releaseLock();
 var ts=new streams.TransformStream({transform:function(x,c){c.enqueue(x*2);}});var tw=ts.writable.getWriter(),tr=ts.readable.getReader();await tw.write(4);assert.deepStrictEqual(await tr.read(),{value:8,done:false});await tw.close();assert.strictEqual((await tr.read()).done,true);
 var h=new fetch.Headers({'X-Test':' a '});h.append('x-test','b');assert.strictEqual(h.get('X-TEST'),'a, b');var r=new fetch.Response('{"ok":true}',{status:201,headers:{'content-type':'application/json'}});assert.strictEqual((await r.json()).ok,true);var req=new fetch.Request('https://example.test',{method:'POST',body:'hi'});assert.strictEqual(await req.text(),'hi');
 console.log('RC5 Web API tests passed');
})().catch(function(e){console.error(e);process.exitCode=1;});
