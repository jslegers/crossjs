// GENERATED from src/util/array.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Standalone array utilities.
 * @publicApi
 * @module util.array
 */
function groupBy(xs,keyOf){const m=new Map();let i=0;for(const x of xs){const k=keyOf(x,i++);if(!m.has(k))m.set(k,[]);m.get(k).push(x);}return m;}
function zip(...xs){const a=xs.map(x=>Array.from(x));const n=a.length?Math.min(...a.map(x=>x.length)):0;return Array.from({length:n},(_,i)=>a.map(x=>x[i]));}
function zipToObject(keys,values){const o=Object.create(null);let i=0;for(const k of keys){o[k]=typeof values==='function'?values(k,i):Array.isArray(values)?values[i]:values;i++;}return o;}
function sum(xs,fn=x=>x){let n=0,i=0;for(const x of xs)n+=fn(x,i++);return n;}
function mean(xs){let n=0,c=0;for(const x of xs){n+=x;c++;}return c?n/c:null;}
function first(xs,fallback){const x=xs[Symbol.iterator]().next();return x.done?fallback:x.value;}
function last(xs,fallback){let found=false,v=fallback;for(v of xs)found=true;return found?v:fallback;}
function unique(xs,key=x=>x){const s=new Set(),a=[];for(const x of xs){const k=key(x);if(!s.has(k)){s.add(k);a.push(x);}}return a;}
function compact(xs){return Array.from(xs).filter(Boolean);}
function cluster(xs,size=2){if(!Number.isInteger(size)||size<1)throw new RangeError('size must be positive');const a=Array.from(xs),out=[];for(let i=0;i<a.length;i+=size)out.push(a.slice(i,i+size));return out;}
function chunkBy(xs,append){const out=[];for(const x of xs){const g=out[out.length-1];if(!g||!append(g.slice(),x))out.push([x]);else g.push(x);}return out;}
function* range(start,end,step=1){if(end===undefined){end=start;start=0;}if(![start,end,step].every(Number.isFinite)||step===0)throw new RangeError('invalid range');if((end>start&&step<0)||(end<start&&step>0))return;for(let x=start;step>0?x<=end:x>=end;x+=step)yield x;}
function select(xs,map,filter=()=>true){const out=[];let i=0;for(const x of xs){if(filter(x,i))out.push(map(x,i));i++;}return out;}
function move(xs,from,to){const a=Array.from(xs);if(![from,to].every(Number.isInteger)||from<0||to<0||from>=a.length||to>=a.length)throw new RangeError('index out of range');const [v]=a.splice(from,1);a.splice(to,0,v);return a;}
function toggle(xs,v,equals=Object.is){const a=Array.from(xs),i=a.findIndex(x=>equals(x,v));if(i<0)a.push(v);else a.splice(i,1);return a;}
/**
 * Flatten nested arrays to a maximum depth; Infinity recursively flattens all levels.
 * @publicApi
 * @module util.array
 * @function flatten
 * @param {Iterable<unknown>} xs
 * @param {number} [depth=Infinity]
 * @returns {unknown[]}
 */
function flatten(xs,depth=Infinity){if(depth<0)throw new RangeError('depth must be non-negative');const out=[];const visit=(items,d)=>{for(const x of items){if(Array.isArray(x)&&d>0)visit(x,d-1);else out.push(x);}};visit(xs,depth);return out;}
/**
 * Map an iterable and flatten returned arrays by one level.
 * @publicApi
 * @module util.array
 * @function flatMap
 * @param {Iterable<unknown>} xs
 * @param {(value:unknown,index:number)=>unknown} mapper
 * @returns {unknown[]}
 */
function flatMap(xs,mapper){const out=[];let i=0;for(const x of xs){const value=mapper(x,i++);if(Array.isArray(value))out.push(...value);else out.push(value);}return out;}
/**
 * Return a new array containing every item after the first.
 * @publicApi
 * @module util.array
 * @function tail
 * @param {Iterable<unknown>} xs
 * @returns {unknown[]}
 */
function tail(xs){return Array.from(xs).slice(1);}
/**
 * Return a stable sorted copy ordered by a property key or selector.
 * @publicApi
 * @module util.array
 * @function sortBy
 * @param {Iterable<unknown>} xs
 * @param {string|Function} selector
 * @returns {unknown[]}
 */
function sortBy(xs,selector){const get=typeof selector==='function'?selector:x=>x==null?undefined:x[selector];return Array.from(xs,(value,index)=>({value,index,key:get(value)})).sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:a.index-b.index).map(x=>x.value);}
module.exports={groupBy,zip,zipToObject,sum,mean,first,last,unique,compact,cluster,chunkBy,range,select,move,toggle,flatten,flatMap,tail,sortBy};
})(module, module.exports);

export default module.exports;
export const { groupBy, zip, zipToObject, sum, mean, first, last, unique, compact, cluster, chunkBy, range, select, move, toggle, flatten, flatMap, tail, sortBy } = module.exports;
