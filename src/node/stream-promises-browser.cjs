
/** Explicitly unavailable Node stream promise helpers for browser and worker runtimes. */
'use strict';
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
module.exports = { finished: unsupported('finished'), pipeline: unsupported('pipeline') };
'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function finished() { throw unavailable('stream-promises.finished'); }
function pipeline() { throw unavailable('stream-promises.pipeline'); }
module.exports = { finished, pipeline };
