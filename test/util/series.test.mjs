import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { Series } from '../../src/util/series.mjs';
import { Series as PackageSeries } from 'crossjs/util/series';
import { Series as RootSeries } from 'crossjs/util';
import { TableIndex } from '../../src/util/table.mjs';
import * as utilNamespace from '../../src/util/index.mjs';
import * as browserUtilNamespace from '../../src/util/index-browser.mjs';

const require = createRequire(import.meta.url);
const { Series: CjsSeries } = require('../../src/util/series.cjs');
const { Series: PackageCjsSeries } = require('crossjs/util/series');
const commonjsUtil = require('../../src/util/index.cjs');
const { Column: commonjsColumn } = require('../../src/util/column.cjs');

test('Series arithmetic interoperates across ESM and CommonJS module copies', () => {
  const esm = new Series([1, 2], { index: ['a', 'b'], dtype: 'float64' });
  const cjs = new CjsSeries([10, 20], { index: ['a', 'b'], dtype: 'float64' });
  assert.deepEqual(esm.add(cjs).toArray(), [11, 22]);
  assert.deepEqual(cjs.add(esm).toArray(), [11, 22]);
  assert.equal(esm.index.equals(cjs.index), true);

  const cjsColumn = commonjsColumn.from([4, 5], { name: 'score' });
  const fromForeignColumn = new Series(cjsColumn, { index: ['a', 'b'] });
  assert.deepEqual(fromForeignColumn.toArray(), [4, 5]);
});

test('Series is exported consistently from ESM, browser and CommonJS utility namespaces', () => {
  assert.equal(PackageSeries, Series);
  assert.equal(RootSeries, Series);
  assert.equal(PackageCjsSeries, CjsSeries);
  assert.equal(utilNamespace.Series, Series);
  assert.equal(browserUtilNamespace.Series, Series);
  assert.equal(commonjsUtil.Series, CjsSeries);
});

