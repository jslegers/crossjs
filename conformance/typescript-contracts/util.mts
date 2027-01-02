import {
  NDArray, NDArrayNestedArray, TableIndex, Table, Series, TreeMap, TreeSet, when, mapLimit, retry, promiseProps, sleep, flowAsync, debounceAsync, mapValues, mapKeys, mapEntries, invert, get, set, pick, omit,
  parseCSV, readBytes,
  Option, Result, Variant, ByteSpan, BitSet, Range, Slice, Interval,
  checkedAdd, enumerate, zipIterables
} from '../../types/util-root';
import { NumericStorage, Column, TableColumn, canCastNumericDType } from '../../types/util';
import { createProjection, createTransformPipeline, TransformPipelineStepInput, geodeticToGeocentric } from '../../types/util-geodesy';
import { Quadtree, RTree, PackedRTree } from '../../types/util-spatial';
import { PersistentVirtualFS, normalizePath } from '../../types/runtime';
import { loadUtilModule, loadUtils } from '../../types/util-lazy';

const array: NDArray = NDArray.from([1, 2, 3, 4], [2, 2], { dtype: 'float32' });
const reversedArray: NDArray = array.reverse(1);
const nestedArray: NDArrayNestedArray = array.toArray();
const transposed: NDArray = array.transpose();
const gathered: NDArray = array.take([0, 1], 0);
const storage: NumericStorage = NumericStorage.allocate(4, { dtype: 'float32', ownership: 'shared', readonly: true });
const readonlyStorage: NumericStorage = NumericStorage.from(storage, { copy: true, readonly: true });
const transfer = readonlyStorage.toTransferable();
const transferReadonly: boolean = transfer.descriptor.readonly;
const transferred: NumericStorage = NumericStorage.fromTransferable({
  ...transfer.descriptor,
  readonly: true
});
const column: Column = Column.from([1, null, undefined], { dtype: 'float32', name: 'value' });
const index = new TableIndex(['a', 'a', 'b']);
const series = Series.from<number>([1, 2, 3], { index });
const aligned: Series<number> = series.add(Series.from<number>([10], { index: ['a'] }));
const explicitlyTypedArithmetic: Series<number> = series.add(1, { dtype: 'float32' });
const exactSeries = Series.from<bigint>([1n, 2n, null], { dtype: 'bigint' });
const exactSum: Series<bigint> = exactSeries.add(1n);
const exactQuotient: Series<bigint> = exactSeries.divide(2n);
const exactAligned: Series<bigint> = exactSeries.add(Series.from<bigint>([3n], { dtype: 'bigint' }));
// @ts-expect-error BigInt Series arithmetic requires BigInt operands.
exactSeries.add(1);
// @ts-expect-error Number Series arithmetic does not accept BigInt operands.
series.add(1n);
// @ts-expect-error BigInt and number Series operands throw for non-missing values.
exactSeries.add(series);
// @ts-expect-error Number and BigInt Series operands throw for non-missing values.
series.subtract(exactSeries);
const textSeries = Series.from<string>(['6', '8']);
const textConcat: Series<unknown> = textSeries.add(Series.from<string>(['2', '4']));
const textDifference: Series<unknown> = textSeries.subtract(Series.from<string>(['2', '4']));
const textScalar: Series<unknown> = textSeries.add(1);
const textBigIntConcat: Series<unknown> = textSeries.add(1n);
// @ts-expect-error String subtraction with a BigInt scalar throws at runtime.
textSeries.subtract(1n);
const mixedSeries = Series.from<unknown>([1, 'x']);
const mixedResult: Series<unknown> = mixedSeries.add(Series.from<unknown>([2, 'y']));
void [textConcat, textDifference, textScalar, textBigIntConcat, mixedResult];
const table = Table.fromColumns({ value: column }, { index });
const selected: Table = table.loc('a');
const heterogeneous = Table.fromRows([
  { label: 'alpha', enabled: true, exact: 9007199254740993n, when: new Date(0) },
  { label: 'beta', enabled: false, exact: 9007199254740995n, when: new Date(1) }
], { dtypes: { label: 'string', enabled: 'boolean', exact: 'bigint', when: 'date' } });
const labelColumn: TableColumn = heterogeneous.column('label');
const labelValue: unknown = labelColumn.get(0);
const booleanValue: unknown = heterogeneous.get(0, 'enabled');
const exactValue: unknown = heterogeneous.row(0).exact;
const heterogeneousRows: Array<Record<string, unknown>> = heterogeneous.toRows();
const slicedLabels: TableColumn = labelColumn.slice(0, 1);
const castAllowed: boolean = canCastNumericDType('int32', 'float32', 'safe');
const rows = parseCSV<{ value: string }>('value\n1');
const bytes: Promise<Uint8Array> = readBytes(new Uint8Array([1, 2]));
const projected = createProjection({ method: 'equirectangular' });
const pipeline = createTransformPipeline([projected]);
const pipelineStepResult: number[] = pipeline.steps[0].forward([1, 2]);
const xyz: [number, number, number] = geodeticToGeocentric([0, 0, 0]);
const quad = new Quadtree<number>([0, 0, 10, 10]);
const tree = new RTree<number>();
const packed = new PackedRTree<number>([]);
const packedNearest = packed.kNearest(0, 0, 3);
const fs: Promise<PersistentVirtualFS> = PersistentVirtualFS.open();
const normalized: string = normalizePath('/a/../b');

