import { List } from 'crossjs/util/bigeasy';

// Destructible's linked list is also available as a standalone building block.
const pending = new List();
pending.push({ id: 'first' });
pending.push({ id: 'second' });

console.log('pending:', pending.slice());
console.log('next:', pending.shift());
console.log('remaining:', [...pending]);
