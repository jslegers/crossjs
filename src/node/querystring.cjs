'use strict';
/**
 * Node querystring encoder/decoder subset.
 * @module node.querystring
 * @publicApi
 */

const esc=s=>encodeURIComponent(String(s)).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
function stringify(obj,sep='&',eq='=',options={}){if(obj==null)return '';const encode=options.encodeURIComponent||esc,out=[];for(const k of Object.keys(obj)){for(const v of Array.isArray(obj[k])?obj[k]:[obj[k]])if(v!==undefined)out.push(encode(k)+eq+(v===null?'':encode(v)));}return out.join(sep);}
function parse(str,sep='&',eq='=',options={}){const decode=options.decodeURIComponent||decodeURIComponent,max=options.maxKeys===undefined?1000:options.maxKeys,out=Object.create(null);if(typeof str!=='string'||!str)return out;let n=0;for(const p of str.split(sep)){if(max>0&&n>=max)break;const i=p.indexOf(eq),a=i<0?p:p.slice(0,i),b=i<0?'':p.slice(i+eq.length);let k,v;try{k=decode(a.replace(/\+/g,' '));}catch{k=a;}try{v=decode(b.replace(/\+/g,' '));}catch{v=b;}if(Object.prototype.hasOwnProperty.call(out,k)){if(!Array.isArray(out[k]))out[k]=[out[k]];out[k].push(v);}else out[k]=v;n++;}return out;}
module.exports={stringify,encode:stringify,parse,decode:parse,escape:esc,unescape:s=>{try{return decodeURIComponent(s);}catch{return s;}}};