// Public contracts intentionally reject invalid dtype, ownership and index types.
// @ts-expect-error unsupported numeric dtype
NDArray.zeros([2], { dtype: 'float128' });
// @ts-expect-error unsupported storage ownership
NumericStorage.allocate(2, { ownership: 'unowned' });
// @ts-expect-error arithmetic index labels must be declared label types
new TableIndex([Symbol('not-a-supported-index-label')]);

const maybe: Option<number> = Option.some(3);
const checked: Result<number, RangeError> = checkedAdd(1, 2, 'int8');
const tagged: Variant<'point', number> = Variant.of('point', 2);
const span: ByteSpan = ByteSpan.from(new Uint8Array([1, 2]));
const bits: BitSet = BitSet.allocate(3).set(1);
const range: Range = new Range(0, 3);
const slice = new Slice(null, null, -1).normalize(3);
const interval: Interval = new Interval(0, 1, { closed: 'left' });
const indexed: IterableIterator<[number, string]> = enumerate(['x']);
const zipped: IterableIterator<[number, string]> = zipIterables([1], ['x']);
void [maybe, checked, tagged, span, bits, range, slice, interval, indexed, zipped, reversedArray, nestedArray, transposed, gathered, storage, readonlyStorage, transfer, transferReadonly, transferred, aligned, selected, labelColumn, labelValue, booleanValue, exactValue, heterogeneousRows, slicedLabels, heterogeneous, castAllowed, rows, bytes, projected, pipelineStepResult, xyz, quad, tree, packed, packedNearest, fs, normalized];

const numericTreeMap = new TreeMap<number, string>();
numericTreeMap.set(1, 'one');
const comparableTreeSet = new TreeSet<Date>([new Date(0)]);
const objectKeyComparator = (a: { key: number }, b: { key: number }) => a.key - b.key;
const objectTreeMap = new TreeMap<{ key: number }, string>(objectKeyComparator);
const objectTreeSet = new TreeSet<{ key: number }>([{ key: 1 }], objectKeyComparator);
// @ts-expect-error object keys require an explicit comparator
new TreeMap<{ key: number }, string>();
// @ts-expect-error object values require an explicit comparator
new TreeSet<{ key: number }>([{ key: 1 }]);
const inferredWhen: Promise<number> = when(Promise.resolve(1), value => value + 1);
const recoveredWhen: Promise<number | string> = when(Promise.resolve(1), value => value + 1, () => 'fallback');
const rejectOnlyWhen: Promise<number | string> = when(Promise.resolve(1), undefined, () => 'fallback');
const awaitedLimitedMap: Promise<string[]> = mapLimit([1, 2], 2, async value => String(value));
declare const customThenable: PromiseLike<string>;
const awaitedThenableMap: Promise<string[]> = mapLimit([1, 2], 2, () => customThenable);
const retriedThenable: Promise<string> = retry(() => customThenable);
void [numericTreeMap, comparableTreeSet, objectTreeMap, objectTreeSet, inferredWhen, recoveredWhen, rejectOnlyWhen, awaitedLimitedMap, awaitedThenableMap, retriedThenable];

const asyncProps = promiseProps({ count: Promise.resolve(2), label: 'ready' });
asyncProps.then(result => {
  const maybeCount: number | undefined = result.count;
  const maybeLabel: string | undefined = result.label;
  void [maybeCount, maybeLabel];
});
const delayed: Promise<void> = sleep(0);
const asyncPipeline = flowAsync((value: number) => value + 1, async (value: number) => value * 2);
const asyncPipelineResult: number | Promise<number> = asyncPipeline(2);
const debouncedAsync = debounceAsync(async (value: number) => value + 1, 5);
const debouncedResult: Promise<number> = debouncedAsync(1);
void [delayed, asyncPipelineResult, debouncedResult];

const mappedValues = mapValues({ a: 1 }, value => String(value));
const maybeMappedValue: string | undefined = mappedValues.a;
// @ts-expect-error mapValues only guarantees enumerable source keys when present
const definiteMappedValue: string = mappedValues.a;
const mappedKeys = mapKeys({ a: 1 }, (_value, key) => `key-${String(key)}`);
const maybeMappedKeyValue: number | undefined = mappedKeys['key-a'];
// @ts-expect-error generated mapKeys entries are not guaranteed for arbitrary keys
const definiteMappedKeyValue: number = mappedKeys['missing'];
const mappedEntries = mapEntries({ a: 1 }, ([key, value]) => [key, value] as const);
const maybeMappedEntry: number | undefined = mappedEntries.a;
// @ts-expect-error mapEntries only creates keys returned by the callback
const definiteMappedEntry: number = mappedEntries.missing;
const inverted = invert({ a: 'alpha' });
const maybeInverted: string | undefined = inverted.alpha;
// @ts-expect-error invert only creates keys from input values
const definiteInverted: string = inverted.missing;
void [mappedValues, maybeMappedValue, definiteMappedValue, mappedKeys, maybeMappedKeyValue, definiteMappedKeyValue, mappedEntries, maybeMappedEntry, definiteMappedEntry, inverted, maybeInverted, definiteInverted];

