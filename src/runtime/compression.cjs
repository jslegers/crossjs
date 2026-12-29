/**
 * Compress bytes using the host CompressionStream implementation.
 * @function compress
 * @publicApi
 * @param {BufferSource} input Input bytes.
 * @param {'gzip'|'deflate'|'deflate-raw'} format Compression format supported by the host.
 * @param {Object} [options] Reserved for future options.
 * @returns {Promise<Uint8Array>} Compressed bytes.
 */
/**
 * Decompress bytes using the host DecompressionStream implementation.
 * @function decompress
 * @publicApi
 * @param {BufferSource} input Compressed bytes.
 * @param {'gzip'|'deflate'|'deflate-raw'} format Compression format supported by the host.
 * @param {Object} [options] Reserved for future options.
 * @returns {Promise<Uint8Array>} Decompressed bytes.
 */

'use strict';
async function transform(input,format,mode,options){const g=options&&options.global||globalThis;const C=mode==='compress'?g.CompressionStream:g.DecompressionStream;if(typeof C!=='function')throw new Error(mode+'ion is not supported in this runtime');const stream=new C(format),writer=stream.writable.getWriter();const bytes=input instanceof Uint8Array?input:new Uint8Array(input);const write=writer.write(bytes);const reader=stream.readable.getReader(),chunks=[];const reading=(async()=>{for(;;){const x=await reader.read();if(x.done)break;chunks.push(x.value);}})();await write;await writer.close();await reading;let size=chunks.reduce((n,x)=>n+x.byteLength,0),out=new Uint8Array(size),offset=0;for(const x of chunks){out.set(x,offset);offset+=x.byteLength;}return out;}
module.exports={compress:(b,f,o)=>transform(b,f,'compress',o),decompress:(b,f,o)=>transform(b,f,'decompress',o)};
