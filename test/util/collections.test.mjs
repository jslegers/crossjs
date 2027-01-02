import '../shared/bytes-object.test.mjs';
import '../shared/collections.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ArrayList, HashMap, HashSet, Stack, TreeMap, TreeSet } from '../../src/util/collections.mjs';

test('ArrayList supports indexed operations, copying and iteration', () => {
  const list = new ArrayList([1, 2]);
  assert.equal(list.add(3), true);
  assert.equal(list.get(1), 2);
  assert.equal(list.set(1, 4), 2);
  assert.equal(list.remove(1), true);
  assert.equal(list.removeAt(0), 4);
  assert.deepEqual([...list], [3]);
  assert.deepEqual(list.toArray(), [3]);
  assert.throws(() => list.get(4), RangeError);
});

test('HashMap and HashSet retain native Map and Set semantics', () => {
  const key = {};
  const map = new HashMap([[key, undefined]]);
  assert.equal(map.has(key), true);
  map.set('x', 1);
  assert.equal(map.get('x'), 1);
  const set = new HashSet([1, 1, 2]);
  assert.deepEqual([...set], [1, 2]);
  assert.equal(set.has(2), true);
});

test('Stack supports LIFO, peek and search from the top', () => {
  const stack = new Stack([1, 2]);
  assert.equal(stack.peek(), 2);
  assert.equal(stack.search(1), 2);
  assert.equal(stack.search(9), -1);
  assert.equal(stack.pop(), 2);
  assert.equal(stack.pop(), 1);
  assert.throws(() => stack.pop(), RangeError);
});

test('TreeMap maintains comparator order and navigational lookups', () => {
  const map = new TreeMap();
  map.set(3, 'c').set(1, 'a').set(2, 'b');
  assert.deepEqual([...map.keys()], [1, 2, 3]);
  assert.equal(map.get(2), 'b');
  assert.equal(map.lowerKey(2), 1);
  assert.equal(map.floorKey(2), 2);
  assert.equal(map.ceilingKey(2.5), 3);
  assert.equal(map.higherKey(2), 3);
  assert.equal(map.delete(2), true);
  assert.deepEqual([...map], [[1, 'a'], [3, 'c']]);
});

test('TreeSet maintains uniqueness and sorted iteration', () => {
  const set = new TreeSet([3, 1, 2, 2]);
  assert.deepEqual([...set], [1, 2, 3]);
  assert.equal(set.has(2), true);
  assert.equal(set.delete(2), true);
  assert.deepEqual(set.toArray(), [1, 3]);
});

test('tree collections accept explicit comparators for object keys', () => {
  const compare = (a, b) => a.rank - b.rank;
  const set = new TreeSet([{ rank: 2 }, { rank: 1 }], compare);
  assert.deepEqual(set.toArray().map(value => value.rank), [1, 2]);
  const map = new TreeMap(compare);
  map.set({ rank: 2 }, 'b').set({ rank: 1 }, 'a');
  assert.deepEqual([...map.values()], ['a', 'b']);
});
