// GENERATED from src/util/string.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Standalone string utilities.
 * @publicApi
 * @module util.string
 */
// The second split ends an acronym (HTTPServer), but keeps plurals such as IDs whole.
function words(v){return String(v).replace(/([A-Z]+)([A-Z](?!s(?![a-z]))[a-z])/g,'$1 $2').replace(/([a-z0-9])([A-Z])/g,'$1 $2').match(/[\p{L}\p{N}]+/gu)||[];}
function capitalize(v){const s=String(v);return s?s[0].toLocaleUpperCase()+s.slice(1):s;}
function titleCase(v){return words(v).map(capitalize).join(' ');}
function camelCase(v){return words(v).map((x,i)=>i?capitalize(x.toLowerCase()):x.toLowerCase()).join('');}
function pascalCase(v){return words(v).map(x=>capitalize(x.toLowerCase())).join('');}
function kebabCase(v){return words(v).map(x=>x.toLowerCase()).join('-');}
function snakeCase(v){return words(v).map(x=>x.toLowerCase()).join('_');}
function truncate(v,n,omission='…'){const s=String(v);if(!Number.isInteger(n)||n<0)throw new RangeError('invalid length');if(s.length<=n)return s;if(omission.length>n)return omission.slice(0,n);return s.slice(0,n-omission.length)+omission;}
function pad(v,n,chars=' ',end=false){const s=String(v);if(!chars)throw new RangeError('empty padding');let r=s;while(r.length<n)r=end?r+chars:chars+r;return end?r.slice(0,n):r.slice(-n);}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function includes(v,q,pos=0){return String(v).toLowerCase().includes(String(q).toLowerCase(),pos);}
function slugify(v){return words(v).map(x=>x.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()).join('-');}
function reverse(v){return Array.from(String(v)).reverse().join('');} function repeat(v,n){if(!Number.isInteger(n)||n<0)throw new RangeError('invalid count');return String(v).repeat(n);}
module.exports={words,capitalize,titleCase,camelCase,pascalCase,kebabCase,snakeCase,truncate,pad,escapeHtml,includes,slugify,reverse,repeat};
})(module, module.exports);

export default module.exports;
export const { words, capitalize, titleCase, camelCase, pascalCase, kebabCase, snakeCase, truncate, pad, escapeHtml, includes, slugify, reverse, repeat } = module.exports;
