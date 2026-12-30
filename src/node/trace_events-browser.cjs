'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function createTracing() { throw unavailable('trace_events.createTracing'); }
function getEnabledCategories() { throw unavailable('trace_events.getEnabledCategories'); }
module.exports = { createTracing, getEnabledCategories };
