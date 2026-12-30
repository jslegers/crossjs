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

'use strict';

var root=typeof globalThis!=='undefined'?globalThis:typeof self!=='undefined'?self:{};
var createProcessFacade=require('./process-facade.cjs');
module.exports=root.process||createProcessFacade(root);
