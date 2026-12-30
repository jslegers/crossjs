// GENERATED from src/node/process.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Process compatibility adapter.
 *
 * Uses the host process unchanged when one exists. In browser and worker
 * realms, exposes a deliberately constrained process facade with FIFO
 * nextTick scheduling, monotonic timing, mutable environment metadata and
 * EventEmitter-style lifecycle events. It does not emulate an OS process.
 * @module node.process
 * @publicApi
 */


var root=typeof globalThis!=='undefined'?globalThis:typeof self!=='undefined'?self:{};

function unavailable(name){
  var error=new Error('process.'+name+' is unavailable in this JavaScript runtime');
  error.code='ERR_FEATURE_UNAVAILABLE_ON_PLATFORM';
  return error;
}

function createProcessFacade(host){
  var start=0,lastClock=0,tickQueue=[],tickScheduled=false,events=Object.create(null);
  var perf=host.performance;
  function clock(){
    var value=perf&&typeof perf.now==='function'?perf.now():Date.now();
    if(value<lastClock)value=lastClock;
    lastClock=value;
    return value;
  }
  start=clock();
  function schedule(fn){
    if(typeof host.queueMicrotask==='function')host.queueMicrotask(fn);
    else Promise.resolve().then(fn);
  }
  function reportAsyncError(error){
    if(typeof host.setTimeout==='function')host.setTimeout(function(){throw error;},0);
    else schedule(function(){throw error;});
  }
  function drainTicks(){
    while(tickQueue.length){
      var item=tickQueue.shift();
      try{item.fn.apply(null,item.args);}
      catch(error){reportAsyncError(error);}
    }
    tickScheduled=false;
    if(tickQueue.length&&!tickScheduled){tickScheduled=true;schedule(drainTicks);}
  }
  function nextTick(fn){
    if(typeof fn!=='function')throw new TypeError('callback must be a function');
    tickQueue.push({fn:fn,args:Array.prototype.slice.call(arguments,1)});
    if(!tickScheduled){tickScheduled=true;schedule(drainTicks);}
  }
  function eventKey(name){return typeof name==='symbol'?name:String(name);}
  function list(name,create){
    var key=eventKey(name);
    if(!events[key]&&create)events[key]=[];
    return events[key];
  }
  var facade={
    title:'crossjs',
    version:'',
    versions:{},
    release:{name:'crossjs'},
    config:{},
    arch:'unknown',
    platform:host.navigator?'browser':'unknown',
    argv:[],
    execArgv:[],
    execPath:'',
    env:Object.create(null),
    pid:undefined,
    ppid:undefined,
    stdin:null,
    stdout:null,
    stderr:null,
    exitCode:0,
    connected:false,
    browser:true,
    isTTY:false,
    features:{debug:false,inspector:false,uv:false},
    allowedNodeEnvironmentFlags:typeof Set==='function'?new Set():undefined,
    nextTick:nextTick,
    cwd:function(){return '/';},
    chdir:function(){throw unavailable('chdir');},
    uptime:function(){return Math.max(0,(clock()-start)/1000);},
    hrtime:function(previous){
      var ns=Math.floor(clock()*1e6),seconds=Math.floor(ns/1e9),nanos=ns-seconds*1e9;
      if(previous!==undefined){
        if(!Array.isArray(previous)||previous.length!==2||!Number.isFinite(previous[0])||!Number.isFinite(previous[1]))throw new TypeError('previous timestamp must be a [seconds, nanoseconds] tuple');
        seconds-=previous[0];nanos-=previous[1];
        if(nanos<0){seconds--;nanos+=1e9;}
        else if(nanos>=1e9){seconds++;nanos-=1e9;}
      }
      return [seconds,nanos];
    },
    cpuUsage:function(){return {user:0,system:0};},
    resourceUsage:function(){return {userCPUTime:0,systemCPUTime:0,maxRSS:0,sharedMemorySize:0,unsharedDataSize:0,unsharedStackSize:0,minorPageFault:0,majorPageFault:0,swappedOut:0,fsRead:0,fsWrite:0,ipcSent:0,ipcReceived:0,signalsCount:0,voluntaryContextSwitches:0,involuntaryContextSwitches:0};},
    memoryUsage:function(){
      var memory=perf&&perf.memory||{};
      return {rss:0,heapTotal:Number(memory.totalJSHeapSize)||0,heapUsed:Number(memory.usedJSHeapSize)||0,external:0,arrayBuffers:0};
    },
    getActiveResourcesInfo:function(){return [];},
    umask:function(){return 0;},
    emitWarning:function(warning){
      var value=warning instanceof Error?warning:new Error(String(warning));
      if(typeof console!=='undefined'&&console.warn)console.warn(value);
      facade.emit('warning',value);
    },
    hasUncaughtExceptionCaptureCallback:function(){return false;},
    setUncaughtExceptionCaptureCallback:function(callback){if(callback!==null)throw unavailable('setUncaughtExceptionCaptureCallback');},
    exit:function(){throw unavailable('exit');},
    abort:function(){throw unavailable('abort');},
    kill:function(){throw unavailable('kill');},
    on:function(name,fn){if(typeof fn!=='function')throw new TypeError('listener must be a function');list(name,true).push(fn);return facade;},
    addListener:function(name,fn){return facade.on(name,fn);},
    once:function(name,fn){
      if(typeof fn!=='function')throw new TypeError('listener must be a function');
      function wrapped(){facade.removeListener(name,wrapped);return fn.apply(facade,arguments);}
      wrapped.listener=fn;
      return facade.on(name,wrapped);
    },
    prependListener:function(name,fn){if(typeof fn!=='function')throw new TypeError('listener must be a function');list(name,true).unshift(fn);return facade;},
    prependOnceListener:function(name,fn){
      if(typeof fn!=='function')throw new TypeError('listener must be a function');
      function wrapped(){facade.removeListener(name,wrapped);return fn.apply(facade,arguments);}
      wrapped.listener=fn;
      return facade.prependListener(name,wrapped);
    },
    emit:function(name){
      var listeners=list(name,false),args=Array.prototype.slice.call(arguments,1);
      if(!listeners||!listeners.length){
        if(name==='error')throw(args[0] instanceof Error?args[0]:new Error('Unhandled error event'));
        return false;
      }
      listeners.slice().forEach(function(listener){listener.apply(facade,args);});
      return true;
    },
    removeListener:function(name,fn){
      var listeners=list(name,false);
      if(!listeners)return facade;
      for(var i=listeners.length-1;i>=0;i--){
        if(listeners[i]===fn||listeners[i].listener===fn){
          var removed=listeners.splice(i,1)[0];
          if(!listeners.length)delete events[eventKey(name)];
          if(name!=='removeListener')facade.emit('removeListener',name,removed.listener||removed);
          break;
        }
      }
      return facade;
    },
    off:function(name,fn){return facade.removeListener(name,fn);},
    removeAllListeners:function(name){
      if(name===undefined){facade.eventNames().forEach(function(key){facade.removeAllListeners(key);});return facade;}
      var listeners=list(name,false);
      if(listeners)listeners.slice().reverse().forEach(function(fn){facade.removeListener(name,fn);});
      return facade;
    },
    listeners:function(name){return(list(name,false)||[]).map(function(fn){return fn.listener||fn;});},
    rawListeners:function(name){return(list(name,false)||[]).slice();},
    listenerCount:function(name,fn){
      var listeners=list(name,false)||[];
      return fn?listeners.filter(function(listener){return listener===fn||listener.listener===fn;}).length:listeners.length;
    },
    eventNames:function(){return typeof Reflect==='object'?Reflect.ownKeys(events):Object.keys(events);},
    setMaxListeners:function(){return facade;},
    getMaxListeners:function(){return 0}
  };
  facade.hrtime.bigint=typeof BigInt==='function'?function(){return BigInt(Math.floor(clock()*1e6));}:undefined;
  return facade;
}

module.exports=root.process||createProcessFacade(root);
})(module, module.exports);

export default module.exports;
