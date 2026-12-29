// GENERATED from src/util/function.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Standalone function utilities.
 * @publicApi
 * @module util.function
 */
const identity=x=>x,noop=()=>undefined,constant=x=>()=>x;
function once(fn){let called=false,result;return function(...a){if(!called){called=true;result=fn.apply(this,a);}return result;};}
function memoize(fn,keyOf=(...a)=>a[0]){const cache=new Map();function wrapped(...a){const k=keyOf.apply(this,a);if(cache.has(k))return cache.get(k);const v=fn.apply(this,a);cache.set(k,v);return v;}wrapped.cache=cache;wrapped.clear=()=>cache.clear();return wrapped;}
function pipe(...fs){if(fs.some(f=>typeof f!=='function'))throw new TypeError('Expected functions');return x=>fs.reduce((v,f)=>f(v),x);}
function compose(...fs){return pipe(...fs.slice().reverse());}
function converge(combine,branches){return function(...a){return combine(branches.map(f=>f.apply(this,a)));};}
function tap(effect){return x=>{effect(x);return x;};}
function tryCatch(fn,onError){return function(...a){try{return fn.apply(this,a);}catch(e){return onError.call(this,e,...a);}};}
function times(n,fn=identity){if(!Number.isInteger(n)||n<0)throw new RangeError('count must be non-negative');return Array.from({length:n},(_,i)=>fn(i));}
function mapArgs(mapper,fn){return function(...a){return fn.apply(this,a.map(mapper));};}
function ifElse(test,yes,no){return function(...a){return (typeof test==='function'?test.apply(this,a):test)?yes.apply(this,a):no.apply(this,a);};}
module.exports={identity,noop,constant,once,memoize,pipe,compose,converge,tap,tryCatch,times,mapArgs,ifElse};
})(module, module.exports);

export default module.exports;
export const { identity, noop, constant, once, memoize, pipe, compose, converge, tap, tryCatch, times, mapArgs, ifElse } = module.exports;
