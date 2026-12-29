// GENERATED from src/web/polyfills/form-data.cjs by scripts/generate-esm.cjs. Do not edit.
import ____blob from './blob.mjs';
import ____text_encoding from './text-encoding.mjs';
import ____streams from './streams.mjs';
const module = { exports: {} };
(function (module, exports) {
/**
 * FormData and multipart helpers.
 *
 * Exports ordered FormData entries and multipart parsing/serialization helpers.
 * @module web.form-data
 * @publicApi
 */

const {Blob,File}=____blob;
function formControlDisabled(el){if(el.disabled)return true;for(let parent=el.parentElement;parent;parent=parent.parentElement){if(parent.tagName==='FIELDSET'&&parent.disabled){const legend=Array.from(parent.children||[]).find(x=>x.tagName==='LEGEND');if(!legend||!legend.contains(el))return true;}}return false;}
function formValue(value){return String(value).replace(/\r\n|\r|\n/g,'\r\n');}
function FormData(form,submitter){this._entries=[];if(form&&typeof form.elements!=='undefined'){const controls=Array.from(form.elements);if(submitter&&(!submitter.name||submitter.form!==form||formControlDisabled(submitter)))throw new TypeError('Invalid FormData submitter');for(const el of controls){if(!el.name||formControlDisabled(el)||/^(?:button|reset|submit|image)$/i.test(el.type||'')&&el!==submitter)continue;if((el.type==='checkbox'||el.type==='radio')&&!el.checked)continue;if(el.type==='file'){const files=Array.from(el.files||[]);if(files.length)for(const f of files)this.append(el.name,f);else this.append(el.name,new File([], '',{type:'application/octet-stream'}));continue;}if(el.tagName==='SELECT'){for(const o of Array.from(el.options||[]))if(o.selected&&!o.disabled&&!(o.parentElement&&o.parentElement.disabled))this.append(el.name,o.value);continue;}if(el.type==='image'&&el===submitter){this.append(el.name+'.x','0');this.append(el.name+'.y','0');continue;}if(el.tagName==='TEXTAREA'||/^(?:text|search|url|tel|email|password|hidden|number|date|time|month|week|color|range)$/i.test(el.type||''))this.append(el.name,formValue(el.value));else if(el===submitter&&/^(?:button|submit)$/i.test(el.type||''))this.append(el.name,formValue(el.value));if(el.dirname)this.append(el.dirname,el.dir==='rtl'?'rtl':'ltr');}}}
FormData.prototype.append=function(name,value,filename){name=String(name);if(value instanceof Blob){if(!(value instanceof File))value=new File([value],filename===undefined?'blob':filename,{type:value.type});else if(filename!==undefined)value=new File([value],filename,{type:value.type,lastModified:value.lastModified});}else value=String(value);this._entries.push([name,value]);};
FormData.prototype.delete=function(name){name=String(name);this._entries=this._entries.filter(x=>x[0]!==name);};
FormData.prototype.get=function(name){const x=this._entries.find(x=>x[0]===String(name));return x?x[1]:null;};
FormData.prototype.getAll=function(name){return this._entries.filter(x=>x[0]===String(name)).map(x=>x[1]);};
FormData.prototype.has=function(name){return this._entries.some(x=>x[0]===String(name));};
FormData.prototype.set=function(name,value,filename){name=String(name);const i=this._entries.findIndex(x=>x[0]===name);this.delete(name);const entry=new FormData();entry.append(name,value,filename);this._entries.splice(i<0?this._entries.length:i,0,entry._entries[0]);};
FormData.prototype.forEach=function(fn,thisArg){this._entries.slice().forEach(x=>fn.call(thisArg,x[1],x[0],this));};
FormData.prototype.entries=function(){return this._entries.map(x=>x.slice())[Symbol.iterator]();};FormData.prototype.keys=function(){return this._entries.map(x=>x[0])[Symbol.iterator]();};FormData.prototype.values=function(){return this._entries.map(x=>x[1])[Symbol.iterator]();};FormData.prototype[Symbol.iterator]=FormData.prototype.entries;

FormData.prototype.encodeMultipart=async function(boundary){
 boundary=String(boundary||('----crossjs-'+Math.random().toString(16).slice(2)+Date.now().toString(16)));
 if(/[\r\n]/.test(boundary))throw new TypeError('Invalid multipart boundary');
 const enc=new (____text_encoding.TextEncoder)(),parts=[];
 function quoted(v){return String(v).replace(/[\r\n\"]+/g,function(c){return c==='\"'?'%22':' ';});}
 for(const entry of this._entries){const name=quoted(entry[0]),value=entry[1];let head='--'+boundary+'\r\nContent-Disposition: form-data; name="'+name+'"';
  if(value instanceof Blob){head+='; filename="'+quoted(value.name||'blob')+'"\r\nContent-Type: '+(value.type||'application/octet-stream')+'\r\n\r\n';parts.push(enc.encode(head));parts.push(new Uint8Array(await value.arrayBuffer()));parts.push(enc.encode('\r\n'));}
  else{head+='\r\n\r\n';parts.push(enc.encode(head));parts.push(enc.encode(String(value).replace(/\r?\n/g,'\r\n')));parts.push(enc.encode('\r\n'));}
 }
 parts.push(enc.encode('--'+boundary+'--\r\n'));
 const blob=new Blob(parts,{type:'multipart/form-data; boundary='+boundary});blob.boundary=boundary;return blob;
};

FormData.parseMultipart=function(input,contentType){
 const type=String(contentType||'');if(!/^multipart\/form-data(?:\s*;|$)/i.test(type))throw new TypeError('A multipart/form-data content type is required');
 const match=/(?:^|;)\s*boundary=(?:"((?:\\.|[^"])*)"|([^;\s]+))/i.exec(type);
 if(!match)throw new TypeError('A multipart/form-data boundary is required');
 const boundary=(match[1]||match[2]||'').replace(/\\(.)/g,'$1');if(!boundary||boundary.length>70||/[\r\n]/.test(boundary)||! /^[0-9A-Za-z'()+_,\-./:=? ]+$/.test(boundary)||boundary.endsWith(' '))throw new TypeError('Invalid multipart boundary');
 const bytes=input instanceof Uint8Array?input:input instanceof ArrayBuffer?new Uint8Array(input):ArrayBuffer.isView(input)?new Uint8Array(input.buffer,input.byteOffset,input.byteLength):new (____text_encoding.TextEncoder)().encode(String(input));
 const marker=new (____text_encoding.TextEncoder)().encode('--'+boundary),sep=new Uint8Array([13,10,13,10]);
 function find(hay,needle,from){outer:for(let i=from||0;i<=hay.length-needle.length;i++){for(let j=0;j<needle.length;j++)if(hay[i+j]!==needle[j])continue outer;return i;}return -1;}
 const out=new FormData();let pos=find(bytes,marker,0);if(pos<0)throw new TypeError('Malformed multipart body');
 while(pos>=0){pos+=marker.length;if(bytes[pos]===45&&bytes[pos+1]===45)break;if(bytes[pos]===13&&bytes[pos+1]===10)pos+=2;const headEnd=find(bytes,sep,pos);if(headEnd<0)throw new TypeError('Malformed multipart headers');const headerText=new (____text_encoding.TextDecoder)('utf-8').decode(bytes.subarray(pos,headEnd)).replace(/\r\n[ \t]+/g,' ');const next=find(bytes,new Uint8Array([13,10,...marker]),headEnd+4);if(next<0)throw new TypeError('Unterminated multipart part');const body=bytes.slice(headEnd+4,next);const disposition=/content-disposition:\s*form-data\s*;([^\r\n]+)/i.exec(headerText);if(!disposition)throw new TypeError('Multipart part lacks Content-Disposition');const nameMatch=/name="((?:\\.|[^"])*)"/i.exec(disposition[1]);if(!nameMatch)throw new TypeError('Multipart part lacks a name');const name=nameMatch[1].replace(/\\([\\"])/g,'$1');const fileMatch=/filename="((?:\\.|[^"])*)"/i.exec(disposition[1]);const extended=/filename\*\s*=\s*UTF-8''([^;\r\n]+)/i.exec(disposition[1]);if(fileMatch||extended){const typeMatch=/content-type:\s*([^\r\n]+)/i.exec(headerText);const filename=extended?decodeURIComponent(extended[1]):fileMatch[1].replace(/\\([\\"])/g,'$1');out.append(name,new File([body],filename,{type:typeMatch?typeMatch[1].trim():'application/octet-stream'}));}else out.append(name,new (____text_encoding.TextDecoder)('utf-8').decode(body));pos=next+2;}
 return out;
};
FormData.prototype.streamMultipart=function(boundary){
 const self=this;boundary=String(boundary||('----crossjs-'+Math.random().toString(16).slice(2)));if(!boundary||boundary.length>70||/[\r\n]/.test(boundary))throw new TypeError('Invalid multipart boundary');
 let index=0,stage=0,pending=null;const enc=new (____text_encoding.TextEncoder)();
 return new (____streams.ReadableStream)({async pull(c){if(pending){c.enqueue(pending);pending=null;return;}if(index>=self._entries.length){if(stage===0){stage=1;c.enqueue(enc.encode('--'+boundary+'--\r\n'));}else c.close();return;}const [name,value]=self._entries[index++];const safe=x=>String(x).replace(/[\r\n"]/g,ch=>ch==='"'?'%22':' ');let head='--'+boundary+'\r\nContent-Disposition: form-data; name="'+safe(name)+'"';if(value instanceof Blob){head+='; filename="'+safe(value.name||'blob')+'"\r\nContent-Type: '+(value.type||'application/octet-stream')+'\r\n\r\n';c.enqueue(enc.encode(head));pending=enc.encode('\r\n');const b=new Uint8Array(await value.arrayBuffer());if(b.length){c.enqueue(b);return;}c.enqueue(pending);pending=null;}else{head+='\r\n\r\n';c.enqueue(enc.encode(head));pending=enc.encode('\r\n');c.enqueue(enc.encode(String(value).replace(/\r?\n/g,'\r\n')));}},cancel(){index=self._entries.length;}});
};

Object.defineProperty(FormData.prototype,Symbol.toStringTag,{value:'FormData'});
module.exports={FormData,available:true,install(g){if(!g.FormData)g.FormData=FormData;},detect(){return false;}};
})(module, module.exports);

export default module.exports;
export const { FormData } = module.exports;
