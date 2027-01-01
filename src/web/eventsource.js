/**
 * @module eventsource
 * First-party EventSource adapter built on CrossJS's native-first Fetch resolver.
 * Handles streaming UTF-8, SSE fields, Last-Event-ID and automatic reconnection.
 */
export function createEventSource(url, init = {}) {
  const listeners = new Map();
  let closed = false;
  let timer = null;
  let activeController = null;
  let lastEventId = "";
  let reconnectionTime = Number.isFinite(init.retry) ? Math.max(0, init.retry) : 3000;
  const es = {
    url: String(url),
    withCredentials: Boolean(init.withCredentials),
    readyState: 0,
    onopen: null,
    onmessage: null,
    onerror: null,
    addEventListener(type, fn) {
      if (typeof fn !== "function") return;
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
    close() {
      if (closed) return;
      closed = true;
      es.readyState = 2;
      if (timer !== null) clearTimeout(timer);
      timer = null;
      if (activeController) activeController.abort();
      activeController = null;
    }
  };

  const emit = (type, event) => {
    event.type = type;
    event.target = es;
    event.currentTarget = es;
    if (type === "open" && typeof es.onopen === "function") es.onopen(event);
    if (type === "message" && typeof es.onmessage === "function") es.onmessage(event);
    if (type === "error" && typeof es.onerror === "function") es.onerror(event);
    for (const fn of [...(listeners.get(type) || [])]) fn.call(es, event);
  };

  const scheduleReconnect = () => {
    if (closed) return;
    if (init.reconnect === false) {
      closed = true;
      es.readyState = 2;
      if (activeController) activeController.abort();
      activeController = null;
      return;
    }
    es.readyState = 0;
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      connect();
    }, reconnectionTime);
  };

  async function connect() {
    if (closed) return;
    es.readyState = 0;
    const Controller = globalThis.AbortController;
    const controller = typeof Controller === "function" ? new Controller() : null;
    activeController = controller;
    let abortFromInit = null;
    if (init.signal && controller) {
      if (init.signal.aborted) {
        es.close();
        return;
      }
      abortFromInit = () => es.close();
      init.signal.addEventListener("abort", abortFromInit, { once: true });
    }

    try {
      let fetcher = init.fetch;
      if (typeof fetcher !== "function") {
        const { resolveHttpFetch } = await import("./fetch-http.js");
        fetcher = (await resolveHttpFetch()).fetch;
      }
      const headers = {
        Accept: "text/event-stream",
        "Cache-Control": "no-cache",
        ...(init.headers || {})
      };
      if (lastEventId) headers["Last-Event-ID"] = lastEventId;
      const response = await fetcher(url, {
        method: "GET",
        headers,
        credentials: es.withCredentials ? "include" : "same-origin",
        signal: controller?.signal
      });
      if (closed) return;

      if (response.status === 204) {
        es.close();
        return;
      }
      if (response.status !== undefined && response.status !== 200) {
        throw new Error("EventSource request failed: HTTP " + response.status);
      }
      if (response.ok === false) {
        throw new Error("EventSource request failed: HTTP " + response.status);
      }
      const contentType = response.headers?.get?.("content-type");
      if (contentType && !/^text\/event-stream(?:\s*;|$)/i.test(contentType)) {
        throw new Error("EventSource response must use text/event-stream");
      }

      es.readyState = 1;
      emit("open", {});

      let dataBuffer = "";
      let eventType = "";
      let idBuffer = lastEventId;
      let textBuffer = "";
      const dispatch = () => {
        // The ID is committed only for complete events, so a reconnect cannot skip a cut-off one.
        lastEventId = idBuffer;
        es.lastEventId = idBuffer;
        if (dataBuffer) {
          const type = eventType || "message";
          const event = {
            data: dataBuffer.slice(0, -1),
            lastEventId,
            origin: (() => {
              try { return new URL(url, globalThis.location?.href || "http://localhost").origin; }
              catch { return ""; }
            })()
          };
          emit(type, event);
        }
        dataBuffer = "";
        eventType = "";
      };
      const processLine = line => {
        if (line === "") {
          dispatch();
          return;
        }
        if (line.startsWith(":")) return;
        const colon = line.indexOf(":");
        const field = colon < 0 ? line : line.slice(0, colon);
        let value = colon < 0 ? "" : line.slice(colon + 1);
        if (value.startsWith(" ")) value = value.slice(1);
        if (field === "data") dataBuffer += value + "\n";
        else if (field === "event") eventType = value;
        else if (field === "id" && !value.includes("\0")) {
          idBuffer = value;
        } else if (field === "retry" && /^\d+$/.test(value)) {
          reconnectionTime = Number(value);
        }
      };
      const consume = (chunk, final = false) => {
        textBuffer += chunk;
        while (true) {
          const index = textBuffer.search(/[\r\n]/);
          if (index < 0) break;
          if (textBuffer[index] === "\r" && index === textBuffer.length - 1 && !final) break;
          const separatorLength = textBuffer[index] === "\r" && textBuffer[index + 1] === "\n" ? 2 : 1;
          processLine(textBuffer.slice(0, index));
          textBuffer = textBuffer.slice(index + separatorLength);
        }
      };

      if (response.body && typeof response.body.getReader === "function") {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        try {
          while (!closed) {
            const { value, done } = await reader.read();
            if (done) break;
            consume(decoder.decode(value, { stream: true }));
          }
          consume(decoder.decode(), true);
        } finally {
          if (closed) await reader.cancel().catch(() => {});
          try { reader.releaseLock(); } catch {}
        }
      } else {
        consume(await response.text(), true);
      }
      if (closed) return;
      emit("error", { message: "EventSource connection closed" });
      scheduleReconnect();
    } catch (error) {
      if (closed) return;
      emit("error", { error, message: error?.message || String(error) });
      scheduleReconnect();
    } finally {
      if (abortFromInit) init.signal.removeEventListener("abort", abortFromInit);
      if (activeController === controller) activeController = null;
    }
  }

  connect();
  return es;
}

export function installEventSource(target = globalThis) {
  if (typeof target.EventSource === "function") return { installed: [] };
  function EventSource(url, init) { return createEventSource(url, init); }
  EventSource.CONNECTING = 0;
  EventSource.OPEN = 1;
  EventSource.CLOSED = 2;
  target.EventSource = EventSource;
  return { installed: ["EventSource"] };
}
