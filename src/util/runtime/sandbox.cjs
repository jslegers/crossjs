/**
 * Create a cross-origin iframe execution bridge.
 * The page at `url` must implement the CrossJS sandbox handshake and be hosted
 * on a dedicated origin. The bridge validates both `event.source` and exact
 * `event.origin`; this is an isolation primitive, not a complete security proof.
 * @function createSandbox
 * @publicApi
 * @param {Object} options Sandbox configuration.
 * @param {string} options.url Absolute URL of the separately hosted sandbox page.
 * @param {string} [options.baseURL] Expected sandbox origin.
 * @param {number} [options.timeout=10000] Handshake/request timeout in milliseconds.
 * @returns {{iframe: HTMLIFrameElement, ready: Promise<void>, execute: Function, close: Function}} Bridge.
 */

'use strict';
function createSandbox(options){options=options||{};const url=options.url;if(!url)throw new TypeError('A separately hosted sandbox URL is required');const parsed=new URL(url,options.baseURL||(typeof location!=='undefined'?location.href:undefined));if(typeof location!=='undefined'&&parsed.origin===location.origin)throw new Error('Sandbox must be hosted on a different origin');if(typeof document==='undefined')throw new Error('Sandbox iframe requires a browser document');const iframe=document.createElement('iframe');iframe.src=parsed.href;iframe.sandbox='allow-scripts allow-same-origin';iframe.referrerPolicy='no-referrer';iframe.style.display='none';const origin=parsed.origin,timeout=options.timeout||10000;let seq=1,ready=false,closed=false,readyResolve,readyReject;const pending=new Map();const readyPromise=new Promise((resolve,reject)=>{readyResolve=resolve;readyReject=reject;});readyPromise.catch(()=>{});const readyTimer=setTimeout(()=>{if(!ready){const e=new Error('Sandbox handshake timed out');readyReject(e);}},timeout);function receive(e){if(e.source!==iframe.contentWindow||e.origin!==origin)return;const m=e.data||{};if(m.type==='crossjs:ready'){if(!ready){ready=true;clearTimeout(readyTimer);readyResolve();}return;}const p=pending.get(m.id);if(!p)return;pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(new Error(m.error)):p.resolve(m.result);}window.addEventListener('message',receive);(document.body||document.documentElement).appendChild(iframe);function request(type,payload){if(closed)return Promise.reject(new Error('Sandbox closed'));return new Promise((resolve,reject)=>{const id=seq++,timer=setTimeout(()=>{pending.delete(id);reject(new Error('Sandbox request timed out'));},timeout);pending.set(id,{resolve,reject,timer});iframe.contentWindow.postMessage({type,id,payload},origin);});}return {iframe,ready:readyPromise,execute(code,context={}){return readyPromise.then(()=>request('crossjs:execute',{code:String(code),context}));},close(){if(closed)return;closed=true;clearTimeout(readyTimer);if(!ready)readyReject(new Error('Sandbox closed'));window.removeEventListener('message',receive);for(const p of pending.values()){clearTimeout(p.timer);p.reject(new Error('Sandbox closed'));}pending.clear();iframe.remove();}};}
module.exports={createSandbox};
