'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function test() { throw unavailable('node:test'); }
function it() { throw unavailable('node:test.it'); }
function describe() { throw unavailable('node:test.describe'); }
function suite() { throw unavailable('node:test.suite'); }
function before() { throw unavailable('node:test.before'); }
function after() { throw unavailable('node:test.after'); }
function beforeEach() { throw unavailable('node:test.beforeEach'); }
function afterEach() { throw unavailable('node:test.afterEach'); }
function mock() { throw unavailable('node:test.mock'); }
function run() { throw unavailable('node:test.run'); }
function todo() { throw unavailable('node:test.todo'); }
function skip() { throw unavailable('node:test.skip'); }
function only() { throw unavailable('node:test.only'); }
function snapshot() { throw unavailable('node:test.snapshot'); }
function assert() { throw unavailable('node:test.assert'); }
module.exports = Object.assign(test, { test, it, describe, suite, before, after, beforeEach, afterEach, mock, run, todo, skip, only, snapshot, assert });
