/** Explicitly unavailable V8 engine diagnostics APIs for browser and worker runtimes. */
'use strict';
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
const functions = ['getHeapStatistics','getHeapSpaceStatistics','getHeapCodeStatistics','getHeapSnapshot',
  'writeHeapSnapshot','setFlagsFromString','cachedDataVersionTag','serialize','deserialize',
  'takeCoverage','stopCoverage'];
const classes = ['Serializer','Deserializer','DefaultSerializer','DefaultDeserializer','GCProfiler'];
const api = { promiseHooks: undefined, startupSnapshot: undefined };
for (const name of functions) api[name] = unsupported(name);
for (const name of classes) api[name] = class { constructor() { throw unavailable(name); } };
module.exports = api;
