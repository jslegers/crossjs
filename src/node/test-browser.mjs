function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
export function test() { throw unavailable('test.test'); }
export function it() { throw unavailable('test.it'); }
export function describe() { throw unavailable('test.describe'); }
export function suite() { throw unavailable('test.suite'); }
export function before() { throw unavailable('test.before'); }
export function after() { throw unavailable('test.after'); }
export function beforeEach() { throw unavailable('test.beforeEach'); }
export function afterEach() { throw unavailable('test.afterEach'); }
export function mock() { throw unavailable('test.mock'); }
export function run() { throw unavailable('test.run'); }
export function todo() { throw unavailable('test.todo'); }
export function skip() { throw unavailable('test.skip'); }
export function only() { throw unavailable('test.only'); }
export function snapshot() { throw unavailable('test.snapshot'); }
export function assert() { throw unavailable('test.assert'); }
const api = { test, it, describe, suite, before, after, beforeEach, afterEach, mock, run, todo, skip, only, snapshot, assert };
export default test;