const dynamicGet: unknown = get({ a: 'value' }, 'a');
// @ts-expect-error dynamic property lookup is unknown without a schema
const unsafeGet: number = get({ a: 'value' }, 'a');
const safeSet: { a: number } = set({ a: 1 }, 'a', 2);
const unsafeSet: unknown = set({ a: 1 }, 'a', 'wrong');
const dynamicSet: unknown = set({ a: 1 }, 'nested.path', true);
class ObjectUtilityFixture { own = 1; method() { return 1; } }
const pickedOwn = pick(new ObjectUtilityFixture(), ['own']);
const maybePickedOwn: number | undefined = pickedOwn.own;
// @ts-expect-error pick copies only own properties; inherited methods may be absent
const pickedInheritedMethod: () => number = pick(new ObjectUtilityFixture(), ['method']).method;
const omitted = omit(new ObjectUtilityFixture(), []);
// @ts-expect-error omit copies own enumerable string keys, not prototype methods
const omittedInheritedMethod: () => number = omitted.method;
void [dynamicGet, unsafeGet, safeSet, unsafeSet, dynamicSet, pickedOwn, maybePickedOwn, pickedInheritedMethod, omitted, omittedInheritedMethod];




import { zip as zipArrays, zipToObject, indexOf as arrayIndexOf, lastIndexOf as arrayLastIndexOf, contains as arrayContains, forEach as arrayForEach, Arrays as ArrayUtilities } from '../../types/util-array';
const paired = zipArrays([1, 2] as const, new Set(['a', 'b'] as const));
const pairedNumber: 1 | 2 = paired[0][0];
const pairedLetter: 'a' | 'b' = paired[0][1];
const partialLookup = zipToObject(['first', 'second'] as const, [10, 20] as const);
const maybeLookupValue: 10 | 20 | undefined = partialLookup.first;
const generatedLookup = zipToObject(['first', 'second'] as const, (key, index) => key.length + index);
const generatedLookupValue: number = generatedLookup.first;
const scalarLookup = zipToObject(['first'] as const, 42);
const scalarLookupValue: number = scalarLookup.first;
const arrayLike: ArrayLike<string> = { 0: 'a', 1: 'b', length: 2 };
const arrayLikeIndex: number = arrayIndexOf(arrayLike, 'b');
const arrayLikeLastIndex: number = arrayLastIndexOf(arrayLike, 'a');
const arrayLikeContains: boolean = arrayContains(arrayLike, 'a');
const sameArrayLike: ArrayLike<string> = arrayForEach(arrayLike, (value, index, source) => {
  const item: string = value;
  const length: number = source.length;
  void [item, index, length];
});
const sortedRange = [3, 1, 2];
ArrayUtilities.sort(sortedRange, 0, (x, y) => x - y);
ArrayUtilities.sort(sortedRange, 0, 2, (x, y) => x - y);
// @ts-expect-error object keys are not valid JavaScript property keys
zipToObject([{}], 1);
void [pairedNumber, pairedLetter, maybeLookupValue, generatedLookupValue, scalarLookupValue, arrayLikeIndex, arrayLikeLastIndex, arrayLikeContains, sameArrayLike];

const customPipelineStep: TransformPipelineStepInput = {
  name: 'custom',
  forward: coordinate => coordinate.map(value => value + 1),
  inverse: coordinate => coordinate.map(value => value - 1)
};
const customPipeline = createTransformPipeline([customPipelineStep]);
// @ts-expect-error transform pipelines require at least one step
createTransformPipeline([]);
// @ts-expect-error each step must supply forward/project and inverse/unproject functions
createTransformPipeline([{ name: 'incomplete' }]);
void customPipeline;

import { sortXY as sortIterableXY } from '../../types/util-array';
const sortedIterableXY = sortIterableXY({ x: new Set([2, 1]), y: new Set(['b', 'a']) });
const sortedIterableX: number[] = sortedIterableXY.x;
const sortedIterableY: string[] = sortedIterableXY.y;
void [sortedIterableX, sortedIterableY];

async function verifyUnknownDynamicModuleExports() {
  const loaded = await loadUtilModule('array');
  const exportedValue: unknown = loaded.default;
  // @ts-expect-error Dynamic module exports are unknown until narrowed.
  loaded.default();
  const allLoaded: Record<string, unknown> = await loadUtils();
  return [exportedValue, allLoaded];
}
void verifyUnknownDynamicModuleExports;
