// Node-style stream compatibility subset with queued writes and backpressure.
import EventEmitter from './events.mjs';

export class Stream extends EventEmitter {
  constructor(options={}) { super(); this._options=options; this.destroyed=false; this.closed=false; }
  destroy(error) {
    if(this.destroyed)return this;
    this.destroyed=true;
    if(error)this.emit('error',error);
    queueMicrotask(()=>{if(!this.closed){this.closed=true;this.emit('close');}});
    return this;
  }
}

export class Readable extends Stream {
  constructor(options={}) {
    super(options);
    this.readable=true;
    this._buffer=[];
    this._highWaterMark=Math.max(1,Number(options.highWaterMark)||16384);
    this._reading=false;
    this._ended=false;
    this._endEmitted=false;
    this._flowing=false;
    this._asyncWaiters=[];
  }
  _read() {}
  on(name,listener){super.on(name,listener);if(name==='data')this.resume();return this;}
  once(name,listener){super.once(name,listener);if(name==='data')this.resume();return this;}
  _readMore(){
    if(this._reading||this._ended||this.destroyed)return;
    this._reading=true;
    try{this._read(Math.max(1,this._highWaterMark-this._buffer.length));}
    catch(error){this._reading=false;this.destroy(error);}
  }
  push(chunk){
    this._reading=false;
    if(chunk===null){
      this._ended=true;this.readable=false;
      for(const waiter of this._asyncWaiters.splice(0))waiter.resolve({done:true});
      if(this._flowing)this._flow();else if(!this._buffer.length)this._emitEnd();
      return false;
    }
    if(this._ended)throw new Error('push after EOF');
    if(this._asyncWaiters.length){this._asyncWaiters.shift().resolve({value:chunk,done:false});return this._buffer.length<this._highWaterMark;}
    const wasEmpty=this._buffer.length===0;
    this._buffer.push(chunk);
    if(this._flowing)this._flow();else if(wasEmpty)this.emit('readable');
    return this._buffer.length<this._highWaterMark;
  }
  read(){
    if(!this._buffer.length){
      if(this._ended)this._emitEnd();
      else this._readMore();
      if(!this._buffer.length)return null;
    }
    const value=this._buffer.shift();
    if(this._ended&&!this._buffer.length)this._emitEnd();
    else if(!this._flowing&&this._buffer.length<this._highWaterMark)this._readMore();
    return value;
  }
  _emitEnd(){
    if(this._endEmitted||!this._ended||this._buffer.length)return;
    this._endEmitted=true;
    queueMicrotask(()=>this.emit('end'));
  }
  _flow(){
    while(this._flowing&&this._buffer.length)this.emit('data',this._buffer.shift());
    if(this._ended&&!this._buffer.length)this._emitEnd();
    else if(this._flowing&&this._buffer.length<this._highWaterMark)this._readMore();
  }
  resume(){this._flowing=true;this._flow();if(!this._buffer.length&&!this._ended)this._readMore();return this;}
  pause(){this._flowing=false;return this;}
  pipe(destination,options={}){
    const onData=chunk=>{if(destination.write(chunk)===false){this.pause();destination.once('drain',()=>this.resume());}};
    const onEnd=()=>{this.removeListener('data',onData);this.removeListener('error',onError);if(options.end!==false)destination.end();};
    const onError=error=>{this.removeListener('data',onData);this.removeListener('end',onEnd);if(destination.destroy)destination.destroy(error);};
    this.on('data',onData);this.once('end',onEnd);this.once('error',onError);destination.emit('pipe',this);this.resume();return destination;
  }
  destroy(error){
    for(const waiter of this._asyncWaiters.splice(0)){if(error)waiter.reject(error);else waiter.resolve({done:true});}
    this._buffer.length=0;
    return super.destroy(error);
  }
  [Symbol.asyncIterator](){
    const self=this;
    return {
      next(){
        const value=self.read();
        if(value!==null)return Promise.resolve({value,done:false});
        if(self._buffer.length)return Promise.resolve({value:self._buffer.shift(),done:false});
        if(self._ended)return Promise.resolve({done:true});
        return new Promise((resolve,reject)=>{self._asyncWaiters.push({resolve,reject});self._readMore();});
      },
      return(){self.pause();return Promise.resolve({done:true});}
    };
  }
}
Readable.from=function(source,options={}){
  const stream=new Readable(options);
  const iterator=source&&typeof source[Symbol.asyncIterator]==='function'?source[Symbol.asyncIterator]():source[Symbol.iterator]();
  let pulling=false;
  stream._read=()=>{
    if(pulling){stream._reading=false;return;}
    if(stream._ended||stream.destroyed){stream._reading=false;return;}
    pulling=true;
    Promise.resolve().then(()=>iterator.next()).then(result=>{
      if(result.done)stream.push(null);else stream.push(result.value);
    },error=>stream.destroy(error)).finally(()=>{
      pulling=false;
      stream._reading=false;
      if(!stream._ended&&(stream._flowing||stream._asyncWaiters.length)&&stream._buffer.length<stream._highWaterMark)stream._readMore();
    });
  };
  return stream;
};

