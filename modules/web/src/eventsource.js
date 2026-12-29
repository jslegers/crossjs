/**
 * @module eventsource
 */
/** EventSource (SSE) — try undici, else pure-JS fetch stream parser */
export function createEventSource(url, init = {}) {
  const listeners = new Map();
  let closed = false;
  const es = {
    url: String(url),
    readyState: 0,
    onopen: null,
    onmessage: null,
    onerror: null,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    close() {
      closed = true;
      es.readyState = 2;
    }
  };

  const emit = (type, event) => {
    if (type === "open" && es.onopen) es.onopen(event);
    if (type === "message" && es.onmessage) es.onmessage(event);
    if (type === "error" && es.onerror) es.onerror(event);
    for (const fn of listeners.get(type) || []) fn(event);
  };

  (async () => {
    try {
      // An injected fetch keeps the adapter deterministic and testable; otherwise
      // prefer the vendored EventSource implementation when available.
      if (typeof init.fetch !== "function") {
        try {
          const undici = await import("./vendor/undici/index.js");
          if (typeof undici.EventSource === "function") {
            const native = new undici.EventSource(url, init);
            native.onopen = (e) => emit("open", e);
            native.onmessage = (e) => emit("message", e);
            native.onerror = (e) => emit("error", e);
            es.close = () => native.close();
            return;
          }
        } catch {
          /* */
        }
      }

      let fetcher = init.fetch;
      if (typeof fetcher !== "function") {
        const { resolveHttpFetch } = await import("./fetch-http.js");
        fetcher = (await resolveHttpFetch()).fetch;
      }
      const res = await fetcher(url, { headers: { Accept: "text/event-stream", ...(init.headers || {}) } });
      if (closed) return;
      es.readyState = 1;
      emit("open", {});
      const text = await res.text();
      if (closed) return;
      for (const block of text.split(/\n\n/)) {
        let data = "";
        let event = "message";
        let id = "";
        for (const line of block.split(/\n/)) {
          if (line.startsWith("data:")) data += (data ? "\n" : "") + line.slice(5).trimStart();
          else if (line.startsWith("event:")) event = line.slice(6).trim();
          else if (line.startsWith("id:")) id = line.slice(3).trim();
        }
        if (data) emit(event === "message" ? "message" : event, { data, lastEventId: id });
      }
      es.readyState = 2;
    } catch (e) {
      es.readyState = 2;
      emit("error", e);
    }
  })();

  return es;
}

export function installEventSource(target = globalThis) {
  if (typeof target.EventSource === "function") return { installed: [] };
  target.EventSource = function EventSource(url, init) {
    return createEventSource(url, init);
  };
  return { installed: ["EventSource"] };
}
