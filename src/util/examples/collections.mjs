import { Arrays } from '../arrays.mjs';
import { ArrayList, HashMap, HashSet, Stack, TreeMap, TreeSet } from '../collections.mjs';

const list = Arrays.asList([3, 1, 2]);
const sorted = list.toArray();
Arrays.sort(sorted, (a, b) => a - b);
const unique = new HashSet(list);
const stack = new Stack(unique);
const ordered = new TreeSet([3, 1, 2]);
const index = new TreeMap();
index.set('items', list.toArray());

console.log({
  list: list.toArray(),
  unique: [...unique],
  stackTop: stack.peek(),
  sorted: ordered.toArray(),
  arraySort: sorted,
  index: [...index]
});
