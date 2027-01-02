// GENERATED from src/shared/object.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Standalone object utilities.
 * @module shared.object
 */
function pathOf(p){if(Array.isArray(p))return p;if(typeof p==='number'||typeof p==='symbol')return[p];if(typeof p!=='string'||!p)return[];return p.replace(/\[(?:"([^"]*)"|'([^']*)'|(\d+))\]/g,(_,a,b,c)=>'.'+(a??b??c)).split('.').filter(Boolean);}
function get(o,p,fallback){let v=o;for(const k of pathOf(p)){if(v==null||!Object.prototype.hasOwnProperty.call(Object(v),k))return fallback;v=v[k];}return v===undefined?fallback:v;}
function has(o,p){let v=o;for(const k of pathOf(p)){if(v==null||!Object.prototype.hasOwnProperty.call(Object(v),k))return false;v=v[k];}return true;}
function defineOwn(target,key,value){Object.defineProperty(target,key,{value,writable:true,enumerable:true,configurable:true});}
function set(o,p,value){const ks=pathOf(p);if(!ks.length)return value;const root=Array.isArray(o)?o.slice():{...(o||{})};let t=root,s=o;for(let i=0;i<ks.length-1;i++){const c=s==null?undefined:s[ks[i]],copy=Array.isArray(c)?c.slice():{...(c||{})};defineOwn(t,ks[i],copy);t=copy;s=c;}defineOwn(t,ks[ks.length-1],value);return root;}
function pick(o,ks){const r={};for(const k of ks)if(Object.prototype.hasOwnProperty.call(o,k))r[k]=o[k];return r;}
function omit(o,ks){const s=new Set(ks),r={};for(const k of Object.keys(o||{}))if(!s.has(k))r[k]=o[k];return r;}
function mapValues(o,fn){const r={};for(const k of Object.keys(o||{}))r[k]=fn(o[k],k,o);return r;}
function mapKeys(o,fn){const r={};for(const k of Object.keys(o||{}))r[fn(o[k],k,o)]=o[k];return r;}
function mapEntries(o,fn){return Object.fromEntries(Object.entries(o||{}).map(([k,v],i)=>fn([k,v],i)));}
function invert(o){const r={};for(const [k,v] of Object.entries(o||{}))r[v]=k;return r;}
function isPlainObject(v){if(v===null||Object.prototype.toString.call(v)!=='[object Object]')return false;const p=Object.getPrototypeOf(v);return p===null||p===Object.prototype;}
function shallowClone(v){if(Array.isArray(v))return v.slice();if(v instanceof Map)return new Map(v);if(v instanceof Set)return new Set(v);return isPlainObject(v)?Object.assign(Object.create(Object.getPrototypeOf(v)),v):v;}
/**
 * Create a unary accessor for a property path.
 * @module shared.object
 * @function prop
 * @param {string|number|symbol|Array} path
 * @returns {Function}
 */
function prop(path){return value=>get(value,path);}
/**
 * Check whether an object has all own properties in a shallow pattern.
 * Values are compared with Object.is.
 * @module shared.object
 * @function matches
 * @param {unknown} value
 * @param {object} pattern
 * @returns {boolean}
 */
function matches(value,pattern){if(value==null||pattern==null)return false;for(const k of Reflect.ownKeys(pattern))if(!Object.prototype.hasOwnProperty.call(Object(value),k)||!Object.is(value[k],pattern[k]))return false;return true;}
module.exports={get,has,set,pick,omit,mapValues,mapKeys,mapEntries,invert,isPlainObject,shallowClone,prop,matches};
})(module, module.exports);

export default module.exports;
export const { get, has, set, pick, omit, mapValues, mapKeys, mapEntries, invert, isPlainObject, shallowClone, prop, matches } = module.exports;
