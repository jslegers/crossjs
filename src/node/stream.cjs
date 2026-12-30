/**
 * Node-style stream compatibility subset.
 *
 * Provides queued Readable/Writable/Transform primitives, async iteration,
 * backpressure-aware piping, and completion helpers.
 * @module node.stream
 * @publicApi
 */
'use strict';
var EE=require('./events.cjs');

function Stream(options){EE.call(this);this._options=options||{};this.destroyed=false;this.closed=false;}
Stream.prototype=Object.create(EE.prototype);Stream.prototype.constructor=Stream;
Stream.prototype.destroy=function(error){if(this.destroyed)return this;this.destroyed=true;if(error)this.emit('error',error);var self=this;queueMicrotask(function(){if(!self.closed){self.closed=true;self.emit('close');}});return this;};

function Readable(options){Stream.call(this,options);this._queue=[];this._highWaterMark=Math.max(1,Number(options&&options.highWaterMark)||16384);this._flowing=false;this._ended=false;this._endEmitted=false;this._reading=false;this._asyncWaiters=[];this.readable=true;}
Readable.prototype=Object.create(Stream.prototype);Readable.prototype.constructor=Readable;
Readable.prototype._read=function(){};
Readable.prototype.on=function(name,listener){EE.prototype.on.call(this,name,listener);if(name==='data')this.resume();return this;};
Readable.prototype.once=function(name,listener){EE.prototype.once.call(this,name,listener);if(name==='data')this.resume();return this;};
Readable.prototype._readMore=function(){if(this._reading||this._ended||this.destroyed)return;this._reading=true;try{this._read(Math.max(1,this._highWaterMark-this._queue.length));}catch(error){this._reading=false;this.destroy(error);}};
Readable.prototype.push=function(chunk){
 this._reading=false;
 if(chunk===null){this._ended=true;this.readable=false;var waiters=this._asyncWaiters.splice(0);waiters.forEach(function(w){w.resolve({done:true});});if(this._flowing)this._flow();else if(!this._queue.length)this._emitEnd();return false;}
 if(this._ended)throw new Error('push after EOF');
 if(this._asyncWaiters.length){this._asyncWaiters.shift().resolve({value:chunk,done:false});return this._queue.length<this._highWaterMark;}
 var wasEmpty=this._queue.length===0;this._queue.push(chunk);if(this._flowing)this._flow();else if(wasEmpty)this.emit('readable');return this._queue.length<this._highWaterMark;
};
Readable.prototype.read=function(){if(!this._queue.length){if(this._ended)this._emitEnd();else this._readMore();if(!this._queue.length)return null;}var value=this._queue.shift();if(this._ended&&!this._queue.length)this._emitEnd();else if(!this._flowing&&this._queue.length<this._highWaterMark)this._readMore();return value;};
Readable.prototype._emitEnd=function(){if(this._endEmitted||!this._ended||this._queue.length)return;this._endEmitted=true;var self=this;queueMicrotask(function(){self.emit('end');});};
Readable.prototype._flow=function(){while(this._flowing&&this._queue.length)this.emit('data',this._queue.shift());if(this._ended&&!this._queue.length)this._emitEnd();else if(this._flowing&&this._queue.length<this._highWaterMark)this._readMore();};
Readable.prototype.resume=function(){this._flowing=true;this._flow();if(!this._queue.length&&!this._ended)this._readMore();return this;};
Readable.prototype.pause=function(){this._flowing=false;return this;};
Readable.prototype.pipe=function(destination,options){options=options||{};var source=this;var onData=function(chunk){if(destination.write(chunk)===false){source.pause();destination.once('drain',function(){source.resume();});}};var onEnd=function(){source.removeListener('data',onData);source.removeListener('error',onError);if(options.end!==false&&destination.end)destination.end();};var onError=function(error){source.removeListener('data',onData);source.removeListener('end',onEnd);if(destination.destroy)destination.destroy(error);};this.on('data',onData);this.once('end',onEnd);this.once('error',onError);if(destination.emit)destination.emit('pipe',this);this.resume();return destination;};
Readable.prototype.destroy=function(error){var waiters=this._asyncWaiters.splice(0);waiters.forEach(function(w){if(error)w.reject(error);else w.resolve({done:true});});this._queue.length=0;return Stream.prototype.destroy.call(this,error);};
Readable.prototype[Symbol.asyncIterator]=function(){var self=this;return {next:function(){var value=self.read();if(value!==null)return Promise.resolve({value:value,done:false});if(self._ended&&!self._queue.length)return Promise.resolve({done:true});return new Promise(function(resolve,reject){self._asyncWaiters.push({resolve:resolve,reject:reject});self._readMore();});},return:function(){self.pause();return Promise.resolve({done:true});}};};
Readable.from=function(source,options){var stream=new Readable(options);var iterator=source&&typeof source[Symbol.asyncIterator]==='function'?source[Symbol.asyncIterator]():source[Symbol.iterator]();var pulling=false;stream._read=function(){if(pulling){stream._reading=false;return;}if(stream._ended||stream.destroyed){stream._reading=false;return;}pulling=true;Promise.resolve().then(function(){return iterator.next();}).then(function(result){if(result.done)stream.push(null);else stream.push(result.value);},function(error){stream.destroy(error);}).finally(function(){pulling=false;stream._reading=false;if(!stream._ended&&(stream._flowing||stream._asyncWaiters.length)&&stream._queue.length<stream._highWaterMark)stream._readMore();});};return stream;};

