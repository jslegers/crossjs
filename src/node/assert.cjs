'use strict';
/**
 * Node assert subset with strict and deep equality helpers.
 * @module node.assert
 * @publicApi
 */
const util=require('./util.cjs');class AssertionError extends Error{constructor(m='Assertion failed'){super(m);this.name='AssertionError';this.code='ERR_ASSERTION';}}
function ok(v,m){if(!v)throw new AssertionError(m||`The expression evaluated to a falsy value: ${v}`);}function equal(a,b,m){if(a!=b)throw new AssertionError(m||`Expected ${a} == ${b}`);}function notEqual(a,b,m){if(a==b)throw new AssertionError(m||`Expected ${a} != ${b}`);}function strictEqual(a,b,m){if(!Object.is(a,b))throw new AssertionError(m||`Expected ${a} to equal ${b}`);}function notStrictEqual(a,b,m){if(Object.is(a,b))throw new AssertionError(m||'Values are strictly equal');}function deepStrictEqual(a,b,m){if(!util.isDeepStrictEqual(a,b))throw new AssertionError(m||'Values are not deeply strictly equal');}function notDeepStrictEqual(a,b,m){if(util.isDeepStrictEqual(a,b))throw new AssertionError(m||'Values are deeply strictly equal');}
function throws(fn,expected,m){let e;try{fn();}catch(x){e=x;}if(!e)throw new AssertionError(m||'Missing expected exception');if(expected instanceof RegExp&&!expected.test(String(e)))throw new AssertionError(m||'Exception did not match');if(typeof expected==='function'&&!(e instanceof expected))throw new AssertionError(m||'Unexpected exception type');return e;}async function rejects(p,expected,m){let e;try{await(typeof p==='function'?p():p);}catch(x){e=x;}if(!e)throw new AssertionError(m||'Missing expected rejection');if(expected instanceof RegExp&&!expected.test(String(e)))throw new AssertionError(m||'Rejection did not match');if(typeof expected==='function'&&!(e instanceof expected))throw new AssertionError(m||'Unexpected rejection type');return e;}
function doesNotThrow(fn,m){try{return fn();}catch(e){throw new AssertionError(m||String(e));}}async function doesNotReject(p,m){try{return await p;}catch(e){throw new AssertionError(m||String(e));}}
module.exports=Object.assign(ok,{ok,equal,notEqual,strictEqual,notStrictEqual,deepStrictEqual,notDeepStrictEqual,throws,rejects,doesNotThrow,doesNotReject,AssertionError});
