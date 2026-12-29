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
const { toUint8Array, concatUint8Arrays } = require('../util/bytes.cjs');
async function transform(input,format,mode,options){const g=options&&options.global||globalThis;const C=mode==='compress'?g.CompressionStream:g.DecompressionStream;if(typeof C!=='function')throw new Error(mode+'ion is not supported in this runtime');const stream=new C(format),writer=stream.writable.getWriter();const bytes=toUint8Array(input);const write=writer.write(bytes);const reader=stream.readable.getReader(),chunks=[];const reading=(async()=>{for(;;){const x=await reader.read();if(x.done)break;chunks.push(x.value);}})();await write;await writer.close();await reading;return concatUint8Arrays(chunks);}
module.exports={compress:(b,f,o)=>transform(b,f,'compress',o),decompress:(b,f,o)=>transform(b,f,'decompress',o)};
