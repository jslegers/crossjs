'use strict';
var assert=require('assert');
describe('CrossJS web APIs in native ESM',function(){
 it('exports CrossJS TextEncoder and TextDecoder from the root',async function(){var api=await import('../../index.mjs');var b=new api.TextEncoder().encode('CrossJS 🌍');assert.strictEqual(new api.TextDecoder().decode(b),'CrossJS 🌍');});
 it('exports independent AbortSignal statics from the root',async function(){var api=await import('../../index.mjs');var c=new api.AbortController();var s=api.AbortSignal.any([c.signal]);c.abort('esm');assert.strictEqual(s.reason,'esm');assert.strictEqual(api.AbortSignal.abort('x').reason,'x');});
});
