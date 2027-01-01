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
  let writes = [];
  let acknowledged = 0;
  let activeFlushes = 0;

  const enqueue = snapshot => {
    const operation = tail.then(() => write(snapshot));
    // Keep the chain usable after a failed write; the individual operation
    // remains rejected and is observed by every flush barrier that includes it.
    tail = operation.catch(() => undefined);
    writes.push(operation);
  };

  const flush = async () => {
    const end = writes.length;
    const batch = writes.slice(acknowledged, end);
    activeFlushes += 1;
    try {
      const results = await Promise.allSettled(batch);
      acknowledged = Math.max(acknowledged, end);
      const failure = results.find(result => result.status === 'rejected');
      if (failure) throw failure.reason;
    } finally {
      activeFlushes -= 1;
      // Concurrent flushes each retain their own snapshot. Compact the shared
      // queue only after the last in-flight barrier has observed its results.
      if (activeFlushes === 0 && acknowledged > 0) {
        writes = writes.slice(acknowledged);
        acknowledged = 0;
      }
    }
  };

  return Object.freeze({ enqueue, flush });
}
