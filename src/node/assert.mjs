/** Assertion helpers; deliberately a focused subset of node:assert. @module node.assert @publicApi */
import util from './util.mjs';
export class AssertionError extends Error { constructor(message='Assertion failed'){super(message);this.name='AssertionError';this.code='ERR_ASSERTION';} }
export function ok(value,message){if(!value)throw new AssertionError(message||`The expression evaluated to a falsy value: ${value}`);}
export function equal(a,b,message){if(a!=b)throw new AssertionError(message||`Expected ${String(a)} == ${String(b)}`);}
export function notEqual(a,b,message){if(a==b)throw new AssertionError(message||`Expected ${String(a)} != ${String(b)}`);}
export function strictEqual(a,b,message){if(!Object.is(a,b))throw new AssertionError(message||`Expected ${String(a)} to be strictly equal to ${String(b)}`);}
export function notStrictEqual(a,b,message){if(Object.is(a,b))throw new AssertionError(message||'Values are strictly equal');}
export function deepStrictEqual(a,b,message){if(!util.isDeepStrictEqual(a,b))throw new AssertionError(message||'Values are not deeply strictly equal');}
export function notDeepStrictEqual(a,b,message){if(util.isDeepStrictEqual(a,b))throw new AssertionError(message||'Values are deeply strictly equal');}
export function throws(fn,expected,message){let err;try{fn();}catch(e){err=e;}if(!err)throw new AssertionError(message||'Missing expected exception');if(expected instanceof RegExp&&!expected.test(String(err)))throw new AssertionError(message||`Exception did not match ${expected}`);if(typeof expected==='function'&&!(err instanceof expected))throw new AssertionError(message||'Exception has unexpected type');return err;}
export async function rejects(promise,expected,message){let err;try{await (typeof promise==='function'?promise():promise);}catch(e){err=e;}if(!err)throw new AssertionError(message||'Missing expected rejection');if(expected instanceof RegExp&&!expected.test(String(err)))throw new AssertionError(message||`Rejection did not match ${expected}`);if(typeof expected==='function'&&!(err instanceof expected))throw new AssertionError(message||'Rejection has unexpected type');return err;}
export function doesNotThrow(fn,message){try{return fn();}catch(e){throw new AssertionError(message||`Got unwanted exception: ${e}`);}}
export async function doesNotReject(p,message){try{return await p;}catch(e){throw new AssertionError(message||`Got unwanted rejection: ${e}`);}}
export default Object.assign(ok,{ok,equal,notEqual,strictEqual,notStrictEqual,deepStrictEqual,notDeepStrictEqual,throws,rejects,doesNotThrow,doesNotReject,AssertionError});
