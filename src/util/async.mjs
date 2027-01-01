// GENERATED from src/util/async.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Standalone async utilities.
 * @publicApi
 * @module util.async
 */
function promiseProps(o){const ks=Object.keys(o||{});return Promise.all(ks.map(k=>o[k])).then(v=>Object.fromEntries(ks.map((k,i)=>[k,v[i]])));}
function sleep(ms,{signal}={}){if(!Number.isFinite(ms)||ms<0)return Promise.reject(new RangeError('invalid delay'));if(signal?.aborted)return Promise.reject(signal.reason||new Error('Aborted'));return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{clean();resolve();},ms);function abort(){clearTimeout(timer);clean();reject(signal.reason||new Error('Aborted'));}function clean(){signal?.removeEventListener('abort',abort);}signal?.addEventListener('abort',abort,{once:true});});}
async function retry(fn,{retries=3,delay=100,factor=2,signal,retryIf}={}){if(!Number.isInteger(retries)||retries<0||!Number.isFinite(delay)||delay<0||!Number.isFinite(factor)||factor<0)throw new RangeError('invalid retry options');for(let i=0;;i++){if(signal?.aborted)throw signal.reason||new Error('Aborted');try{return await fn(i);}catch(e){if(i>=retries||(retryIf&&!retryIf(e,i)))throw e;await sleep(delay*factor**i,{signal});}}}
async function mapLimit(xs,limit,mapper){const a=Array.from(xs);if(!Number.isInteger(limit)||limit<1)throw new RangeError('limit must be positive');const out=new Array(a.length);let next=0,failed=false;async function worker(){while(!failed){const i=next++;if(i>=a.length)return;try{out[i]=await mapper(a[i],i);}catch(e){failed=true;throw e;}}}await Promise.all(Array.from({length:Math.min(limit,a.length)},worker));return out;}
function flowAsync(...fs){return function(...args){if(!fs.length)return args[0];let v=fs[0].apply(this,args);for(const f of fs.slice(1))v=v&&typeof v.then==='function'?v.then(x=>f.call(this,x)):f.call(this,v);return v;};}
function debounceAsync(fn,wait=0){let timer,pending=[];return function(...args){const ctx=this;return new Promise((resolve,reject)=>{pending.push({resolve,reject});clearTimeout(timer);timer=setTimeout(async()=>{const batch=pending;pending=[];try{const v=await fn.apply(ctx,args);batch.forEach(x=>x.resolve(v));}catch(e){batch.forEach(x=>x.reject(e));}},wait);});};}
module.exports={promiseProps,sleep,retry,mapLimit,flowAsync,debounceAsync};
})(module, module.exports);

export default module.exports;
export const { promiseProps, sleep, retry, mapLimit, flowAsync, debounceAsync } = module.exports;
