'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function test() { throw unavailable('test.test'); }
function it() { throw unavailable('test.it'); }
function describe() { throw unavailable('test.describe'); }
function suite() { throw unavailable('test.suite'); }
function before() { throw unavailable('test.before'); }
function after() { throw unavailable('test.after'); }
function beforeEach() { throw unavailable('test.beforeEach'); }
function afterEach() { throw unavailable('test.afterEach'); }
function mock() { throw unavailable('test.mock'); }
function run() { throw unavailable('test.run'); }
function todo() { throw unavailable('test.todo'); }
function skip() { throw unavailable('test.skip'); }
function only() { throw unavailable('test.only'); }
function snapshot() { throw unavailable('test.snapshot'); }
function assert() { throw unavailable('test.assert'); }
module.exports = Object.assign(test, { it, describe, suite, before, after, beforeEach, afterEach, mock, run, todo, skip, only, snapshot, assert });
