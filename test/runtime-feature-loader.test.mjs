import test from 'node:test';import assert from 'node:assert/strict';
import {createFeatureRuntime,NotImplementedError,OutOfScopeError} from '../src/runtime/feature-loader.mjs';
test('ESM resolver loads asynchronously and preserves native globals',async()=>{
 const native=function NativeURL(){},target={URL:native},runtime=createFeatureRuntime({global:target});
 const loaded=await runtime.ensureFeature('web.url');assert.equal(target.URL,native);
 assert.equal(typeof loaded.URL,'function');assert.equal(typeof target.URLSearchParams,'function');
});
test('ESM resolver distinguishes planned and out-of-scope features',async()=>{
 const runtime=createFeatureRuntime({global:{}});
 await assert.rejects(runtime.ensureFeature('web.webgpu'),NotImplementedError);
 await assert.rejects(runtime.ensureFeature('runtime.untrusted-eval'),OutOfScopeError);
});
