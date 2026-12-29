/**
 * @module eventsource
 * EventSource adapter built on CrossJS's Fetch resolver.
 * Uses the host Fetch implementation and does not embed a second HTTP stack.
 */
export function createEventSource(url, init = {}) {
  const listeners = new Map();
  let closed = false;
  const es = {
    url: String(url), readyState: 0, onopen: null, onmessage: null, onerror: null,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
    close() { closed = true; es.readyState = 2; }
  };
  const emit = (type, event) => {
    if (type === "open" && es.onopen) es.onopen(event);
    if (type === "message" && es.onmessage) es.onmessage(event);
    if (type === "error" && es.onerror) es.onerror(event);
    for (const fn of listeners.get(type) || []) fn(event);
  };
  (async () => {
    try {
      let fetcher = init.fetch;
      if (typeof fetcher !== "function") {
        const { resolveHttpFetch } = await import("./fetch-http.js");
        fetcher = (await resolveHttpFetch()).fetch;
      }
      const response = await fetcher(url, {
        headers: { Accept: "text/event-stream", ...(init.headers || {}) },
        signal: init.signal
      });
      if (closed) return;
      if (response.ok === false) throw new Error("EventSource request failed: HTTP " + response.status);
      es.readyState = 1;
      emit("open", { type: "open" });
      const dispatch = block => {
        let data = "", event = "message", id = "";
        for (const line of block.split(/\r?\n/)) {
          if (!line || line.startsWith(":")) continue;
          const colon = line.indexOf(":");
          const field = colon < 0 ? line : line.slice(0, colon);
          let value = colon < 0 ? "" : line.slice(colon + 1);
          if (value.startsWith(" ")) value = value.slice(1);
          if (field === "data") data += value + "\n";
          else if (field === "event") event = value || "message";
          else if (field === "id" && !value.includes("\0")) id = value;
        }
        if (data) emit(event, { type: event, data: data.slice(0, -1), lastEventId: id });
      };
      if (response.body && typeof response.body.getReader === "function") {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        try {
          while (!closed) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            let boundary;
            while ((boundary = buffer.search(/\r?\n\r?\n/)) >= 0) {
              const separator = buffer.slice(boundary).match(/^\r?\n\r?\n/)[0];
              dispatch(buffer.slice(0, boundary));
              buffer = buffer.slice(boundary + separator.length);
            }
          }
          buffer += decoder.decode();
          if (buffer && !closed) dispatch(buffer);
        } finally {
          if (closed) await reader.cancel().catch(() => {});
        }
      } else {
        const text = await response.text();
        if (!closed) for (const block of text.split(/\r?\n\r?\n/)) dispatch(block);
      }
      if (!closed) es.readyState = 2;
    } catch (error) {
      if (!closed) { es.readyState = 2; emit("error", error); }
    }
  })();
  return es;
}
export function installEventSource(target = globalThis) {
  if (typeof target.EventSource === "function") return { installed: [] };
  target.EventSource = function EventSource(url, init) { return createEventSource(url, init); };
  return { installed: ["EventSource"] };
}
