// GENERATED from src/node/process.cjs by scripts/generate-esm.cjs. Do not edit.
import __process_facade from './process-facade.mjs';
const module = { exports: {} };
(function (module, exports) {
var root=typeof globalThis!=='undefined'?globalThis:typeof self!=='undefined'?self:{};
var createProcessFacade=__process_facade;
module.exports=root.process||createProcessFacade(root);
})(module, module.exports);

export default module.exports;
