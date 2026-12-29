import { groupBy, pipe, camelCase, addDays, nanoid, LRUCache, curry, flatten, memoizeLRU, deferred, withTimeout } from '../index.mjs';

const users = [
  { name: 'Ada', team: 'core' },
  { name: 'Grace', team: 'core' },
  { name: 'Linus', team: 'systems' }
];

console.log([...groupBy(users, x => x.team)]);
console.log(pipe(x => x.trim(), camelCase)('hello cross js'));
console.log(addDays(new Date('2026-12-29T00:00:00Z'), 1).toISOString());
console.log(nanoid());

const cache = new LRUCache(2);
cache.set('a', 1).set('b', 2);
cache.get('a');
cache.set('c', 3); // evicts b
console.log([...cache.entries()]);

const add3 = curry((a, b, c) => a + b + c);
console.log(add3(1)(2)(3));
console.log(flatten([1, [2, [3]]]));

const memoized = memoizeLRU(value => value * value, 64);
console.log(memoized(12), memoized(12));

const completion = deferred();
completion.resolve('ready');
console.log(await withTimeout(completion.promise, 100));
