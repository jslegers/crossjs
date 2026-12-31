import { avenue } from 'crossjs/util/bigeasy';

// A Queue only retains entries while at least one consumer is attached.
// The async iterator provides a convenient consumer for streaming work.
const queue = new avenue.Queue();
const shifter = queue.shifter();
const received = [];

const consumer = (async () => {
  for await (const entry of shifter) {
    received.push(entry);
  }
})();

await queue.push({ type: 'created', id: 1 });
await queue.push({ type: 'updated', id: 1 });

// A null entry closes the stream and lets the async iterator finish.
await queue.push(null);
await consumer;

console.log(received);
