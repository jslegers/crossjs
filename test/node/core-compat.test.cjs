'use strict';
var assert=require('assert');
var BufferCompat=require('../../src/polyfills/node/buffer.cjs');
var EE=require('../../src/polyfills/node/events.cjs');
var streams=require('../../src/polyfills/node/stream.cjs');
var AC=require('../../src/polyfills/web/abort-controller.cjs').AbortController;
describe('Core Compatibility 1.0 foundations',function(){
 it('Buffer supports encodings, concat, compare and integer operations',function(){var b=BufferCompat.from('cafe','hex');assert.strictEqual(b.toString('hex'),'cafe');assert.strictEqual(BufferCompat.compare(b,BufferCompat.from('cafe','hex')),0);var x=BufferCompat.alloc(4);x.writeUInt32LE(0x12345678,0);assert.strictEqual(x.readUInt32LE(0),0x12345678);assert.strictEqual(BufferCompat.concat([b,b]).length,4);});
 it('EventEmitter supports prepend, once, raw listeners and event names',function(){var e=new EE(),calls=[];e.on('x',function(){calls.push('a');});e.prependOnceListener('x',function(){calls.push('b');});e.emit('x');e.emit('x');assert.deepStrictEqual(calls,['b','a','a']);assert.deepStrictEqual(e.eventNames(),['x']);});
 it('streams expose readable, writable and transform primitives',function(){var r=new streams.Readable();var seen;r.on('data',function(v){seen=v;});r.push('ok');assert.strictEqual(seen,'ok');assert.strictEqual(typeof streams.Transform,'function');});
 it('AbortController dispatches abort once',function(){var c=new AC(),n=0;c.signal.addEventListener('abort',function(){n++;});c.abort();c.abort();assert.strictEqual(c.signal.aborted,true);assert.strictEqual(n,1);});
});