for (const [label, SeriesClass] of [['ESM', Series], ['CommonJS', CjsSeries]]) {
  test(label + ': Series composes nullable columns and labelled indexes', () => {
    const series = new SeriesClass([10, null, NaN, 40], {
      name: 'score', index: ['a', 'b', 'c', 'd'], dtype: 'float32'
    });
    assert.equal(series.name, 'score');
    assert.equal(series.dtype, 'float32');
    assert.equal(series.length, 4);
    assert.equal(series.nullCount, 1);
    assert.equal(series.loc('a'), 10);
    assert.equal(series.iloc(1), null);
    assert.ok(Number.isNaN(series.loc('c')));
    assert.deepEqual(series.index.toArray(), ['a', 'b', 'c', 'd']);
  });

  test(label + ': Series selection preserves labels and supports duplicate label lookup', () => {
    const series = new SeriesClass([2, 4, 6, 8], { index: ['x', 'y', 'x', 'z'] });
    assert.deepEqual(series.positionsOf('x'), [0, 2]);
    assert.deepEqual(series.loc('x').toArray(), [2, 6]);
    assert.throws(() => series.at('x'), /exactly one/);
    assert.equal(series.at('z'), 8);
    assert.deepEqual(series.filter(value => value > 4).index.toArray(), ['x', 'z']);
    assert.deepEqual(series.slice(1, 4, 2).toArray(), [4, 8]);
    assert.deepEqual(series.take([3, 0]).index.toArray(), ['z', 'x']);
  });

  test(label + ': Series arithmetic aligns unique indexes and preserves null/missing distinctions', () => {
    const left = new SeriesClass([1, null, 3], { index: ['a', 'b', 'c'], dtype: 'float32' });
    const right = new SeriesClass([10, 30, 40], { index: ['a', 'c', 'd'], dtype: 'float32' });
    const result = left.add(right);
    assert.deepEqual(result.index.toArray(), ['a', 'b', 'c', 'd']);
    assert.deepEqual(result.toArray().map(value => value === undefined ? 'missing' : value), [11, 'missing', 33, 'missing']);
    assert.equal(result.nullCount, 0);
    assert.equal(result.missingCount, 2);
    const alignedNull = left.add(new SeriesClass([5, 6, 7], { index: ['a', 'b', 'c'], dtype: 'float32' }));
    assert.deepEqual(alignedNull.toArray(), [6, null, 10]);
    assert.equal(alignedNull.nullCount, 1);
    const duplicateAligned = new SeriesClass([1, 2], { index: ['x', 'x'] }).add(new SeriesClass([3], { index: ['x'] }));
    assert.deepEqual(duplicateAligned.index.toArray(), ['x', 'x']);
    assert.deepEqual(duplicateAligned.toArray(), [4, 5]);
  });

  test(label + ': Series supports primitive string and missing values', () => {
    const series = new SeriesClass(['alpha', null, undefined], { index: ['a', 'b', 'c'] });
    assert.deepEqual(series.toArray(), ['alpha', null, undefined]);
    assert.equal(series.nullCount, 1);
    assert.equal(series.missingCount, 1);
    assert.deepEqual(series.map(value => typeof value === 'string' ? value.toUpperCase() : value).toArray(), ['ALPHA', null, undefined]);
  });

  test(label + ': Series arithmetic gives missing precedence over null', () => {
    const left = new SeriesClass([null, undefined, NaN], { index: ['a', 'b', 'c'], dtype: 'float64' });
    const right = new SeriesClass([undefined, null, 1], { index: ['a', 'b', 'c'], dtype: 'float64' });
    const result = left.add(right);
    assert.deepEqual(result.toArray().slice(0, 2), [undefined, undefined]);
    assert.ok(Number.isNaN(result.getAt(2)));
    assert.equal(result.nullCount, 0);
    assert.equal(result.missingCount, 2);
  });

  test(label + ': Series JSON round-trip preserves null, missing, NaN and infinities', () => {
    const source = new SeriesClass([null, undefined, NaN, Infinity, -Infinity], {
      name: 'states', index: ['null', 'missing', 'nan', 'positive', 'negative'], dtype: 'float64'
    });
    const restored = SeriesClass.fromJSON(JSON.parse(JSON.stringify(source.toJSON())));
    assert.equal(restored.nullCount, 1);
    assert.equal(restored.missingCount, 1);
    assert.deepEqual(restored.toArray().slice(0, 2), [null, undefined]);
    assert.ok(Number.isNaN(restored.getAt(2)));
    assert.equal(restored.getAt(3), Infinity);
    assert.equal(restored.getAt(4), -Infinity);
  });

  test(label + ': Series BigInt arithmetic preserves exact values and dtype', () => {
    const exact = new SeriesClass([9007199254740993n, null, -7n], {
      index: ['large', 'null', 'negative'], dtype: 'bigint'
    });
    const sum = exact.add(2n);
    assert.deepEqual(sum.toArray(), [9007199254740995n, null, -5n]);
    assert.equal(sum.dtype, 'bigint');
    const difference = exact.subtract(2n);
    assert.deepEqual(difference.toArray(), [9007199254740991n, null, -9n]);
    assert.equal(difference.dtype, 'bigint');
    const product = exact.multiply(2n);
    assert.deepEqual(product.toArray(), [18014398509481986n, null, -14n]);
    assert.equal(product.dtype, 'bigint');
    const quotient = exact.divide(2n);
    assert.deepEqual(quotient.toArray(), [4503599627370496n, null, -3n]);
    assert.equal(quotient.dtype, 'bigint');
    const aligned = exact.add(new SeriesClass([1n, null, 3n], {
      index: exact.index, dtype: 'bigint'
    }));
    assert.deepEqual(aligned.toArray(), [9007199254740994n, null, -4n]);
    assert.equal(aligned.dtype, 'bigint');
    const empty = new SeriesClass([null, undefined], { dtype: 'bigint' }).add(1n);
    assert.equal(empty.dtype, 'bigint');
  });

  test(label + ': Series scalar arithmetic and JSON round-trip retain schema', () => {
    const series = new SeriesClass([1, null, 3], { name: 'n', index: ['i', 'j', 'k'], dtype: 'int32' });
    assert.deepEqual(series.multiply(2).toArray(), [2, null, 6]);
    const explicitlyTyped = series.add(1, { dtype: 'float32' });
    assert.equal(explicitlyTyped.dtype, 'float32');
    assert.deepEqual(explicitlyTyped.toArray(), [2, null, 4]);
    assert.deepEqual(new SeriesClass([1, 2], { dtype: 'int32' }).divide(2).toArray(), [0.5, 1]);
    assert.equal(new SeriesClass([1, 2], { dtype: 'int32' }).divide(2).dtype, 'float64');
    const restored = SeriesClass.fromJSON(series.toJSON());
    assert.deepEqual(restored.toArray(), series.toArray());
    assert.equal(restored.name, 'n');
    assert.deepEqual(restored.index.toArray(), ['i', 'j', 'k']);
  });

  test(label + ': Series arithmetic records string coercion, heterogeneous results and dtype inference', () => {
    const strings = new SeriesClass(['6', '8'], { index: ['a', 'b'] });
    const stringPeer = new SeriesClass(['2', '4'], { index: ['a', 'b'] });
    const concatenated = strings.add(stringPeer);
    assert.deepEqual(concatenated.toArray(), ['62', '84']);
    assert.equal(concatenated.dtype, 'string');

    const differences = strings.subtract(stringPeer);
    assert.deepEqual(differences.toArray(), [4, 4]);
    assert.equal(differences.dtype, 'float64');
    const products = strings.multiply(stringPeer);
    assert.deepEqual(products.toArray(), [12, 32]);
    assert.equal(products.dtype, 'float64');
    const quotients = strings.divide(stringPeer);
    assert.deepEqual(quotients.toArray(), [3, 2]);
    assert.equal(quotients.dtype, 'float64');

    assert.deepEqual(strings.add(1).toArray(), ['61', '81']);
    assert.equal(strings.add(1).dtype, 'string');
    assert.deepEqual(strings.subtract(1).toArray(), [5, 7]);
    assert.equal(strings.subtract(1).dtype, 'float64');
    assert.throws(() => strings.add('1'), /numeric scalar or Series/);

    const heterogeneous = new SeriesClass([1, 'x'], { index: ['a', 'b'] });
    const heterogeneousPeer = new SeriesClass([2, 'y'], { index: ['a', 'b'] });
    const heterogeneousSum = heterogeneous.add(heterogeneousPeer);
    assert.deepEqual(heterogeneousSum.toArray(), [3, 'xy']);
    assert.equal(heterogeneousSum.dtype, 'mixed');
    const heterogeneousDifference = heterogeneous.subtract(heterogeneousPeer);
    assert.equal(heterogeneousDifference.getAt(0), -1);
    assert.ok(Number.isNaN(heterogeneousDifference.getAt(1)));
    assert.equal(heterogeneousDifference.dtype, 'float64');
  });

  test(label + ': Series arithmetic exposes JavaScript BigInt mixing and division failures', () => {
    const exact = new SeriesClass([7n, -7n], { dtype: 'bigint' });
    assert.deepEqual(exact.divide(2n).toArray(), [3n, -3n]);
    assert.equal(exact.divide(2n).dtype, 'bigint');
    assert.throws(() => exact.add(1), TypeError);
    assert.throws(() => exact.subtract(1), TypeError);
    assert.throws(() => exact.multiply(1), TypeError);
    assert.throws(() => exact.divide(1), TypeError);
    assert.throws(() => exact.divide(0n), RangeError);

    const numeric = new SeriesClass([1, 2], { dtype: 'int32' });
    assert.throws(() => numeric.add(new SeriesClass([1n, 2n], { dtype: 'bigint' })), TypeError);
    assert.throws(() => exact.add(numeric), TypeError);
    const strings = new SeriesClass(['5'], { dtype: 'string' });
    assert.deepEqual(strings.add(2n).toArray(), ['52']);
    assert.throws(() => strings.subtract(2n), TypeError);
  });
}


const pandasAlignmentFixtures = JSON.parse(readFileSync(
  new URL('../../conformance/pandas-series-alignment/reference-fixtures.json', import.meta.url),
  'utf8'
));

for (const [label, SeriesClass] of [['ESM', Series], ['CommonJS', CjsSeries]]) {
  test(label + ': duplicate-index arithmetic matches independent pandas fixtures', () => {
    for (const fixture of pandasAlignmentFixtures.cases) {
      const left = new SeriesClass(fixture.left.values, { index: fixture.left.index });
      const right = new SeriesClass(fixture.right.values, { index: fixture.right.index });
      const result = left.add(right);
      const expected = fixture.expected.values.map(value =>
        value && value.missing === true ? undefined : value
      );
      assert.deepEqual(result.index.toArray(), fixture.expected.index, fixture.name + ': index');
      assert.deepEqual(result.toArray(), expected, fixture.name + ': values');
    }
  });
}
