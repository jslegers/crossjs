/**
 * Node-style stream compatibility subset.
 *
 * Exports Readable, Writable, Duplex, Transform and PassThrough stream primitives.
 * @module node.stream
 * @publicApi
 */

'use strict';
var EE=require('./events.cjs');
function Stream(opts){EE.call(this);this._opts=opts||{};this.destroyed=false;} Stream.prototype=Object.create(EE.prototype);Stream.prototype.constructor=Stream;
Stream.prototype.destroy=function(err){if(this.destroyed)return this;this.destroyed=true;if(err)this.emit('error',err);this.emit('close');return this;};
function Readable(opts){Stream.call(this,opts);this._queue=[];this.readable=true;} Readable.prototype=Object.create(Stream.prototype);Readable.prototype.constructor=Readable;
Readable.prototype.push=function(chunk){if(chunk===null){this.readable=false;this.emit('end');return false;}this._queue.push(chunk);this.emit('data',chunk);return true;};Readable.prototype.read=function(){return this._queue.shift()||null;};Readable.prototype.pipe=function(dest){var self=this;this.on('data',function(c){if(dest.write(c)===false&&self.pause)self.pause();});this.on('end',function(){if(dest.end)dest.end();});return dest;};
function Writable(opts){Stream.call(this,opts);this.writable=true;}Writable.prototype=Object.create(Stream.prototype);Writable.prototype.constructor=Writable;Writable.prototype.write=function(chunk,enc,cb){if(typeof enc==='function')cb=enc;if(this._write)this._write(chunk,enc||'utf8',cb||function(){});else if(cb)cb();return true;};Writable.prototype.end=function(chunk){if(chunk!==undefined)this.write(chunk);this.writable=false;this.emit('finish');return this;};
function Duplex(opts){Readable.call(this,opts);this.writable=true;}Duplex.prototype=Object.create(Readable.prototype);Duplex.prototype.constructor=Duplex;Duplex.prototype.write=Writable.prototype.write;Duplex.prototype.end=Writable.prototype.end;
function PassThrough(opts){Duplex.call(this,opts);}PassThrough.prototype=Object.create(Duplex.prototype);PassThrough.prototype.constructor=PassThrough;PassThrough.prototype.write=function(c,e,cb){this.push(c);if(cb)cb();return true;};
function Transform(opts){PassThrough.call(this,opts);this._transform=opts&&opts.transform;}Transform.prototype=Object.create(PassThrough.prototype);Transform.prototype.constructor=Transform;Transform.prototype.write=function(c,e,cb){var self=this;if(this._transform)this._transform(c,e||'utf8',function(err,out){if(err)self.emit('error',err);else if(out!==undefined)self.push(out);if(cb)cb(err);});else PassThrough.prototype.write.call(this,c,e,cb);return true;};
module.exports={Stream:Stream,Readable:Readable,Writable:Writable,Duplex:Duplex,Transform:Transform,PassThrough:PassThrough};

Readable.from=function(source,opts){var stream=new Readable(opts);(async function(){try{for await(var chunk of source){if(stream.destroyed)break;stream.push(chunk);}if(!stream.destroyed)stream.push(null);}catch(e){stream.emit('error',e);}})();return stream;};
function finished(stream,opts){return new Promise(function(resolve,reject){var done=false;function clean(){stream.removeListener('end',end);stream.removeListener('finish',end);stream.removeListener('close',close);stream.removeListener('error',error);}function finish(e){if(done)return;done=true;clean();e?reject(e):resolve();}function end(){finish();}function close(){finish(stream.readable===false||stream.writable===false?null:Object.assign(new Error('Premature close'),{code:'ERR_STREAM_PREMATURE_CLOSE'}));}function error(e){finish(e);}stream.once('end',end);stream.once('finish',end);stream.once('close',close);stream.once('error',error);});}
function pipeline(){var args=Array.prototype.slice.call(arguments),cb=typeof args[args.length-1]==='function'?args.pop():null;var run=async function(){if(args.length<2)throw new TypeError('pipeline requires at least two streams');var current=args[0];for(var i=1;i<args.length;i++){current.pipe(args[i]);await finished(args[i]);current=args[i];}return current;};var p=run();if(cb){p.then(function(v){cb(null,v);},cb);return args[args.length-1];}return p;}
module.exports.finished=finished;module.exports.pipeline=pipeline;module.exports.promises={pipeline:function(){return pipeline.apply(null,arguments);}};
Readable.prototype.push=function(chunk){if(chunk===null){this._ended=true;this.readable=false;if(this._asyncWaiters&&this._asyncWaiters.length&&!this._queue.length)this._asyncWaiters.splice(0).forEach(function(r){r({done:true});});this.emit('end');return false;}if(this._ended)throw new Error('push after EOF');var waiter=this._asyncWaiters&&this._asyncWaiters.shift();if(waiter)waiter({value:chunk,done:false});else this._queue.push(chunk);this.emit('data',chunk);if(this._flowing)this.resume();return true;};
Readable.prototype[Symbol.asyncIterator]=function(){var self=this;return {next:function(){if(self._queue.length)return Promise.resolve({value:self._queue.shift(),done:false});if(self._ended)return Promise.resolve({done:true});return new Promise(function(resolve){(self._asyncWaiters||(self._asyncWaiters=[])).push(resolve);});},return:function(){self._asyncWaiters=[];return Promise.resolve({done:true});}};};
