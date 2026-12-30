/** Snapshot-backed persistence adapter for VirtualFS. @module runtime.persistentFS @publicApi */
import {VirtualFS} from './virtual-fs.mjs';
const memoryStores=new Map();
function memoryStore(name){if(!memoryStores.has(name))memoryStores.set(name,new Map());const db=memoryStores.get(name);return {async get(k){return db.get(k);},async set(k,v){db.set(k,v);},async delete(k){db.delete(k);}};}
function idbStore(name,indexedDB){return new Promise((resolve,reject)=>{const req=indexedDB.open('crossjs:'+name,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('snapshots'))req.result.createObjectStore('snapshots');};req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;const op=(mode,fn)=>new Promise((res,rej)=>{const tx=db.transaction('snapshots',mode),store=tx.objectStore('snapshots'),r=fn(store);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);tx.onabort=()=>rej(tx.error);});resolve({get:k=>op('readonly',s=>s.get(k)),set:(k,v)=>op('readwrite',s=>s.put(v,k)),delete:k=>op('readwrite',s=>s.delete(k)),close:()=>db.close()});};});}
export class PersistentVirtualFS {
 static async open(options={}){const name=options.name||'default',store=options.store||(options.indexedDB||globalThis.indexedDB?await idbStore(name,options.indexedDB||globalThis.indexedDB):memoryStore(name));const snap=await store.get('snapshot');const fs=snap?VirtualFS.fromSnapshot(snap,options):new VirtualFS(options);return new PersistentVirtualFS(fs,store);}
 constructor(fs,store){this.fs=fs;this.store=store;this._pending=Promise.resolve();this._closed=false;}
 _track(result){this._pending=this._pending.then(()=>this.store.set('snapshot',this.fs.snapshot()));return result;}
 flush(){return this._pending;}
 close(){return this.flush().then(()=>{this._closed=true;this.store.close?.();});}
 async destroy(){await this.flush();await this.store.delete('snapshot');this._closed=true;this.store.close?.();}
 readFileSync(...a){return this.fs.readFileSync(...a);} async readFile(...a){return this.fs.readFile(...a);}
 writeFileSync(...a){const r=this.fs.writeFileSync(...a);this._track(r);} async writeFile(...a){const r=await this.fs.writeFile(...a);this._track(r);await this.flush();return r;}
 mkdirSync(...a){const r=this.fs.mkdirSync(...a);this._track(r);return r;} async mkdir(...a){const r=this.fs.mkdirSync(...a);this._track(r);await this.flush();return r;}
 unlinkSync(...a){const r=this.fs.unlinkSync(...a);this._track(r);return r;} async unlink(...a){const r=this.fs.unlinkSync(...a);this._track(r);await this.flush();return r;}
 renameSync(...a){const r=this.fs.renameSync(...a);this._track(r);return r;} async rename(...a){const r=this.fs.renameSync(...a);this._track(r);await this.flush();return r;}
 statSync(...a){return this.fs.statSync(...a);} async stat(...a){return this.fs.stat(...a);} existsSync(...a){return this.fs.existsSync(...a);} readdirSync(...a){return this.fs.readdirSync(...a);}
}
export default PersistentVirtualFS;
