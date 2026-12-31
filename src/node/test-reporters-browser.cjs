'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function dot() { throw unavailable('test/reporters.dot'); }
function junit() { throw unavailable('test/reporters.junit'); }
function spec() { throw unavailable('test/reporters.spec'); }
function tap() { throw unavailable('test/reporters.tap'); }
function lcov() { throw unavailable('test/reporters.lcov'); }
module.exports = { dot, junit, spec, tap, lcov };
