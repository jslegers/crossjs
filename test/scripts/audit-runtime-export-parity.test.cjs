'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {
 resolveConditionalTarget,
 replaceWildcard,
 classifyFailure,
 normalizeRuntimeNames,
 isJavaScriptTarget,
 mergeDefaultObjectNames,
 compareCjsEsmNames,
 compareNames
}=require('../../scripts/audit-runtime-export-parity.cjs');

test('resolves Node require and import conditions independently',()=>{
 const definition={node:{require:'./entry.cjs',import:'./entry.mjs'},default:'./fallback.mjs'};
 assert.equal(resolveConditionalTarget(definition,'node','require'),'./entry.cjs');
 assert.equal(resolveConditionalTarget(definition,'node','import'),'./entry.mjs');
});

test('browser resolution requires an explicit browser condition',()=>{
 assert.equal(resolveConditionalTarget({node:{import:'./node.mjs'}},'browser','import'),null);
 assert.equal(resolveConditionalTarget({browser:{default:'./browser.mjs'}},'browser','import'),'./browser.mjs');
});

test('wildcard substitution preserves nested conditional structure',()=>{
 const value={browser:{import:'./browser/*.mjs'},node:{require:'./node/*.cjs'}};
 assert.deepEqual(replaceWildcard(value,'path'),{
  browser:{import:'./browser/path.mjs'},node:{require:'./node/path.cjs'}
 });
});

test('export-name comparison reports symmetric differences deterministically',()=>{
 assert.deepEqual(compareNames(['z','a','shared'],['shared','b']),{
  equal:false,onlyLeft:['a','z'],onlyRight:['b']
 });
 assert.equal(compareNames(['a','b'],['b','a']).equal,true);
});

test('ESM default-object keys participate in CJS/ESM parity comparisons',()=>{
 assert.deepEqual(mergeDefaultObjectNames(['default','named'],['named','extra']),['default','extra','named']);
 assert.deepEqual(mergeDefaultObjectNames(['default'],[]),['default']);
});

test('only JavaScript package targets are sent to the runtime loader',()=>{
 assert.equal(isJavaScriptTarget('./src/node/http.cjs'),true);
 assert.equal(isJavaScriptTarget('./src/node/http.mjs'),true);
 assert.equal(isJavaScriptTarget('./src/node/http.js'),true);
 assert.equal(isJavaScriptTarget('./compatibility.json'),false);
 assert.equal(isJavaScriptTarget('./types/index.d.ts'),false);
});

test('failure classification keeps missing providers distinct from unexpected failures',()=>{
 assert.equal(classifyFailure({code:'ERR_MODULE_NOT_FOUND',message:'Cannot find package optional-provider'}),'environment-dependent');
 assert.equal(classifyFailure({name:'TypeError',message:'Unexpected invalid export'}),'failed');
});

test('filters the CommonJS interop marker without inventing a default export',()=>{
 assert.deepEqual(normalizeRuntimeNames([], 'function', 'require'),[]);
 assert.deepEqual(normalizeRuntimeNames([], 'object', 'require'),[]);
 assert.deepEqual(normalizeRuntimeNames(['__esModule'], 'object', 'require'),[]);
 assert.deepEqual(normalizeRuntimeNames(['__esModule','run'], 'object', 'require'),['run']);
 assert.deepEqual(normalizeRuntimeNames(['run'], 'object', 'require'),['run']);
 assert.deepEqual(normalizeRuntimeNames(['default','run'], 'object', 'require'),['default','run']);
 assert.deepEqual(normalizeRuntimeNames(['default'], 'object', 'import'),['default']);
 assert.deepEqual(normalizeRuntimeNames(['named'], 'object', 'import'),['named']);
});

test('adds CommonJS default interop only when the ESM entrypoint exports default',()=>{
 assert.equal(compareCjsEsmNames(['run'],['default','run']).equal,true);
 assert.equal(compareCjsEsmNames(['run'],['run']).equal,true);
 assert.deepEqual(compareCjsEsmNames(['default','run'],['run']),{
  equal:false,onlyLeft:['default'],onlyRight:[]
 });
});
