'use strict';
const path = require('node:path');
class FeatureResolutionError extends Error { constructor(name,feature,message,details={}){super(message);this.name=name;this.feature=feature;this.domain=details.domain||String(feature).split('.')[0];this.code=name==='NotImplementedError'?'ERR_CROSSJS_NOT_IMPLEMENTED':'ERR_CROSSJS_OUT_OF_SCOPE';} }
class NotImplementedError extends FeatureResolutionError { constructor(feature,details){super('NotImplementedError',feature,'CrossJS has not implemented "'+feature+'" yet.',details);} }
class OutOfScopeError extends FeatureResolutionError { constructor(feature,details){super('OutOfScopeError',feature,'The feature "'+feature+'" is outside the scope of CrossJS.',details);} }
const registry=Object.freeze({
'es.array.at':{domain:'es',status:'implemented',module:'../../es/array-at.cjs',globals:[]},
'es.object.hasOwn':{domain:'es',status:'implemented',module:'../../es/object-has-own.cjs',globals:[]},
'es.string.replaceAll':{domain:'es',status:'implemented',module:'../../es/string-replace-all.cjs',globals:[]},
'es.promise.withResolvers':{domain:'es',status:'implemented',module:'../../es/promise-with-resolvers.cjs',globals:[]},
'node.buffer':{domain:'node',status:'implemented',module:'../../node/buffer.cjs',globals:['Buffer']},
'node.events':{domain:'node',status:'implemented',module:'../../node/events.cjs',globals:['EventEmitter']},
'node.path':{domain:'node',status:'implemented',module:'../../node/path.cjs',globals:['path']},
'node.timers':{domain:'node',status:'implemented',module:'../../node/timers.cjs',globals:['setImmediate','clearImmediate']},
'web.text-encoding':{domain:'web',status:'implemented',module:'../../web/polyfills/text-encoding.cjs',globals:['TextEncoder','TextDecoder']},
'web.abort-controller':{domain:'web',status:'implemented',module:'../../web/polyfills/abort-controller.cjs',globals:['AbortController','AbortSignal']},
'web.url':{domain:'web',status:'implemented',module:'../../web/polyfills/url.cjs',globals:['URL','URLSearchParams']},
'web.streams':{domain:'web',status:'implemented',module:'../../web/polyfills/streams.cjs',globals:['ReadableStream','WritableStream','TransformStream']},
'web.fetch':{domain:'web',status:'implemented',module:'../../web/polyfills/fetch.cjs',globals:['fetch','Headers','Request','Response']},
'web.blob':{domain:'web',status:'implemented',module:'../../web/polyfills/blob.cjs',globals:['Blob','File']},
'web.form-data':{domain:'web',status:'implemented',module:'../../web/polyfills/form-data.cjs',globals:['FormData']},
'runtime.crypto':{domain:'runtime',status:'implemented',module:'./crypto.cjs',globals:[]},
'runtime.compression':{domain:'runtime',status:'implemented',module:'./compression.cjs',globals:[]},
'runtime.virtual-fs':{domain:'runtime',status:'implemented',module:'./virtual-fs.cjs',globals:[]},
'runtime.worker':{domain:'runtime',status:'implemented',module:'./worker.cjs',globals:[]},
'web.webgpu':{domain:'web',status:'planned'},'web.service-worker':{domain:'web',status:'planned'},
'node.native-addon':{domain:'node',status:'out-of-scope'},'runtime.untrusted-eval':{domain:'runtime',status:'out-of-scope'}
});
function getFeature(feature){const entry=registry[feature];if(!entry||entry.status==='out-of-scope')throw new OutOfScopeError(feature,entry);if(entry.status!=='implemented')throw new NotImplementedError(feature,entry);return entry;}
function createFeatureRuntime(options={}){
 const target=options.global||(typeof globalThis!=='undefined'?globalThis:{}),cache=new Map();
 function loadFeature(feature){const entry=getFeature(feature);if(!cache.has(feature))cache.set(feature,require(path.join(__dirname,entry.module)));return cache.get(feature);}
 function installFeature(feature,installOptions={}){
  const entry=getFeature(feature),loaded=loadFeature(feature),root=installOptions.global||target;
  // Resolve lazy properties before invoking module installers: installers often
  // probe the target global (for example, URL), which would otherwise re-enter
  // this getter recursively.
  for(const name of entry.globals||[]){
   const d=Object.getOwnPropertyDescriptor(root,name),lazy=!!(d&&d.get&&d.get.__crossjsLazy);
   if(!lazy&&name in root)continue;
   const value=Object.prototype.hasOwnProperty.call(loaded,name)?loaded[name]:(name==='path'?loaded:undefined);
   if(value!==undefined)Object.defineProperty(root,name,{configurable:true,writable:true,enumerable:true,value});
  }
  if(typeof loaded.install==='function')loaded.install(root,installOptions);
  return loaded;
 }
 function installLazyGlobals(features=Object.keys(registry).filter(k=>registry[k].status==='implemented')){
  const installed=[];for(const feature of features){const entry=getFeature(feature);for(const name of entry.globals||[]){if(name in target)continue;const d=Object.getOwnPropertyDescriptor(target,name);if(d&&!d.configurable)continue;function getter(){installFeature(feature);return target[name];}getter.__crossjsLazy=true;Object.defineProperty(target,name,{configurable:true,enumerable:true,get:getter,set(value){Object.defineProperty(target,name,{configurable:true,enumerable:true,writable:true,value});}});installed.push(name);}}
  return {global:target,installed};
 }
 function featureStatus(feature){const e=registry[feature];return {feature,status:!e||e.status==='out-of-scope'?'out-of-scope':e.status,domain:e&&e.domain};}
 return {registry,loadFeature,installFeature,installLazyGlobals,ensureFeature:installFeature,ensureFeatures:features=>features.map(installFeature),featureStatus,global:target};
}
module.exports={registry,createFeatureRuntime,FeatureResolutionError,NotImplementedError,OutOfScopeError};
