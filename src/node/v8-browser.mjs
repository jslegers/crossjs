/** Explicitly unavailable V8 engine diagnostics APIs for browser and worker runtimes. */
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
const functions = ['getHeapStatistics','getHeapSpaceStatistics','getHeapCodeStatistics','getHeapSnapshot',
  'writeHeapSnapshot','setFlagsFromString','cachedDataVersionTag','serialize','deserialize',
  'takeCoverage','stopCoverage'];
const classes = ['Serializer','Deserializer','DefaultSerializer','DefaultDeserializer','GCProfiler'];
const api = { promiseHooks: undefined, startupSnapshot: undefined };
for (const name of functions) api[name] = unsupported(name);
for (const name of classes) api[name] = class { constructor() { throw unavailable(name); } };
export const getHeapStatistics = api.getHeapStatistics;
export const getHeapSpaceStatistics = api.getHeapSpaceStatistics;
export const getHeapCodeStatistics = api.getHeapCodeStatistics;
export const getHeapSnapshot = api.getHeapSnapshot;
export const writeHeapSnapshot = api.writeHeapSnapshot;
export const setFlagsFromString = api.setFlagsFromString;
export const cachedDataVersionTag = api.cachedDataVersionTag;
export const serialize = api.serialize;
export const deserialize = api.deserialize;
export const takeCoverage = api.takeCoverage;
export const stopCoverage = api.stopCoverage;
export const Serializer = api.Serializer;
export const Deserializer = api.Deserializer;
export const DefaultSerializer = api.DefaultSerializer;
export const DefaultDeserializer = api.DefaultDeserializer;
export const GCProfiler = api.GCProfiler;
export const promiseHooks = api.promiseHooks;
export const startupSnapshot = api.startupSnapshot;
export default api;
