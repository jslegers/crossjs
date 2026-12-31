import { NDArray } from '../nd-array.mjs';

const matrix = NDArray.from([1, 2, 3, 4, 5, 6], [2, 3]);
const rowOffsets = NDArray.from([10, 20, 30], [3]);

console.log('Broadcast addition:', matrix.add(rowOffsets).toArray());
console.log('Mean:', matrix.mean());
console.log('Transposed values doubled:', matrix.transpose().map(value => value * 2).toArray());
