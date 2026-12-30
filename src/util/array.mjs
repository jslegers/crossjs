// GENERATED from src/util/array.cjs by scripts/generate-esm.cjs. Do not edit.
import ____collections from './collections.mjs';
const module = { exports: {} };
(function (module, exports) {
const { ArrayList } = ____collections;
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

/** Statistical helpers inspired by mljs/array; inputs may be arrays or typed arrays. */
function numericValues(xs){const values=Array.from(xs);for(let i=0;i<values.length;i++)if(typeof values[i]!=='number'||!Number.isFinite(values[i]))throw new TypeError('values must contain only finite numbers');return values;}
/**
 * Return the smallest finite numeric value, or null for an empty iterable.
 * @publicApi
 * @module util.array
 * @function min
 * @param {Iterable<number>} xs
 * @returns {number|null}
 */
function min(xs){const a=numericValues(xs);if(!a.length)return null;let value=a[0];for(let i=1;i<a.length;i++)if(a[i]<value)value=a[i];return value;}
/**
 * Return the largest finite numeric value, or null for an empty iterable.
 * @publicApi
 * @module util.array
 * @function max
 * @param {Iterable<number>} xs
 * @returns {number|null}
 */
function max(xs){const a=numericValues(xs);if(!a.length)return null;let value=a[0];for(let i=1;i<a.length;i++)if(a[i]>value)value=a[i];return value;}
/**
 * Return the median of finite numeric values, or null for an empty iterable.
 * @publicApi
 * @module util.array
 * @function median
 * @param {Iterable<number>} xs
 * @returns {number|null}
 */
function median(xs){const a=numericValues(xs).sort((x,y)=>x-y);if(!a.length)return null;const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2;}
/**
 * Return the first value with the highest frequency, or null for an empty iterable.
 * @publicApi
 * @module util.array
 * @function mode
 * @param {Iterable<unknown>} xs
 * @returns {unknown|null}
 */
function mode(xs){const counts=new Map();let best=null,bestCount=0;for(const value of xs){const count=(counts.get(value)||0)+1;counts.set(value,count);if(count>bestCount){best=value;bestCount=count;}}return bestCount?best:null;}
/**
 * Return population variance by default; set sample:true for sample variance.
 * @publicApi
 * @module util.array
 * @function variance
 * @param {Iterable<number>} xs
 * @param {object} [options]
 * @returns {number|null}
 */
function variance(xs,{sample=false}={}){const a=numericValues(xs);if(!a.length||(sample&&a.length<2))return null;let count=0,mean=0,m2=0;for(const value of a){count++;const delta=value-mean;mean+=delta/count;m2+=delta*(value-mean);}return m2/(sample?count-1:count);}
/**
 * Return the square root of population or sample variance.
 * @publicApi
 * @module util.array
 * @function standardDeviation
 * @param {Iterable<number>} xs
 * @param {object} [options]
 * @returns {number|null}
 */
function standardDeviation(xs,options){const value=variance(xs,options);return value===null?null:Math.sqrt(value);}
/**
 * Return an Lp-normalized copy of the input; zero vectors remain zero.
 * @publicApi
 * @module util.array
 * @function normed
 * @param {Iterable<number>} xs
 * @param {number} [p=2]
 * @returns {number[]}
 */
function normed(xs,p=2){const a=numericValues(xs);if(!(p>0)||(!Number.isFinite(p)&&p!==Infinity))throw new RangeError('p must be positive');let norm;if(p===Infinity){norm=0;for(const value of a)norm=Math.max(norm,Math.abs(value));}else norm=Math.pow(a.reduce((s,x)=>s+Math.pow(Math.abs(x),p),0),1/p);return norm===0?a.map(()=>0):a.map(x=>x/norm);}
/**
 * Linearly rescale finite values to a target range; constant arrays map to its midpoint.
 * @publicApi
 * @module util.array
 * @function rescale
 * @param {Iterable<number>} xs
 * @param {number} [lower=0]
 * @param {number} [upper=1]
 * @returns {number[]}
 */
function rescale(xs,lower=0,upper=1){const a=numericValues(xs);if(!Number.isFinite(lower)||!Number.isFinite(upper)||lower>upper)throw new RangeError('invalid output range');if(!a.length)return[];let lo=a[0],hi=a[0];for(let i=1;i<a.length;i++){if(a[i]<lo)lo=a[i];if(a[i]>hi)hi=a[i];}if(lo===hi)return a.map(()=> (lower+upper)/2);const scale=(upper-lower)/(hi-lo);return a.map(x=>lower+(x-lo)*scale);}
/**
 * Create a numeric sequence of a requested length.
 * @publicApi
 * @module util.array
 * @function sequentialFill
 * @param {number} length
 * @param {number} [start=0]
 * @param {number} [step=1]
 * @returns {number[]}
 */
function sequentialFill(length,start=0,step=1){if(!Number.isSafeInteger(length)||length<0||!Number.isFinite(start)||!Number.isFinite(step))throw new RangeError('invalid sequence parameters');return Array.from({length},(_,i)=>start+i*step);}

/** Dojo-inspired array-like adapters. They do not patch Array.prototype. */
/**
 * Convert an iterable or array-like value to a new array, optionally skipping an offset.
 * @publicApi
 * @module util.array
 * @function toArray
 * @param {Iterable|ArrayLike} value
 * @param {number} [offset=0]
 * @returns {unknown[]}
 */
function toArray(value,offset=0){if(value==null)throw new TypeError('value must be array-like or iterable');if(!Number.isSafeInteger(offset)||offset<0)throw new RangeError('offset must be a non-negative integer');const result=Array.from(value);return result.slice(offset);}
/**
 * Check whether a value has a non-negative safe-integer length and is not a function or string.
 * @publicApi
 * @module util.array
 * @function isArrayLike
 * @param {unknown} value
 * @returns {boolean}
 */
function isArrayLike(value){return value!=null&&typeof value!=='function'&&typeof value!=='string'&&Number.isSafeInteger(value.length)&&value.length>=0;}
/**
 * Visit each iterable or array-like item with optional callback receiver.
 * @publicApi
 * @module util.array
 * @function forEach
 * @param {Iterable|ArrayLike} xs
 * @param {Function} callback
 * @param {unknown} [thisArg]
 * @returns {unknown}
 */
function forEach(xs,callback,thisArg){if(typeof callback!=='function')throw new TypeError('callback must be a function');const a=typeof xs==='string'?Array.from(xs):Array.from(xs);for(let i=0;i<a.length;i++)callback.call(thisArg,a[i],i,xs);return xs;}
/**
 * Map iterable or array-like values with an optional callback receiver.
 * @publicApi
 * @module util.array
 * @function map
 * @param {Iterable|ArrayLike} xs
 * @param {Function} callback
 * @param {unknown} [thisArg]
 * @returns {unknown[]}
 */
function map(xs,callback,thisArg){if(typeof callback!=='function')throw new TypeError('callback must be a function');const a=Array.from(xs);return a.map((v,i)=>callback.call(thisArg,v,i,xs));}
/**
 * Filter iterable or array-like values with an optional callback receiver.
 * @publicApi
 * @module util.array
 * @function filter
 * @param {Iterable|ArrayLike} xs
 * @param {Function} callback
 * @param {unknown} [thisArg]
 * @returns {unknown[]}
 */
function filter(xs,callback,thisArg){if(typeof callback!=='function')throw new TypeError('callback must be a function');const a=Array.from(xs);return a.filter((v,i)=>callback.call(thisArg,v,i,xs));}
/**
 * Test whether every iterable or array-like item matches a predicate.
 * @publicApi
 * @module util.array
 * @function every
 * @param {Iterable|ArrayLike} xs
 * @param {Function} callback
 * @param {unknown} [thisArg]
 * @returns {boolean}
 */
function every(xs,callback,thisArg){if(typeof callback!=='function')throw new TypeError('callback must be a function');const a=Array.from(xs);return a.every((v,i)=>callback.call(thisArg,v,i,xs));}
/**
 * Test whether any iterable or array-like item matches a predicate.
 * @publicApi
 * @module util.array
 * @function some
 * @param {Iterable|ArrayLike} xs
 * @param {Function} callback
 * @param {unknown} [thisArg]
 * @returns {boolean}
 */
function some(xs,callback,thisArg){if(typeof callback!=='function')throw new TypeError('callback must be a function');const a=Array.from(xs);return a.some((v,i)=>callback.call(thisArg,v,i,xs));}
/**
 * Find the first matching item in an iterable or array-like value.
 * @publicApi
 * @module util.array
 * @function indexOf
 * @param {Iterable|ArrayLike} xs
 * @param {unknown} value
 * @param {number} [fromIndex=0]
 * @returns {number}
 */
function indexOf(xs,value,fromIndex=0){return Array.from(xs).indexOf(value,fromIndex);}
/**
 * Find the last matching item in an iterable or array-like value.
 * @publicApi
 * @module util.array
 * @function lastIndexOf
 * @param {Iterable|ArrayLike} xs
 * @param {unknown} value
 * @param {number} [fromIndex]
 * @returns {number}
 */
function lastIndexOf(xs,value,fromIndex){const a=Array.from(xs);return fromIndex===undefined?a.lastIndexOf(value):a.lastIndexOf(value,fromIndex);}
/**
 * Check whether an iterable or array-like value contains a value.
 * @publicApi
 * @module util.array
 * @function contains
 * @param {Iterable|ArrayLike} xs
 * @param {unknown} value
 * @returns {boolean}
 */
function contains(xs,value){return indexOf(xs,value)!==-1;}

/** Aligned x/y-series helpers inspired by mljs ArrayXY. */
function validateXY(series){if(!series||series.x==null||series.y==null)throw new TypeError('series must contain x and y arrays');const x=Array.from(series.x),y=Array.from(series.y);if(x.length!==y.length)throw new RangeError('x and y lengths must match');return{x,y};}
/**
 * Return aligned x/y series sorted by x while preserving pairings and stable ties.
 * @publicApi
 * @module util.array
 * @function sortXY
 * @param {{x:Iterable,y:Iterable}} series
 * @returns {{x:unknown[],y:unknown[]}}
 */
function sortXY(series){const {x,y}=validateXY(series);const order=x.map((value,index)=>({value,index})).sort((a,b)=>a.value<b.value?-1:a.value>b.value?1:a.index-b.index);return{x:order.map(v=>v.value),y:order.map(v=>y[v.index])};}
/**
 * Remove duplicate x coordinates while preserving aligned y values.
 * @publicApi
 * @module util.array
 * @function uniqueXY
 * @param {{x:Iterable,y:Iterable}} series
 * @param {object} [options]
 * @returns {{x:unknown[],y:unknown[]}}
 */
function uniqueXY(series,{keep='first'}={}){if(keep!=='first'&&keep!=='last')throw new TypeError("keep must be 'first' or 'last'");const {x,y}=validateXY(series),seen=new Set(),outX=[],outY=[];const indices=Array.from({length:x.length},(_,i)=>i);if(keep==='last')indices.reverse();for(const i of indices){if(!seen.has(x[i])){seen.add(x[i]);outX.push(x[i]);outY.push(y[i]);}}if(keep==='last'){outX.reverse();outY.reverse();}return{x:outX,y:outY};}
/**
 * Return the point nearest a numeric x coordinate, or null for an empty series.
 * @publicApi
 * @module util.array
 * @function closestXY
 * @param {{x:Iterable<number>,y:Iterable}} series
 * @param {number} target
 * @returns {{x:number,y:unknown,index:number}|null}
 */
function closestXY(series,target){const {x,y}=validateXY(series);if(!Number.isFinite(target))throw new TypeError('target must be finite');if(!x.length)return null;let best=0;for(let i=1;i<x.length;i++)if(Math.abs(x[i]-target)<Math.abs(x[best]-target))best=i;return{x:x[best],y:y[best],index:best};}
/**
 * Filter an x/y series with a predicate receiving x, y and index.
 * @publicApi
 * @module util.array
 * @function filterXY
 * @param {{x:Iterable,y:Iterable}} series
 * @param {Function} predicate
 * @returns {{x:unknown[],y:unknown[]}}
 */
function filterXY(series,predicate){if(typeof predicate!=='function')throw new TypeError('predicate must be a function');const {x,y}=validateXY(series),outX=[],outY=[];for(let i=0;i<x.length;i++)if(predicate(x[i],y[i],i)){outX.push(x[i]);outY.push(y[i]);}return{x:outX,y:outY};}
/**
 * Return the point with the greatest y value, or null for an empty series.
 * @publicApi
 * @module util.array
 * @function maxXY
 * @param {{x:Iterable,y:Iterable<number>}} series
 * @returns {{x:unknown,y:number,index:number}|null}
 */
function maxXY(series){const {x,y}=validateXY(series);if(!y.length)return null;let index=0;for(let i=1;i<y.length;i++)if(y[i]>y[index])index=i;return{x:x[index],y:y[index],index};}
/**
 * Calculate population covariance or sample covariance for aligned x/y values.
 * @publicApi
 * @module util.array
 * @function covarianceXY
 * @param {{x:Iterable<number>,y:Iterable<number>}} series
 * @param {object} [options]
 * @returns {number|null}
 */
function covarianceXY(series,{sample=false}={}){const {x,y}=validateXY(series);if(!x.length||(sample&&x.length<2))return null;const mx=x.reduce((s,v)=>s+v,0)/x.length,my=y.reduce((s,v)=>s+v,0)/y.length;let total=0;for(let i=0;i<x.length;i++)total+=(x[i]-mx)*(y[i]-my);return total/(sample?x.length-1:x.length);}

/** Numeric comparator suitable for Array#sort. */
/**
 * Compare two numbers in ascending numeric order for Array.sort.
 * @publicApi
 * @module util.array
 * @function numSort
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function numSort(a,b){return a-b;}

/**
 * Array helpers adapted from the Arrays portion of javascript.util.
 * @publicApi
 * @class Arrays
 */
class Arrays {
  /**
   * Sort an array in place, optionally restricting the sort to [fromIndex, toIndex).
   * A comparator may be either a function or an object with compare(a, b).
   * @publicApi
   * @function Arrays.sort
   */
  static sort(array, fromIndex = 0, toIndex = array.length, comparator) {
    if (!Array.isArray(array)) throw new TypeError('Expected an array');
    if (typeof fromIndex === 'function' || (fromIndex && typeof fromIndex.compare === 'function')) {
      comparator = fromIndex; fromIndex = 0; toIndex = array.length;
    } else if (typeof toIndex === 'function' || (toIndex && typeof toIndex.compare === 'function')) {
      comparator = toIndex; toIndex = array.length;
    }
    if (!Number.isInteger(fromIndex) || !Number.isInteger(toIndex) || fromIndex < 0 || toIndex < fromIndex || toIndex > array.length) {
      throw new RangeError('Invalid array sort range');
    }
    const compare = typeof comparator === 'function' ? comparator
      : comparator && typeof comparator.compare === 'function' ? comparator.compare.bind(comparator)
      : undefined;
    const sorted = array.slice(fromIndex, toIndex).sort(compare);
    for (let i = 0; i < sorted.length; i++) array[fromIndex + i] = sorted[i];
    return array;
  }

  /**
   * Create an independent ArrayList from an array or iterable.
   * @publicApi
   * @function Arrays.asList
   */
  static asList(values) { return new ArrayList(values); }
}



function arrayToLength(v){const n=Number(v);if(Number.isNaN(n)||n<=0)return 0;if(n===Infinity)return Number.MAX_SAFE_INTEGER;return Math.min(Math.floor(n),Number.MAX_SAFE_INTEGER);}
function arrayToObject(v,n){if(v===null||v===undefined)throw new TypeError(n+' called on null or undefined');return Object(v);}
const arrayAtMethod={at(index){const o=arrayToObject(this,'Array.prototype.at'),len=arrayToLength(o.length);let k=Math.trunc(Number(index))||0;if(k<0)k+=len;return k<0||k>=len?undefined:o[k];}}.at;
/**
 * Return the value at a positive or negative array-like index.
 * @publicApi
 * @module util.array
 * @function arrayAt
 * @param {ArrayLike<unknown>} receiver
 * @param {number} index
 * @returns {unknown}
 */
function arrayAt(receiver,index){return arrayAtMethod.call(receiver,index);}
const arrayToReversedMethod={toReversed(){const o=arrayToObject(this,'Array.prototype.toReversed'),len=arrayToLength(o.length),out=new Array(len);for(let i=0;i<len;i++)out[i]=o[len-i-1];return out;}}.toReversed;
/** Return a reversed copy of an array-like value. @publicApi @module util.array @function arrayToReversed */
/**
 * Return a reversed copy of an array-like value.
 * @publicApi
 * @module util.array
 * @function arrayToReversed
 * @param {ArrayLike<unknown>} receiver
 * @returns {Array<unknown>}
 */
function arrayToReversed(receiver){return arrayToReversedMethod.call(receiver);}
const arrayToSortedMethod={toSorted(compareFn){if(compareFn!==undefined&&typeof compareFn!=='function')throw new TypeError('compareFn must be a function or undefined');const o=arrayToObject(this,'Array.prototype.toSorted'),len=arrayToLength(o.length),out=new Array(len);for(let i=0;i<len;i++)out[i]=o[i];return out.sort(compareFn);}}.toSorted;
/** Return a sorted copy of an array-like value. @publicApi @module util.array @function arrayToSorted */
/**
 * Return a sorted copy of an array-like value.
 * @publicApi
 * @module util.array
 * @function arrayToSorted
 * @param {ArrayLike<unknown>} receiver
 * @param {Function} [compareFn]
 * @returns {Array<unknown>}
 */
function arrayToSorted(receiver,compareFn){return arrayToSortedMethod.call(receiver,compareFn);}
const arrayToSplicedMethod={toSpliced(start,skipCount){const o=arrayToObject(this,'Array.prototype.toSpliced'),len=arrayToLength(o.length),r=Math.trunc(Number(start))||0,from=r<0?Math.max(len+r,0):Math.min(r,len),inserted=Math.max(arguments.length-2,0);let skip=0;if(arguments.length===1)skip=len-from;else if(arguments.length>1)skip=Math.min(Math.max(Math.trunc(Number(skipCount))||0,0),len-from);const size=len+inserted-skip;if(size>Number.MAX_SAFE_INTEGER)throw new TypeError('Resulting array is too long');const out=new Array(size);let k=0,i;for(;k<from;k++)out[k]=o[k];for(i=0;i<inserted;i++)out[k++]=arguments[i+2];for(i=from+skip;k<size;i++)out[k++]=o[i];return out;}}.toSpliced;
/** Return a spliced copy of an array-like value. @publicApi @module util.array @function arrayToSpliced */
/**
 * Return a spliced copy of an array-like value.
 * @publicApi
 * @module util.array
 * @function arrayToSpliced
 * @param {ArrayLike<unknown>} receiver
 * @param {number} start
 * @param {number} [deleteCount]
 * @returns {Array<unknown>}
 */
function arrayToSpliced(receiver){return arrayToSplicedMethod.apply(receiver,Array.prototype.slice.call(arguments,1));}
const arrayWithMethod={with(index,value){const o=arrayToObject(this,'Array.prototype.with'),len=arrayToLength(o.length),r=Math.trunc(Number(index))||0,k=r<0?len+r:r;if(k<0||k>=len)throw new RangeError('Invalid index');const out=new Array(len);for(let i=0;i<len;i++)out[i]=i===k?value:o[i];return out;}}.with;
/** Return a copy with one indexed value replaced. @publicApi @module util.array @function arrayWithIndex */
/**
 * Return a copy with one indexed value replaced.
 * @publicApi
 * @module util.array
 * @function arrayWithIndex
 * @param {ArrayLike<unknown>} receiver
 * @param {number} index
 * @param {*} value
 * @returns {Array<unknown>}
 */
function arrayWithIndex(receiver,index,value){return arrayWithMethod.call(receiver,index,value);}
function arrayForEach(callback,thisArg){const o=arrayToObject(this,'Array.prototype.forEach'),len=arrayToLength(o.length);if(typeof callback!=='function')throw new TypeError('callback must be a function');for(let i=0;i<len;i++)if(i in o)callback.call(thisArg,o[i],i,o);}
function arrayMap(callback,thisArg){const o=arrayToObject(this,'Array.prototype.map'),len=arrayToLength(o.length),out=new Array(len);if(typeof callback!=='function')throw new TypeError('callback must be a function');for(let i=0;i<len;i++)if(i in o)out[i]=callback.call(thisArg,o[i],i,o);return out;}
function arraySome(callback,thisArg){const o=arrayToObject(this,'Array.prototype.some'),len=arrayToLength(o.length);if(typeof callback!=='function')throw new TypeError('callback must be a function');for(let i=0;i<len;i++)if(i in o&&callback.call(thisArg,o[i],i,o))return true;return false;}
function arrayEvery(callback,thisArg){const o=arrayToObject(this,'Array.prototype.every'),len=arrayToLength(o.length);if(typeof callback!=='function')throw new TypeError('callback must be a function');for(let i=0;i<len;i++)if(i in o&&!callback.call(thisArg,o[i],i,o))return false;return true;}
function arrayIndexOf(search,from){const o=arrayToObject(this,'Array.prototype.indexOf'),len=arrayToLength(o.length);if(!len)return -1;let i=Number(from)||0;i=i===Infinity?len:i===-Infinity?0:(i<0?Math.ceil(i):Math.floor(i));if(i<0)i=Math.max(len+i,0);for(;i<len;i++)if(i in o&&o[i]===search)return i;return -1;}
function arrayLastIndexOf(search,from){const o=arrayToObject(this,'Array.prototype.lastIndexOf'),len=arrayToLength(o.length);if(!len)return -1;let i=from===undefined?len-1:Number(from);i=i===Infinity?len-1:i===-Infinity?-1:(i<0?Math.ceil(i):Math.floor(i));if(i<0)i=len+i;for(i=Math.min(i,len-1);i>=0;i--)if(i in o&&o[i]===search)return i;return -1;}
function arrayReduce(callback){const o=arrayToObject(this,'Array.prototype.reduce'),len=arrayToLength(o.length);if(typeof callback!=='function')throw new TypeError('callback must be a function');let i=0,a;if(arguments.length>1)a=arguments[1];else{while(i<len&&!(i in o))i++;if(i>=len)throw new TypeError('Reduce of empty array with no initial value');a=o[i++];}for(;i<len;i++)if(i in o)a=callback(a,o[i],i,o);return a;}
function arrayReduceRight(callback){const o=arrayToObject(this,'Array.prototype.reduceRight'),len=arrayToLength(o.length);if(typeof callback!=='function')throw new TypeError('callback must be a function');let i=len-1,a;if(arguments.length>1)a=arguments[1];else{while(i>=0&&!(i in o))i--;if(i<0)throw new TypeError('Reduce of empty array with no initial value');a=o[i--];}for(;i>=0;i--)if(i in o)a=callback(a,o[i],i,o);return a;}
function arrayFind(callback,thisArg){const o=arrayToObject(this,'Array.prototype.find'),len=arrayToLength(o.length);if(typeof callback!=='function')throw new TypeError('callback must be a function');for(let i=0;i<len;i++){const v=o[i];if(callback.call(thisArg,v,i,o))return v;}}
function arrayFindIndex(callback,thisArg){const o=arrayToObject(this,'Array.prototype.findIndex'),len=arrayToLength(o.length);if(typeof callback!=='function')throw new TypeError('callback must be a function');for(let i=0;i<len;i++)if(callback.call(thisArg,o[i],i,o))return i;return -1;}
/**
 * Spec-compatible classic Array prototype method implementations.
 * @publicApi
 * @module util.array
 */
const arrayClassicMethods={
  forEach(callback,thisArg){return arrayForEach.call(this,callback,thisArg);},
  map(callback,thisArg){return arrayMap.call(this,callback,thisArg);},
  some(callback,thisArg){return arraySome.call(this,callback,thisArg);},
  every(callback,thisArg){return arrayEvery.call(this,callback,thisArg);},
  indexOf(search,from){return arrayIndexOf.call(this,search,from);},
  lastIndexOf(search,from){return arrayLastIndexOf.call(this,search,from);},
  reduce(callback){return arrayReduce.apply(this,arguments);},
  reduceRight(callback){return arrayReduceRight.apply(this,arguments);},
  find(callback,thisArg){return arrayFind.call(this,callback,thisArg);},
  findIndex(callback,thisArg){return arrayFindIndex.call(this,callback,thisArg);}
};
const arrayFromMethod={from(source,mapFn,thisArg){if(source==null)throw new TypeError('Array.from requires an array-like or iterable object');const C=typeof this==='function'?this:Array;let out,i=0;const iteratorMethod=typeof Symbol==='function'&&source[Symbol.iterator];if(mapFn!==undefined&&typeof mapFn!=='function')throw new TypeError('mapper must be a function');if(iteratorMethod!=null){const iterator=iteratorMethod.call(source);if(iterator==null||typeof iterator.next!=='function')throw new TypeError('iterator is not an object');out=new C();while(true){let step;try{step=iterator.next();if(step==null||typeof step!=='object')throw new TypeError('iterator result is not an object');if(step.done)break;out[i]=mapFn?mapFn.call(thisArg,step.value,i):step.value;i++;}catch(e){try{if(typeof iterator.return==='function')iterator.return.call(iterator);}catch{}throw e;}}out.length=i;return out;}const o=Object(source),len=arrayToLength(o.length);out=new C(len);for(;i<len;i++)out[i]=mapFn?mapFn.call(thisArg,o[i],i):o[i];out.length=len;return out;}}.from;
const arrayOfMethod={of(){const C=typeof this==='function'?this:Array,out=new C(arguments.length);for(let i=0;i<arguments.length;i++)out[i]=arguments[i];out.length=arguments.length;return out;}}.of;
/**
 * Spec-compatible Array static method implementations.
 * @publicApi
 * @module util.array
 */
const arrayClassicStaticMethods={from:arrayFromMethod,of:arrayOfMethod,isArray:v=>Object.prototype.toString.call(v)==='[object Array]'};

module.exports={groupBy,zip,zipToObject,sum,mean,first,last,unique,compact,cluster,chunkBy,range,select,move,toggle,flatten,flatMap,tail,sortBy,min,max,median,mode,variance,standardDeviation,normed,rescale,sequentialFill,toArray,isArrayLike,forEach,map,filter,every,some,indexOf,lastIndexOf,contains,sortXY,uniqueXY,closestXY,filterXY,maxXY,covarianceXY,numSort,Arrays,arrayAt,arrayToReversed,arrayToSorted,arrayToSpliced,arrayWithIndex,arrayClassicMethods,arrayClassicStaticMethods};
Object.defineProperty(module.exports, '__polyfillMethods', { enumerable: false, value: {
  at: arrayAtMethod, toReversed: arrayToReversedMethod, toSorted: arrayToSortedMethod,
  toSpliced: arrayToSplicedMethod, with: arrayWithMethod
} });
})(module, module.exports);

export default module.exports;
export const { Arrays, groupBy, zip, zipToObject, sum, mean, first, last, unique, compact, cluster, chunkBy, range, select, move, toggle, flatten, flatMap, tail, sortBy, min, max, median, mode, variance, standardDeviation, normed, rescale, sequentialFill, toArray, isArrayLike, forEach, map, filter, every, some, indexOf, lastIndexOf, contains, sortXY, uniqueXY, closestXY, filterXY, maxXY, covarianceXY, numSort, arrayAt, arrayToReversed, arrayToSorted, arrayToSpliced, arrayWithIndex, arrayClassicMethods, arrayClassicStaticMethods } = module.exports;