function initWritable(stream,options){stream.writable=true;stream._highWaterMark=Math.max(1,Number(options&&options.highWaterMark)||16384);stream._writeQueue=[];stream._writeLength=0;stream._writing=false;stream._ending=false;stream._finalizing=false;stream._finalized=false;}
function Writable(options){Stream.call(this,options);initWritable(this,options);}
Writable.prototype=Object.create(Stream.prototype);Writable.prototype.constructor=Writable;
Writable.prototype._write=function(chunk,encoding,callback){callback();};
Writable.prototype._final=function(callback){callback();};
Writable.prototype.write=function(chunk,encoding,callback){if(typeof encoding==='function'){callback=encoding;encoding='utf8';}if(this._ending||this.destroyed){var error=Object.assign(new Error('write after end'),{code:'ERR_STREAM_WRITE_AFTER_END'});if(callback)queueMicrotask(function(){callback(error);});this.emit('error',error);return false;}callback=callback||function(){};var size=chunk&&typeof chunk.length==='number'?chunk.length:1;this._writeQueue.push({chunk:chunk,encoding:encoding||'utf8',callback:callback,size:size});this._writeLength+=size;var accepted=this._writeLength<this._highWaterMark;this._flush();return accepted;};
Writable.prototype._flush=function(){if(this._writing||this.destroyed)return;if(!this._writeQueue.length){if(this._ending)this._finish();return;}var item=this._writeQueue.shift(),self=this;this._writing=true;var called=false;function done(error){if(called)return;called=true;self._writing=false;self._writeLength=Math.max(0,self._writeLength-item.size);if(error){item.callback(error);self.destroy(error);return;}item.callback();if(self._writeLength<self._highWaterMark)self.emit('drain');if(self._writeQueue.length)self._flush();else if(self._ending)self._finish();}try{this._write(item.chunk,item.encoding,done);}catch(error){done(error);}};
Writable.prototype.end=function(chunk,encoding,callback){if(typeof chunk==='function'){callback=chunk;chunk=undefined;encoding=undefined;}else if(typeof encoding==='function'){callback=encoding;encoding=undefined;}if(chunk!==undefined)this.write(chunk,encoding);if(this._ending)return this;this._ending=true;if(callback)this.once('finish',callback);if(!this._writing&&!this._writeQueue.length)this._finish();return this;};
Writable.prototype._finish=function(){if(this._finalizing||this._finalized||this.destroyed)return;this._finalizing=true;var self=this,called=false;function done(error){if(called)return;called=true;self._finalizing=false;if(error){self.destroy(error);return;}self._finalized=true;self.writable=false;self.emit('finish');if(self._options.autoDestroy!==false)self.destroy();}try{this._final(done);}catch(error){done(error);}};
Writable.prototype.destroy=function(error){var pending=this._writeQueue.splice(0);this._writeLength=0;pending.forEach(function(item){if(item.callback)item.callback(error||Object.assign(new Error('stream destroyed'),{code:'ERR_STREAM_DESTROYED'}));});return Stream.prototype.destroy.call(this,error);};

