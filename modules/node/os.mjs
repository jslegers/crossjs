// GENERATED from src/polyfills/node/os.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * OS compatibility adapter.
 *
 * Exports selected platform and environment information with explicit synthetic/default values.
 * @module node.os
 * @publicApi
 */

var p=typeof navigator!=='undefined'?navigator:{};
exports.EOL='\n';exports.arch=function(){return 'unknown';};exports.platform=function(){return typeof process!=='undefined'&&process.platform||'browser';};exports.type=function(){return p.userAgent||'Browser';};exports.release=function(){return '';};exports.hostname=function(){return typeof location!=='undefined'?location.hostname:'';};exports.homedir=function(){return '/';};exports.tmpdir=function(){return '/tmp';};exports.cpus=function(){return [];};exports.totalmem=function(){return 0;};exports.freemem=function(){return 0;};exports.uptime=function(){return 0;};exports.endianness=function(){var b=new ArrayBuffer(4);new Uint32Array(b)[0]=0x0a0b0c0d;return new Uint8Array(b)[0]===0x0d0c0b0a?'LE':'BE';};exports.networkInterfaces=function(){return {};};exports.constants={};
})(module, module.exports);

export default module.exports;
