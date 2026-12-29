/**
 * Web Streams compatibility helpers.
 *
 * Design notes (inspired by Deno's ext/web streams surface and @std/streams):
 * - Prefer the platform native ReadableStream / WritableStream / TransformStream.
 * - Provide portable utilities that work on top of native streams.
 * - Do not embed a full WHATWG Streams engine (Deno's 06_streams.js is ~8k LOC
 *   and depends on runtime ops/primordials). For environments without native
 *   streams, load an external polyfill such as web-streams-polyfill, then use
 *   these helpers.
 * - Fail explicitly with actionable messages when APIs are absent.
 *
 * Copyright note: patterns informed by the Deno authors' MIT-licensed work
 * (https://github.com/denoland/deno). This file is original CrossJS code.
 */

function requireStreams(target = globalThis) {
  if (typeof target.ReadableStream !== "function") {
    throw new Error(
      "ReadableStream is unavailable. Load a Streams polyfill " +
        "(e.g. web-streams-polyfill) or run on a platform with native streams " +
        "(modern browsers, Node 18+, Deno)."
    );
  }
}

export function getReadableStream(target = globalThis) {
  requireStreams(target);
  return target.ReadableStream;
}

export function getWritableStream(target = globalThis) {
  if (typeof target.WritableStream !== "function") {
    throw new Error(
      "WritableStream is unavailable. Load a Streams polyfill or use a modern runtime."
    );
  }
  return target.WritableStream;
}

export function getTransformStream(target = globalThis) {
  if (typeof target.TransformStream !== "function") {
    throw new Error(
      "TransformStream is unavailable. Load a Streams polyfill or use a modern runtime."
    );
  }
  return target.TransformStream;
}

/** Identity TransformStream (passthrough). */
export function createIdentityTransform(target = globalThis) {
  const TransformStream = getTransformStream(target);
  return new TransformStream({
    transform(chunk, controller) {
      controller.enqueue(chunk);
    }
  });
}

/** Collect a ReadableStream into a single Uint8Array. */
export async function readStreamToUint8Array(readable) {
  if (!readable || typeof readable.getReader !== "function") {
    throw new TypeError("ReadableStream required");
  }
  const reader = readable.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      const view = value instanceof Uint8Array ? value : new Uint8Array(value);
      chunks.push(view);
      total += view.byteLength;
    }
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

/**
 * Create a ReadableStream from an async iterable or iterable
 * (Deno / WHATWG ReadableStream.from style).
 */
export function readableStreamFrom(iterable, target = globalThis) {
  const ReadableStream = getReadableStream(target);
  const iterator =
    typeof iterable[Symbol.asyncIterator] === "function"
      ? iterable[Symbol.asyncIterator]()
      : typeof iterable[Symbol.iterator] === "function"
        ? iterable[Symbol.iterator]()
        : null;
  if (!iterator) {
    throw new TypeError("iterable must implement @@asyncIterator or @@iterator");
  }
  return new ReadableStream({
    async pull(controller) {
      const { value, done } = await iterator.next();
      if (done) {
        controller.close();
      } else {
        controller.enqueue(value);
      }
    },
    async cancel(reason) {
      if (typeof iterator.return === "function") {
        await iterator.return(reason);
      }
    }
  });
}

/**
 * Concatenate multiple ReadableStreams into one (ordered).
 * Inspired by @std/streams concatReadableStreams.
 */
export function concatReadableStreams(...streams) {
  if (streams.length === 0) {
    requireStreams();
    return new (getReadableStream())({
      start(c) {
        c.close();
      }
    });
  }
  let index = 0;
  let reader = streams[0].getReader();
  return new (getReadableStream())({
    async pull(controller) {
      while (true) {
        const { value, done } = await reader.read();
        if (!done) {
          controller.enqueue(value);
          return;
        }
        reader.releaseLock();
        index++;
        if (index >= streams.length) {
          controller.close();
          return;
        }
        reader = streams[index].getReader();
      }
    },
    async cancel(reason) {
      try {
        await reader.cancel(reason);
      } catch {
        /* ignore */
      }
      for (let i = index + 1; i < streams.length; i++) {
        try {
          await streams[i].cancel(reason);
        } catch {
          /* ignore */
        }
      }
    }
  });
}

/**
 * Feature snapshot for streams support.
 */
export function streamsSupport(target = globalThis) {
  return {
    readable: typeof target.ReadableStream === "function",
    writable: typeof target.WritableStream === "function",
    transform: typeof target.TransformStream === "function",
    byob:
      typeof target.ReadableStream !== "undefined" &&
      typeof target.ReadableStream?.prototype?.getReader === "function",
    from: typeof target.ReadableStream?.from === "function"
  };
}

/**
 * Optional installer: if streams are missing, throw with polyfill guidance.
 * Does not ship a full engine; points to web-streams-polyfill / Deno patterns.
 */
export function ensureStreams(target = globalThis) {
  const s = streamsSupport(target);
  if (!s.readable || !s.writable || !s.transform) {
    throw new Error(
      "Complete Web Streams are not available. " +
        "Install a polyfill such as 'web-streams-polyfill' (ponyfill or polyfill entry), " +
        "or use Node 18+, modern browsers, or Deno which provide native streams. " +
        "CrossJS does not embed Deno's full 06_streams.js implementation " +
        "(runtime-coupled, ~8k LOC)."
    );
  }
  return s;
}
