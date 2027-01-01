/**
 * Serialize asynchronous persistence writes and give each flush call a stable
 * barrier over exactly the writes that were queued when it was invoked.
 *
 * @param {(snapshot: string) => Promise<unknown> | unknown} write
 * @returns {{ enqueue(snapshot: string): void, flush(): Promise<void> }}
 */
export function createSerialWriteQueue(write) {
  if (typeof write !== 'function') throw new TypeError('write must be a function');

  let tail = Promise.resolve();
  let sequence = 0;
  let acknowledged = 0;
  let activeFlushes = 0;
  let failures = [];

  const enqueue = snapshot => {
    const writeSequence = ++sequence;
    const operation = tail.then(() => write(snapshot));
    // Keep the chain usable after failure, while retaining only failures that
    // have not yet been acknowledged by a completed flush barrier.
    tail = operation.catch(error => {
      failures.push({ sequence: writeSequence, error });
    });
  };

  const flush = async () => {
    const target = sequence;
    const pending = tail;
    const start = acknowledged;
    activeFlushes += 1;
    try {
      await pending;
      const failure = failures.find(item => item.sequence > start && item.sequence <= target);
      acknowledged = Math.max(acknowledged, target);
      if (failure) throw failure.error;
    } finally {
      activeFlushes -= 1;
      // Concurrent barriers each inspect their own sequence range. Retain the
      // failure log until all in-flight barriers have observed their results.
      if (activeFlushes === 0) {
        failures = failures.filter(item => item.sequence > acknowledged);
      }
    }
  };

  return Object.freeze({ enqueue, flush });
}
