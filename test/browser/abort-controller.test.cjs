'use strict';
var assert=require('assert'); var api=require('../../src/polyfills/web/abort-controller.cjs');
describe('AbortController fallback',function(){
 it('aborts once with a reason and dispatches events',function(){var c=new api.AbortController(),n=0,reason=new Error('stop');c.signal.addEventListener('abort',function(){n++;});c.abort(reason);c.abort();assert.strictEqual(c.signal.aborted,true);assert.strictEqual(c.signal.reason,reason);assert.strictEqual(n,1);assert.throws(function(){c.signal.throwIfAborted();},function(e){return e===reason;});});
 it('supports static abort',function(){var s=api.AbortSignal.abort('x');assert.strictEqual(s.aborted,true);assert.strictEqual(s.reason,'x');});
 it('supports any and preserves the first reason',function(){var a=new api.AbortController(),b=new api.AbortController(),s=api.AbortSignal.any([a.signal,b.signal]);b.abort('second');a.abort('first');assert.strictEqual(s.reason,'second');});
 it('supports timeout',async function(){var s=api.AbortSignal.timeout(1);await new Promise(function(r){setTimeout(r,10);});assert.strictEqual(s.aborted,true);assert.strictEqual(s.reason.name,'TimeoutError');});
 it('supports once listeners and listener objects',function(){var c=new api.AbortController(),n=0;c.signal.addEventListener('abort',{handleEvent:function(){n++;}},{once:true});c.abort();c.signal._abort();assert.strictEqual(n,1);});
});
