/**
 * Create a thin adapter over a native Web Crypto provider.
 * This module does not implement cryptographic primitives; algorithm availability,
 * secure-context requirements, and key support are defined by the host provider.
 * @function createCrypto
 * @publicApi
 * @param {Crypto} [provider=globalThis.crypto] Native provider.
 * @returns {{subtle: SubtleCrypto, getRandomValues: Function, randomUUID: Function}} Adapter.
 */

'use strict';
function getCrypto(provider){const c=provider||(typeof globalThis!=='undefined'&&globalThis.crypto);if(!c||!c.subtle)throw new Error('Web Crypto is unavailable; provide a Crypto provider');return c;}
function createCrypto(provider){const c=getCrypto(provider);return {subtle:c.subtle,getRandomValues(a){if(!ArrayBuffer.isView(a)||a instanceof DataView)throw new TypeError('Expected an integer typed array');return c.getRandomValues(a);},randomUUID(){if(typeof c.randomUUID==='function')return c.randomUUID();const b=new Uint8Array(16);c.getRandomValues(b);b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;const h=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);}};}
module.exports={createCrypto};
