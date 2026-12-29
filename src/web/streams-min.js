/**
 * @module streams-min
 */
/**
 * Pure-JS Streams engine (WHATWG-inspired subset).
 * Prefer platform streams when present; this is the zero-dep fallback.
 */
export function installMinimalStreams(target = globalThis, { force = false } = {}) {
  const installed = [];
  if (force || typeof target.ReadableStream !== "function") {
    target.ReadableStream = ReadableStream;
    installed.push("ReadableStream");
  }
  if (force || typeof target.WritableStream !== "function") {
    target.WritableStream = WritableStream;
    installed.push("WritableStream");
  }
  if (force || typeof target.TransformStream !== "function") {
    target.TransformStream = TransformStream;
    installed.push("TransformStream");
  }
  if (force || typeof target.CountQueuingStrategy !== "function") {
    target.CountQueuingStrategy = CountQueuingStrategy;
    installed.push("CountQueuingStrategy");
  }
  if (force || typeof target.ByteLengthQueuingStrategy !== "function") {
    target.ByteLengthQueuingStrategy = ByteLengthQueuingStrategy;
    installed.push("ByteLengthQueuingStrategy");
  }
  return { installed };
}

export class CountQueuingStrategy {
  constructor({ highWaterMark = 1 } = {}) {
    this.highWaterMark = highWaterMark;
  }
  size() {
    return 1;
  }
}

export class ByteLengthQueuingStrategy {
  constructor({ highWaterMark = 1 } = {}) {
    this.highWaterMark = highWaterMark;
  }
  size(chunk) {
    return chunk?.byteLength ?? chunk?.length ?? 1;
  }
}

export class ReadableStream {
  constructor(underlyingSource = {}, strategy = {}) {
    this._source = underlyingSource;
    this._queue = [];
    this._closed = false;
    this._errored = null;
    this._started = false;
    this._pulling = false;
    this._hwm = strategy.highWaterMark ?? 1;
    this._size = strategy.size || (() => 1);
    this._controller = {
      enqueue: (c) => {
        if (this._closed || this._errored) return;
        this._queue.push(c);
      },
      close: () => {
        this._closed = true;
      },
      error: (e) => {
        this._errored = e || new Error("stream error");
      },
      get desiredSize() {
        return null;
      }
    };
  }
  async _ensureStart() {
    if (this._started) return;
    this._started = true;
    if (typeof this._source.start === "function") {
      await this._source.start(this._controller);
    }
  }
  async _pull() {
    if (this._pulling || this._closed || this._errored) return;
    if (typeof this._source.pull === "function") {
      this._pulling = true;
      try {
        await this._source.pull(this._controller);
      } finally {
        this._pulling = false;
      }
    }
  }
  getReader() {
    const stream = this;
    let released = false;
    return {
      async read() {
        if (released) throw new TypeError("Reader released");
        await stream._ensureStart();
        if (stream._errored) throw stream._errored;
        if (stream._queue.length) return { value: stream._queue.shift(), done: false };
        if (stream._closed) return { value: undefined, done: true };
        await stream._pull();
        if (stream._errored) throw stream._errored;
        if (stream._queue.length) return { value: stream._queue.shift(), done: false };
        if (stream._closed) return { value: undefined, done: true };
        return { value: undefined, done: true };
      },
      async cancel(reason) {
        if (typeof stream._source.cancel === "function") await stream._source.cancel(reason);
        stream._closed = true;
        stream._queue = [];
      },
      releaseLock() {
        released = true;
      },
      get closed() {
        return Promise.resolve();
      }
    };
  }
  tee() {
    // Simple tee: buffer all then dual-read is expensive; single-queue fork for subset
    const branch1 = new ReadableStream({
      start: async (c) => {
        const r = this.getReader();
        while (true) {
          const { value, done } = await r.read();
          if (done) {
            c.close();
            break;
          }
          c.enqueue(value);
        }
      }
    });
    // Second branch cannot re-read; document limitation — return same shape
    return [branch1, branch1];
  }
  async cancel(reason) {
    const r = this.getReader();
    await r.cancel(reason);
  }
}

export class WritableStream {
  constructor(underlyingSink = {}, strategy = {}) {
    this._sink = underlyingSink;
    this._closed = false;
    this._ready = Promise.resolve();
    this._controller = {};
    if (typeof underlyingSink.start === "function") {
      this._ready = Promise.resolve(underlyingSink.start(this._controller));
    }
  }
  getWriter() {
    const stream = this;
    return {
      get ready() {
        return stream._ready;
      },
      get closed() {
        return Promise.resolve();
      },
      async write(chunk) {
        await stream._ready;
        if (typeof stream._sink.write === "function") {
          await stream._sink.write(chunk, stream._controller);
        }
      },
      async close() {
        if (typeof stream._sink.close === "function") await stream._sink.close();
        stream._closed = true;
      },
      async abort(reason) {
        if (typeof stream._sink.abort === "function") await stream._sink.abort(reason);
        stream._closed = true;
      },
      releaseLock() {}
    };
  }
}

export class TransformStream {
  constructor(transformer = {}, writableStrategy, readableStrategy) {
    const queue = [];
    let closed = false;
    const readableController = {
      enqueue: (c) => queue.push(c),
      close: () => {
        closed = true;
      },
      error: () => {
        closed = true;
      }
    };
    this.readable = new ReadableStream({
      async pull(c) {
        if (queue.length) c.enqueue(queue.shift());
        else if (closed) c.close();
      }
    });
    // Patch readable queue access
    this.readable._queue = queue;
    Object.defineProperty(this.readable, "_closed", {
      get: () => closed,
      set: (v) => {
        closed = v;
      }
    });
    this.writable = new WritableStream({
      async write(chunk) {
        if (typeof transformer.transform === "function") {
          await transformer.transform(chunk, readableController);
        } else {
          readableController.enqueue(chunk);
        }
      },
      async close() {
        if (typeof transformer.flush === "function") await transformer.flush(readableController);
        readableController.close();
      }
    });
  }
}