function Duplex(options){Readable.call(this,options);initWritable(this,options);this.allowHalfOpen=!(options&&options.allowHalfOpen===false);}
Duplex.prototype=Object.create(Readable.prototype);Duplex.prototype.constructor=Duplex;
['write','end','_write','_final','_flush','_finish'].forEach(function(name){Duplex.prototype[name]=Writable.prototype[name];});
Duplex.prototype.destroy=function(error){var pending=this._writeQueue.splice(0);this._writeLength=0;pending.forEach(function(item){if(item.callback)item.callback(error||Object.assign(new Error('stream destroyed'),{code:'ERR_STREAM_DESTROYED'}));});return Readable.prototype.destroy.call(this,error);};
function Transform(options){Duplex.call(this,options);options=options||{};this._transform=options.transform||function(chunk,encoding,callback){callback(null,chunk);};this._flushTransform=options.flush||null;}
Transform.prototype=Object.create(Duplex.prototype);Transform.prototype.constructor=Transform;
Transform.prototype._write=function(chunk,encoding,callback){var self=this;try{this._transform(chunk,encoding,function(error,output){if(error){callback(error);return;}if(output!==undefined&&output!==null)self.push(output);callback();});}catch(error){callback(error);}};
Transform.prototype._final=function(callback){var self=this;if(!this._flushTransform){this.push(null);callback();return;}try{this._flushTransform(function(error,output){if(output!==undefined&&output!==null)self.push(output);if(!error)self.push(null);callback(error);});}catch(error){callback(error);}};
function PassThrough(options){Transform.call(this,Object.assign({},options,{transform:function(chunk,encoding,callback){callback(null,chunk);}}));}
PassThrough.prototype=Object.create(Transform.prototype);PassThrough.prototype.constructor=PassThrough;

function finished(stream,options){options=options||{};return new Promise(function(resolve,reject){var done=false,needsRead=stream.readable!==undefined,needsWrite=stream.writable!==undefined,readDone=!needsRead||!!stream._endEmitted,writeDone=!needsWrite||!!stream._finalized;function clean(){stream.removeListener('end',onEnd);stream.removeListener('finish',onFinish);stream.removeListener('close',onClose);stream.removeListener('error',onError);}function finish(error){if(done)return;done=true;clean();error?reject(error):resolve();}function check(){if(readDone&&writeDone)finish();}function onEnd(){readDone=true;check();}function onFinish(){writeDone=true;check();}function onClose(){if(!readDone||!writeDone)finish(Object.assign(new Error('Premature close'),{code:'ERR_STREAM_PREMATURE_CLOSE'}));else finish();}function onError(error){finish(error);}if(readDone&&writeDone){resolve();return;}stream.once('end',onEnd);stream.once('finish',onFinish);stream.once('close',onClose);stream.once('error',onError);});}
function pipeline(){var args=Array.prototype.slice.call(arguments),callback=typeof args[args.length-1]==='function'?args.pop():null;var run=async function(){if(args.length<2)throw new TypeError('pipeline requires at least two streams');var last=args[args.length-1],onError=function(error){args.forEach(function(s){if(s!==last&&s.destroy)s.destroy(error);});};args.forEach(function(s){s.once('error',onError);});for(var i=1;i<args.length;i++)args[i-1].pipe(args[i]);try{await finished(last);return last;}catch(error){args.forEach(function(s){if(s.destroy)s.destroy(error);});throw error;}finally{args.forEach(function(s){s.removeListener('error',onError);});}};var promise=run();if(callback){promise.then(function(value){callback(null,value);},callback);return args[args.length-1];}return promise;}

module.exports={Stream:Stream,Readable:Readable,Writable:Writable,Duplex:Duplex,Transform:Transform,PassThrough:PassThrough,finished:finished,pipeline:pipeline,promises:{pipeline:function(){return pipeline.apply(null,arguments);}}};
