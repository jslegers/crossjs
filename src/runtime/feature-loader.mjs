/** ESM facade for the central CrossJS feature resolver. */
import featureLoader from './feature-loader.cjs';
const { registry, FeatureResolutionError, NotImplementedError, OutOfScopeError } = featureLoader;
const loaders={
'es.array.at':()=>import('../es/array-at.mjs'),'es.object.hasOwn':()=>import('../es/object-has-own.mjs'),
'es.string.replaceAll':()=>import('../es/string-replace-all.mjs'),'es.promise.withResolvers':()=>import('../es/promise-with-resolvers.mjs'),
'node.buffer':()=>import('../node/buffer.mjs'),'node.events':()=>import('../node/events.mjs'),'node.path':()=>import('../node/path.mjs'),'node.timers':()=>import('../node/timers.mjs'),
'web.text-encoding':()=>import('../web/polyfills/text-encoding.mjs'),'web.abort-controller':()=>import('../web/polyfills/abort-controller.mjs'),
'web.url':()=>import('../web/polyfills/url.mjs'),'web.streams':()=>import('../web/polyfills/streams.mjs'),'web.fetch':()=>import('../web/polyfills/fetch.mjs'),
'web.blob':()=>import('../web/polyfills/blob.mjs'),'web.form-data':()=>import('../web/polyfills/form-data.mjs'),
'runtime.crypto':()=>import('./crypto.mjs'),'runtime.compression':()=>import('./compression.mjs'),'runtime.virtual-fs':()=>import('./virtual-fs.mjs'),'runtime.worker':()=>import('./worker.mjs')
};
function validate(feature){const e=registry[feature];if(!e||e.status==='out-of-scope')throw new OutOfScopeError(feature,e);if(e.status!=='implemented')throw new NotImplementedError(feature,e);return e;}
export function createFeatureRuntime(options={}){
 const target=options.global||globalThis,cache=new Map();
 async function loadFeature(feature){validate(feature);if(!cache.has(feature)){const load=loaders[feature];if(!load)throw new NotImplementedError(feature,{reason:'No ESM loader is registered.'});cache.set(feature,load().catch(error=>{cache.delete(feature);throw error;}));}return cache.get(feature);}
 async function ensureFeature(feature){const e=validate(feature),loaded=await loadFeature(feature);if(typeof loaded.install==='function')await loaded.install(target);for(const name of e.globals||[]){if(target[name]!==undefined)continue;const value=loaded[name]??(name==='path'?loaded.default:undefined);if(value!==undefined)Object.defineProperty(target,name,{configurable:true,writable:true,enumerable:true,value});}return loaded;}
 async function ensureFeatures(features){return Promise.all(features.map(feature=>ensureFeature(feature)));}
 function installLazyGlobals(features=Object.keys(registry).filter(k=>registry[k].status==='implemented')){return ensureFeatures(features);}
 return {registry,loadFeature,ensureFeature,ensureFeatures,installLazyGlobals,global:target};
}
export {registry,FeatureResolutionError,NotImplementedError,OutOfScopeError};
export default {createFeatureRuntime,registry,NotImplementedError,OutOfScopeError};
