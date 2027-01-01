import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as esmDate from '../../src/util/date.mjs';
import * as esmString from '../../src/util/string.mjs';
import * as esmAsync from '../../src/util/async.mjs';

const require = createRequire(import.meta.url);
const builds = {
  cjs: [require('../../src/util/date.cjs'), require('../../src/util/string.cjs'), require('../../src/util/async.cjs')],
  esm: [esmDate, esmString, esmAsync]
};

for (const [name, [date, string, asyncUtil]] of Object.entries(builds)) {
  test(`${name}: parseISO rejects impossible calendar days`, () => {
    for (const value of ['2027-02-29', '2027-02-30', '2027-04-31T10:00:00Z', '1900-02-29']) {
      assert.throws(() => date.parseISO(value), RangeError, value);
    }
    for (const value of ['2028-02-29', '2000-02-29', '2027-12-31T23:59:59Z', '+002028-02-29']) {
      assert.doesNotThrow(() => date.parseISO(value), value);
    }
  });

  test(`${name}: words splits acronyms and keeps plurals whole`, () => {
    assert.equal(string.kebabCase('HTTPServer'), 'http-server');
    assert.equal(string.snakeCase('parseXMLDocument'), 'parse_xml_document');
    assert.equal(string.kebabCase('userIDs'), 'user-ids');
    assert.equal(string.kebabCase('APIsList'), 'apis-list');
    assert.equal(string.kebabCase('helloWorld'), 'hello-world');
  });

  test(`${name}: mapLimit starts no new work after a rejection`, async () => {
    const started = [];
    await assert.rejects(asyncUtil.mapLimit([1, 2, 3, 4, 5, 6], 2, async value => {
      started.push(value);
      await asyncUtil.sleep(value === 1 ? 1 : 5);
      if (value === 1) throw new Error('boom');
    }), /boom/);
    await asyncUtil.sleep(30);
    assert.deepEqual(started, [1, 2]);
  });
}
