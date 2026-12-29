import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { parseHttpDate } = require('../../modules/web/src/vendor/undici/lib/util/date.js');

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const longWeekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formats (year, month, day, hour = 8, minute = 9, second = 7) {
  const date = new Date(Date.UTC(year, month, day, hour, minute, second));
  const weekday = date.getUTCDay();
  const dayText = String(day).padStart(2, '0');
  const time = [hour, minute, second].map(value => String(value).padStart(2, '0')).join(':');
  return [
    `${weekdays[weekday]}, ${dayText} ${months[month]} ${year} ${time} GMT`,
    `${weekdays[weekday]} ${months[month]} ${day < 10 ? ' ' : ''}${day} ${time} ${year}`,
    `${longWeekdays[weekday]}, ${dayText}-${months[month]}-${String(year).slice(-2)} ${time} GMT`
  ];
}

test('parseHttpDate accepts IMF-fixdate, asctime and RFC 850 dates for every month', () => {
  for (let month = 0; month < 12; month++) {
    for (const day of [1, 9, 10, 15, 28]) {
      const expected = Date.UTC(2024, month, day, 8, 9, 7);
      for (const value of formats(2024, month, day)) {
        assert.equal(parseHttpDate(value)?.getTime(), expected, value);
      }
    }
  }
});

test('parseHttpDate handles RFC 850 two-digit year boundaries and leap days', () => {
  const cases = [
    ['Sunday, 06-Nov-94 08:49:37 GMT', Date.UTC(1994, 10, 6, 8, 49, 37)],
    ['Saturday, 29-Feb-20 12:34:56 GMT', Date.UTC(2020, 1, 29, 12, 34, 56)],
    ['Saturday, 01-Jan-00 00:00:00 GMT', Date.UTC(2000, 0, 1)],
    ['Wednesday, 01-Jan-69 00:00:00 GMT', Date.UTC(2069, 0, 1)],
    ['Thursday, 01-Jan-70 00:00:00 GMT', Date.UTC(1970, 0, 1)]
  ];

  for (const [value, expected] of cases) {
    assert.equal(parseHttpDate(value)?.getTime(), expected, value);
  }
});

test('parseHttpDate rejects malformed layouts, weekdays, dates and time components', () => {
  const invalid = [
    '',
    'not a date',
    'Sun, 6 Nov 1994 08:49:37 GMT',
    'Xun, 06 Nov 1994 08:49:37 GMT',
    'Sun, 32 Nov 1994 08:49:37 GMT',
    'Sun, 06 Foo 1994 08:49:37 GMT',
    'Sun, 06 Nov 1994 24:49:37 GMT',
    'Sun, 06 Nov 1994 08:60:37 GMT',
    'Sun, 06 Nov 1994 08:49:60 GMT',
    'Sun Nov  0 08:49:37 1994',
    'Sun Nov 32 08:49:37 1994',
    'Sun Foo  6 08:49:37 1994',
    'Sun Nov  6 25:49:37 1994',
    'Sun Nov  6 08:60:37 1994',
    'Sun Nov  6 08:49:60 1994',
    'Sundays, 06-Nov-94 08:49:37 GMT',
    'Sunday, 32-Nov-94 08:49:37 GMT',
    'Sunday, 06-Foo-94 08:49:37 GMT',
    'Sunday, 06-Nov-94 24:49:37 GMT',
    'Sunday, 06-Nov-94 08:60:37 GMT',
    'Sunday, 06-Nov-94 08:49:60 GMT',
    'Monday, 06-Nov-94 08:49:37 GMT',
    'Sunday, 29-Feb-21 08:49:37 GMT'
  ];

  for (const value of invalid) {
    assert.equal(parseHttpDate(value), undefined, value);
  }
});

test('parseHttpDate rejects calendar rollovers and malformed year fields', () => {
  for (const value of [
    'Sun, 29 Feb 2021 08:49:37 GMT',
    'Sun, 06 Nov 19x4 08:49:37 GMT',
    'Sun Nov  6 08:49:37 202x',
    'Sunday, 06-Nov-x4 08:49:37 GMT',
    'Sunday, 31-Apr-24 08:49:37 GMT'
  ]) {
    assert.equal(parseHttpDate(value), undefined, value);
  }
});
