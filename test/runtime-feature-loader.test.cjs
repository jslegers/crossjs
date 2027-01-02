'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createFeatureRuntime,NotImplementedError,OutOfScopeError}=require('../src/util/runtime/feature-loader.cjs');
const foundationRegistry=require('../src/foundation/feature-registry.cjs');
test('CommonJS lazy globals load on first access and preserve native implementations',()=>{
 const target={TextEncoder:function NativeTextEncoder(){}},runtime=createFeatureRuntime({global:target});
 const result=runtime.installLazyGlobals(['web.text-encoding','web.url']);
 assert.deepEqual(result.installed.sort(),['TextDecoder','URL','URLSearchParams']);
 assert.equal(target.TextEncoder.name,'NativeTextEncoder');
 assert.equal(typeof target.URL,'function');assert.equal(typeof target.TextDecoder,'function');
});
test('registry distinguishes implemented, planned and out-of-scope features',()=>{
 const runtime=createFeatureRuntime({global:{}});
 assert.equal(runtime.loadFeature('node.buffer'),runtime.loadFeature('node.buffer'));
 assert.equal(runtime.featureStatus('web.webgpu').status,'planned');
 assert.throws(()=>runtime.ensureFeature('web.webgpu'),NotImplementedError);
 assert.throws(()=>runtime.ensureFeature('node.native-addon'),OutOfScopeError);
 assert.throws(()=>runtime.ensureFeature('node.unknown-feature'),OutOfScopeError);
});

test('CommonJS feature installer avoids resolving an already-satisfied native API', () => {
 const nativeURL = function NativeURL() {};
 const nativeParams = function NativeURLSearchParams() {};
 const target = { URL: nativeURL, URLSearchParams: nativeParams };
 const runtime = createFeatureRuntime({ global: target });
 assert.equal(runtime.installFeature('web.url'), undefined);
 assert.equal(target.URL, nativeURL);
 assert.equal(target.URLSearchParams, nativeParams);
});

test('legacy CommonJS feature registry is the foundation-owned registry',()=>{
 const runtime=createFeatureRuntime({global:{}});
 assert.strictEqual(runtime.registry,foundationRegistry);
 assert.strictEqual(require('../src/util/runtime/feature-registry.cjs'),foundationRegistry);
});