export class Writable extends Stream {
  constructor(options={}) {
    super(options);
    this.writable=true;
    this._highWaterMark=Math.max(1,Number(options.highWaterMark)||16384);
    this._queue=[];this._length=0;this._writing=false;this._ending=false;this._finalizing=false;this._finalized=false;
  }
  _write(chunk,encoding,callback){callback();}
  _final(callback){callback();}
  write(chunk,encoding,callback){
    if(typeof encoding==='function'){callback=encoding;encoding='utf8';}
    if(this._ending||this.destroyed){const error=Object.assign(new Error('write after end'),{code:'ERR_STREAM_WRITE_AFTER_END'});if(callback)queueMicrotask(()=>callback(error));this.emit('error',error);return false;}
    callback=callback||(()=>{});
    const size=chunk&&typeof chunk.length==='number'?chunk.length:1;
    this._queue.push({chunk,encoding:encoding||'utf8',callback,size});
    this._length+=size;
    const accepted=this._length<this._highWaterMark;
    this._flush();
    return accepted;
  }
  _flush(){
    if(this._writing||this.destroyed)return;
    if(!this._queue.length){if(this._ending)this._finish();return;}
    const item=this._queue.shift();this._writing=true;let called=false;
    const done=error=>{
      if(called)return;called=true;this._writing=false;this._length=Math.max(0,this._length-item.size);
      if(error){item.callback(error);this.destroy(error);return;}
      item.callback();
      if(this._length<this._highWaterMark)this.emit('drain');
      if(this._queue.length)this._flush();else if(this._ending)this._finish();
    };
    try{this._write(item.chunk,item.encoding,done);}catch(error){done(error);}
  }
  end(chunk,encoding,callback){
    if(typeof chunk==='function'){callback=chunk;chunk=undefined;encoding=undefined;}
    else if(typeof encoding==='function'){callback=encoding;encoding=undefined;}
    if(chunk!==undefined)this.write(chunk,encoding);
    if(this._ending)return this;
    this._ending=true;
    if(callback)this.once('finish',callback);
    if(!this._writing&&!this._queue.length)this._finish();
    return this;
  }
  _finish(){
    if(this._finalizing||this._finalized||this.destroyed)return;
    this._finalizing=true;let called=false;
    const done=error=>{
      if(called)return;called=true;this._finalizing=false;
      if(error){this.destroy(error);return;}
      this._finalized=true;this.writable=false;this.emit('finish');
      if(this._options.autoDestroy!==false){
        if(this.readable===undefined||this.readable===false&&this._endEmitted)this.destroy();
        else if(this.readable!==undefined)this.once('end',()=>this.destroy());
      }
    };
    try{this._final(done);}catch(error){done(error);}
  }
  destroy(error){
    const pending=this._queue.splice(0);this._length=0;
    for(const item of pending)item.callback(error||Object.assign(new Error('stream destroyed'),{code:'ERR_STREAM_DESTROYED'}));
    return super.destroy(error);
  }
}

