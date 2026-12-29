// GENERATED from src/util/number.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Standalone number utilities.
 * @publicApi
 * @module util.number
 */
function clamp(v,min,max){if(![v,min,max].every(Number.isFinite)||min>max)throw new RangeError('invalid bounds');return Math.min(max,Math.max(min,v));}
function inRange(v,a,b){if(b===undefined){b=a;a=0;}return [v,a,b].every(Number.isFinite)&&v>=Math.min(a,b)&&v<Math.max(a,b);}
function toFloat(v,f=0){if(v==null||v==='')return f;const n=parseFloat(v);return Number.isNaN(n)?f:n;}
function toInt(v,f=0,radix=10){if(v==null||v==='')return f;const n=parseInt(v,radix);return Number.isNaN(n)?f:n;}
function round(v,p=0){if(!Number.isFinite(v)||!Number.isInteger(p)||Math.abs(p)>100)throw new RangeError('invalid precision');const f=10**p;return Math.round((v+Number.EPSILON)*f)/f;}
function lerp(a,b,t){return a+(b-a)*t;} function percentage(v,total,p=2){return total===0?0:round(v/total*100,p);}
function sum(xs){let n=0;for(const x of xs)n+=x;return n;} function average(xs){let n=0,c=0;for(const x of xs){n+=x;c++;}return c?n/c:null;}
function median(xs){const a=Array.from(xs).sort((x,y)=>x-y);if(!a.length)return null;const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2;}
function randomInt(min,max,random=Math.random){if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||max<min)throw new RangeError('invalid integer bounds');return min+Math.floor(random()*(max-min+1));}
module.exports={clamp,inRange,toFloat,toInt,round,lerp,percentage,sum,average,median,randomInt};
})(module, module.exports);

export default module.exports;
export const { clamp, inRange, toFloat, toInt, round, lerp, percentage, sum, average, median, randomInt } = module.exports;
