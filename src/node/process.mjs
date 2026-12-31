// GENERATED from src/node/process.cjs by scripts/generate-esm.cjs. Do not edit.
import ____process_facade from './process-facade.mjs';
const module = { exports: {} };
(function (module, exports) {
/**
 * Process compatibility adapter.
 *
 * Uses the host process unchanged when one exists. In browser and worker
 * realms, exposes a deliberately constrained process facade with FIFO
 * nextTick scheduling, monotonic timing, mutable environment metadata and
 * EventEmitter-style lifecycle events. It does not emulate an OS process.
 * @module node.process
 * @publicApi
 */


var root=typeof globalThis!=='undefined'?globalThis:typeof self!=='undefined'?self:{};
var createProcessFacade=____process_facade;
module.exports=root.process||createProcessFacade(root);
})(module, module.exports);

export default module.exports;