export class Duplex extends Readable {
  constructor(options={}) {
    super(options);
    this.writable=true;this._queue=[];this._length=0;this._writing=false;this._ending=false;this._finalizing=false;this._finalized=false;
    this._highWaterMark=Math.max(1,Number(options.highWaterMark)||16384);
    this.allowHalfOpen=options.allowHalfOpen!==false;
  }
  _write(chunk,encoding,callback){callback();}
  _final(callback){callback();}
  _flush(){return Writable.prototype._flush.call(this);}
  write(...args){return Writable.prototype.write.apply(this,args);}
  end(...args){return Writable.prototype.end.apply(this,args);}
  _finish(){return Writable.prototype._finish.call(this);}
  destroy(error){
    const pending=this._queue.splice(0);this._length=0;
    for(const item of pending)item.callback(error||Object.assign(new Error('stream destroyed'),{code:'ERR_STREAM_DESTROYED'}));
    return Readable.prototype.destroy.call(this,error);
  }
}

export class Transform extends Duplex {
  constructor(options={}) {
    super(options);
    this._transform=options.transform||((chunk,encoding,callback)=>callback(null,chunk));
    this._flushTransform=options.flush||null;
  }
  _write(chunk,encoding,callback){
    try{this._transform(chunk,encoding,(error,output)=>{if(error){callback(error);return;}if(output!==undefined&&output!==null)this.push(output);callback();});}
    catch(error){callback(error);}
  }
  _final(callback){
    if(!this._flushTransform){this.push(null);callback();return;}
    try{this._flushTransform((error,output)=>{if(output!==undefined&&output!==null)this.push(output);if(!error)this.push(null);callback(error);});}
    catch(error){callback(error);}
  }
}
export class PassThrough extends Transform {
  constructor(options={}){super({...options,transform:(chunk,encoding,callback)=>callback(null,chunk)});}
}

export function finished(stream,options={}){
  return new Promise((resolve,reject)=>{
    const needsRead=stream.readable!==undefined,needsWrite=stream.writable!==undefined;
    let readDone=!needsRead||!!stream._endEmitted,writeDone=!needsWrite||!!stream._finalized,done=false;
    const cleanup=()=>{stream.removeListener('end',onEnd);stream.removeListener('finish',onFinish);stream.removeListener('close',onClose);stream.removeListener('error',onError);};
    const finish=error=>{if(done)return;done=true;cleanup();error?reject(error):resolve();};
    const check=()=>{if(readDone&&writeDone)finish();};
    const onEnd=()=>{readDone=true;check();},onFinish=()=>{writeDone=true;check();};
    const onClose=()=>{if(!readDone||!writeDone)finish(Object.assign(new Error('Premature close'),{code:'ERR_STREAM_PREMATURE_CLOSE'}));else finish();};
    const onError=error=>finish(error);
    if(readDone&&writeDone){resolve();return;}
    stream.once('end',onEnd);stream.once('finish',onFinish);stream.once('close',onClose);stream.once('error',onError);
  });
}
export function pipeline(...args){
  const callback=typeof args[args.length-1]==='function'?args.pop():null;
  const run=async()=>{
    if(args.length<2)throw new TypeError('pipeline requires at least two streams');
    const last=args[args.length-1],onError=error=>{for(const stream of args)if(stream!==last&&stream.destroy)stream.destroy(error);};
    for(const stream of args)stream.once('error',onError);
    for(let i=1;i<args.length;i++)args[i-1].pipe(args[i]);
    try{await finished(last);return last;}
    catch(error){for(const stream of args)if(stream.destroy)stream.destroy(error);throw error;}
    finally{for(const stream of args)stream.removeListener('error',onError);}
  };
  const promise=run();
  if(callback){promise.then(value=>callback(null,value),callback);return args[args.length-1];}
  return promise;
}
export const promises={pipeline:(...args)=>pipeline(...args)};
export default {Stream,Readable,Writable,Duplex,Transform,PassThrough,finished,pipeline,promises};
