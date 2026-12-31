import test from 'node:test';
import assert from 'node:assert/strict';
import { detectDelimiter, parseCSV, stringifyCSV, saveCSV, loadCSV } from '../../src/util/io/index.mjs';

test('delimiter detection ignores delimiters inside quoted fields', () => {
  assert.equal(detectDelimiter('name;note\nAda;"a,b;c"'), ';');
  assert.equal(detectDelimiter('a|b|c', [',', '|']), '|');
  assert.equal(detectDelimiter('\"a,b\";c;d'), ';');
  assert.equal(detectDelimiter('one,two,three'), ',');
});

test('CSV parser handles headers, rows, quotes, and embedded newlines', () => {
  const input = 'name,notes,count,active\r\nAda,"likes, ""math""",3,true\r\nGrace,"line one\nline two",4,false\r\n';
  assert.deepEqual(parseCSV(input), [
    { name: 'Ada', notes: 'likes, "math"', count: '3', active: 'true' },
    { name: 'Grace', notes: 'line one\nline two', count: '4', active: 'false' }
  ]);
  assert.deepEqual(parseCSV('a|b\n1|2', { delimiter: '|', headers: false }), [
    ['a', 'b'], ['1', '2']
  ]);
  assert.deepEqual(parseCSV('a;b\n1;2', { delimiter: 'auto' }), [{ a: '1', b: '2' }]);
  assert.deepEqual(parseCSV('\uFEFFname;age\n Ada ; 3 \n# ignored\n', {
    delimiter: ';', trim: true, comment: '#'
  }), [{ name: 'Ada', age: '3' }]);
});

test('CSV parser supports dynamic typing, empty lines, and custom quote characters', () => {
  assert.deepEqual(parseCSV('name,count,active,empty\nAda,3,true,\nGrace,-2.5,false,null', {
    dynamicTyping: true
  }), [
    { name: 'Ada', count: 3, active: true, empty: '' },
    { name: 'Grace', count: -2.5, active: false, empty: null }
  ]);
  assert.deepEqual(parseCSV('a,b\n1,2\n\n', { skipEmptyLines: true }), [{ a: '1', b: '2' }]);
  assert.deepEqual(parseCSV('a,b\n1', { skipEmptyLines: false }), [{ a: '1', b: '' }]);
  assert.deepEqual(parseCSV("a,b\n'one,two',three", { quote: "'" }), [{ a: 'one,two', b: 'three' }]);
  assert.deepEqual(parseCSV(''), []);
  assert.throws(() => parseCSV('a,"unfinished'), SyntaxError);
  assert.throws(() => parseCSV('a,b', { delimiter: '' }), TypeError);
  assert.throws(() => parseCSV('a,b', { quote: 'xx' }), TypeError);
});

test('CSV serializer quotes special fields and preserves row values as text', () => {
  const rows = [
    { name: 'Ada, Lovelace', note: 'said "hello"', score: 3 },
    { name: 'Grace', note: 'two\nlines', score: 4 }
  ];
  const csv = stringifyCSV(rows);
  assert.deepEqual(parseCSV(csv), [
    { name: 'Ada, Lovelace', note: 'said "hello"', score: '3' },
    { name: 'Grace', note: 'two\nlines', score: '4' }
  ]);
  assert.equal(stringifyCSV([[1, 2], [3, 4]], { headers: false, delimiter: ';', newline: '\r\n' }),
    '1;2\r\n3;4');
  assert.equal(stringifyCSV([{ value: new Date('2020-01-01T00:00:00.000Z') }]),
    'value\n2020-01-01T00:00:00.000Z');
  assert.equal(stringifyCSV([{ value: null }], { nullValue: 'NULL' }), 'value\nNULL');
  assert.equal(stringifyCSV([{ value: '=SUM(A1:A2)' }], { formulaEscape: true }), "value\n'=SUM(A1:A2)");
  assert.equal(stringifyCSV([{ b: 2, a: 1 }], { columns: ['a', 'b', 'missing'] }),
    'a,b,missing\n1,2,');
  assert.equal(stringifyCSV([], {}), '');
  assert.throws(() => stringifyCSV({}, {}), TypeError);
  assert.throws(() => stringifyCSV([], { delimiter: '' }), TypeError);
  assert.throws(() => stringifyCSV([], { quote: '' }), TypeError);
});

test('CSV byte helpers round-trip through the public load and save functions', async () => {
  const input = [{ id: 1, label: 'first' }, { id: 2, label: 'second' }];
  const bytes = saveCSV(input);
  assert.ok(bytes instanceof Uint8Array);
  assert.deepEqual(await loadCSV(bytes), [
    { id: '1', label: 'first' }, { id: '2', label: 'second' }
  ]);
});
