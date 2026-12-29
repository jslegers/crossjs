// Native ESM stream subset with queued writes, high-water marks and drain handling.
import EventEmitter from './events.mjs';
export class Stream extends EventEmitter {
  constructor(options={}) { super(); this._options=options; this.destroyed=false; this.closed=false; }
  destroy(error) { if(this.destroyed)return this;this.destroyed=true;if(error)this.emit('error',error);queueMicrotask(()=>{if(!this.closed){this.closed=true;this.emit('close');}});return this; }
}
export class Readable extends Stream {
  constructor(options={}) { super(options);this.readable=true;this._buffer=[];this._reading=false;this._ended=false;this._flowing=false;this._highWaterMark=options.highWaterMark||16384; }
  _read() {}
  on(name, listener) { super.on(name, listener); if (name === 'data') this.resume(); return this; }
  push(chunk) { if(chunk===null){this._ended=true;this.readable=false;if(!this._buffer.length)this._emitEnd();return false;} if(this._ended)throw new Error('push after EOF');this._buffer.push(chunk);if(this._flowing)this._flow();return this._buffer.length<this._highWaterMark; }
  read() { const value=this._buffer.shift();if(value===undefined){if(this._ended)this._emitEnd();else if(!this._reading){this._reading=true;this._read(this._highWaterMark);this._reading=false;}return null;}if(this._ended&&!this._buffer.length)this._emitEnd();return value; }
  _emitEnd(){if(!this._endEmitted){this._endEmitted=true;queueMicrotask(()=>this.emit('end'));}}
  _flow(){while(this._buffer.length&&this._flowing){const c=this._buffer.shift();this.emit('data',c);}if(this._ended&&!this._buffer.length)this._emitEnd();}
  resume(){this._flowing=true;this._flow();return this;}
  pause(){this._flowing=false;return this;}
  pipe(destination, options={}) { const onData=chunk=>{if(destination.write(chunk)===false){this.pause();destination.once('drain',()=>this.resume());}};this.on('data',onData);this.once('end',()=>{this.removeListener('data',onData);if(options.end!==false)destination.end();});this.once('error',err=>destination.destroy&&destination.destroy(err));destination.emit('pipe',this);this.resume();return destination; }
  [Symbol.asyncIterator]() { const self=this;return {async next(){const value=self.read();if(value!==null)return {value,done:false};if(self._ended)return {done:true};return new Promise((resolve,reject)=>{const data=c=>{cleanup();resolve({value:c,done:false});},end=()=>{cleanup();resolve({done:true});},error=e=>{cleanup();reject(e);},cleanup=()=>{self.removeListener('data',data);self.removeListener('end',end);self.removeListener('error',error);};self.once('data',data);self.once('end',end);self.once('error',error);self.resume();});}}; }
}
export class Writable extends Stream {
  constructor(options={}) { super(options);this.writable=true;this._highWaterMark=options.highWaterMark||16384;this._queue=[];this._writing=false;this._length=0;this._ending=false;this._finalized=false; }
  _write(chunk, encoding, callback) { callback(); }
  write(chunk, encoding, callback) { if(typeof encoding==='function'){callback=encoding;encoding='utf8';}if(this._ending||this.destroyed)throw new Error('write after end');callback=callback||(()=>{});this._queue.push({chunk,encoding:encoding||'utf8',callback});this._length+=chunk&&chunk.length||1;const accepted=this._length<this._highWaterMark;this._flush();return accepted; }
  _flush(){if(this._writing||!this._queue.length)return;this._writing=true;const item=this._queue.shift();this._write(item.chunk,item.encoding,error=>{this._writing=false;this._length-=item.chunk&&item.chunk.length||1;if(error){item.callback(error);this.destroy(error);return;}item.callback();if(this._length<this._highWaterMark)this.emit('drain');if(this._queue.length)this._flush();else if(this._ending)this._finish();});}
  end(chunk, encoding, callback) { if(typeof chunk==='function'){callback=chunk;chunk=undefined;}else if(typeof encoding==='function'){callback=encoding;}if(chunk!==undefined)this.write(chunk,encoding);this._ending=true;if(callback)this.once('finish',callback);if(!this._writing&&!this._queue.length)this._finish();return this; }
  _finish(){if(this._finalized)return;this._finalized=true;this.writable=false;this.emit('finish');}
}
export class Duplex extends Readable {
  constructor(options={}) { super(options);this.writable=true;this._highWaterMark=options.highWaterMark||16384;this._queue=[];this._writing=false;this._length=0;this._ending=false;this._finalized=false; }
  _write(chunk, encoding, callback) { callback(); }
  _flush() { return Writable.prototype._flush.call(this); }
  write(...args) { return Writable.prototype.write.apply(this,args); }
  end(...args) { return Writable.prototype.end.apply(this,args); }
  _finish() { return Writable.prototype._finish.call(this); }
}
export class Transform extends Duplex {
  constructor(options={}) { super(options);this._transform=options.transform||((chunk,encoding,callback)=>callback(null,chunk)); }
  write(chunk,encoding,callback){if(typeof encoding==='function'){callback=encoding;encoding='utf8';}this._transform(chunk,encoding||'utf8',(error,out)=>{if(error){if(callback)callback(error);this.destroy(error);return;}if(out!==undefined&&out!==null)this.push(out);if(callback)callback();});return true;}
}
export class PassThrough extends Transform { constructor(options={}){super({...options,transform:(chunk,encoding,callback)=>callback(null,chunk)});} }

