/**
 * Create a correlated request/reply client for a Worker-like endpoint.
 * Messages use `{ id, type, payload }`; the worker must reply with the same id
 * and either `result` or a serializable `error` object.
 * @function createWorkerClient
 * @publicApi
 * @param {Worker} worker Worker or Worker-compatible endpoint.
 * @param {Object} [options] Reserved options for future protocol extensions.
 * @returns {{request: Function, terminate: Function, pending: number}} Client API.
 */
/**
 * Clone a value while transferring ownership of transferable objects.
 * Uses native `structuredClone`; transferables are detached according to host semantics.
 * @function transfer
 * @publicApi
 * @param {*} value Value to clone.
 * @param {Transferable[]} [transferables=[]] Transferable objects to transfer.
 * @returns {*} Cloned value.
 */

'use strict';
function createWorkerClient(worker,options){options=options||{};if(!worker||typeof worker.postMessage!=='function')throw new TypeError('A Worker-like object is required');let next=1,closed=false;const pending=new Map();const onMessage=e=>{const m=e.data||{},p=pending.get(m.id);if(!p)return;pending.delete(m.id);if(m.error){const err=new Error(m.error.message||String(m.error));err.name=m.error.name||'Error';p.reject(err);}else p.resolve(m.result);};const onError=e=>{for(const p of pending.values())p.reject(e.error||new Error(e.message||'Worker error'));pending.clear();};worker.addEventListener?.('message',onMessage);worker.addEventListener?.('error',onError);if(!worker.addEventListener){worker.onmessage=onMessage;worker.onerror=onError;}return {request(type,payload,transfer){if(closed)return Promise.reject(new Error('Worker client is closed'));const id=next++;return new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});try{worker.postMessage({id,type,payload},transfer||[]);}catch(e){pending.delete(id);reject(e);}});},terminate(){if(closed)return;closed=true;for(const p of pending.values())p.reject(new Error('Worker client terminated'));pending.clear();worker.terminate?.();},get pending(){return pending.size;}};}
function transfer(value,transferables){if(typeof structuredClone!=='function')throw new Error('structuredClone transfer is unavailable');return structuredClone(value,{transfer:transferables||[]});}
module.exports={createWorkerClient,transfer};