/** Construct a readable from sync or async iterables. @publicApi */
Readable.from = function(source, options={}) { const stream=new Readable(options); (async()=>{try{for await(const chunk of source){if(stream.destroyed)break;stream.push(chunk);}if(!stream.destroyed)stream.push(null);}catch(error){stream.destroy(error);}})();return stream; };
/** Wait for stream completion and reject on errors. @publicApi */
export function finished(stream, options={}) { return new Promise((resolve,reject)=>{let done=false;const cleanup=()=>{stream.removeListener('end',onEnd);stream.removeListener('finish',onEnd);stream.removeListener('close',onClose);stream.removeListener('error',onError);};const finish=err=>{if(done)return;done=true;cleanup();err?reject(err):resolve();};const onEnd=()=>finish();const onClose=()=>options.cleanup===false?finish():finish(stream.readable===false||stream.writable===false?undefined:Object.assign(new Error('Premature close'),{code:'ERR_STREAM_PREMATURE_CLOSE'}));const onError=e=>finish(e);stream.once('end',onEnd);stream.once('finish',onEnd);stream.once('close',onClose);stream.once('error',onError);if(stream.destroyed&&stream.closed)finish();}); }
/** Pipe a sequence of streams with error propagation. @publicApi */
export function pipeline(...args) { let callback=typeof args[args.length-1]==='function'?args.pop():null;const run=async()=>{if(args.length<2)throw new TypeError('pipeline requires at least two streams');let current=args[0];for(let i=1;i<args.length;i++){const dest=args[i];current.pipe(dest);await finished(dest,{cleanup:true});current=dest;}return current;};const promise=run();if(callback){promise.then(v=>callback(null,v),callback);return args[args.length-1];}return promise; }
export const promises={pipeline:(...args)=>pipeline(...args)};
// Queue-backed async iteration avoids losing chunks when producers outrun consumers.
const pushRC16=Readable.prototype.push;
Readable.prototype.push=function(chunk){if(chunk===null){this._ended=true;this.readable=false;if(this._asyncWaiters?.length&&!this._buffer.length){for(const resolve of this._asyncWaiters.splice(0))resolve({done:true});}if(!this._buffer.length)this._emitEnd();return false;}if(this._ended)throw new Error('push after EOF');const waiter=this._asyncWaiters?.shift();if(waiter)waiter({value:chunk,done:false});else this._buffer.push(chunk);if(this._flowing)this._flow();return this._buffer.length<this._highWaterMark;};
Readable.prototype[Symbol.asyncIterator]=function(){const self=this;return {next(){if(self._buffer.length)return Promise.resolve({value:self._buffer.shift(),done:false});if(self._ended)return Promise.resolve({done:true});return new Promise(resolve=>{(self._asyncWaiters||(self._asyncWaiters=[])).push(resolve);});},return(){self._asyncWaiters=[];return Promise.resolve({done:true});}};};
export default {Stream,Readable,Writable,Duplex,Transform,PassThrough,finished,pipeline,promises};
