import test from "node:test";
import assert from "node:assert/strict";

test("optional Undici peer adapter caches successful imports", async () => {
  const adapters = await import("../../src/web/http-adapters.js");
  let calls = 0;
  const fake = {
    fetch() {},
    WebSocket: class WebSocket {},
    Request: class Request {},
    Response: class Response {},
    Headers: class Headers {},
    FormData: class FormData {}
  };
  const importer = async () => { calls++; return fake; };

  const [first, second] = await Promise.all([
    adapters.loadExternalUndici(importer),
    adapters.loadExternalUndici(importer)
  ]);
  assert.equal(first, second);
  assert.equal(first.module, fake);
  assert.equal(first.source, "optional-undici-peer");
  assert.equal(calls, 1);

  const fetchApi = await adapters.getExternalUndiciFetch(importer);
  assert.equal(fetchApi.source, "optional-undici-peer");
  assert.equal(typeof fetchApi.fetch, "function");
  assert.equal(fetchApi.Request, fake.Request);
  assert.equal(fetchApi.FormData, fake.FormData);

  const websocketApi = await adapters.getExternalUndiciWebSocket(importer);
  assert.equal(websocketApi.WebSocket, fake.WebSocket);
  adapters.resetExternalUndiciCache(importer);
});

test("optional Undici peer adapter retries failed imports and validates exports", async () => {
  const adapters = await import("../../src/web/http-adapters.js");
  let attempts = 0;
  const importer = async () => {
    attempts++;
    if (attempts === 1) throw new Error("not installed");
    return { fetch() {} };
  };

  const failed = await adapters.loadExternalUndici(importer);
  assert.equal(failed.module, null);
  assert.match(failed.error, /not installed/);
  const succeeded = await adapters.loadExternalUndici(importer);
  assert.equal(succeeded.source, "optional-undici-peer");
  await assert.rejects(adapters.getExternalUndiciWebSocket(importer), /WebSocket/);
  adapters.resetExternalUndiciCache(importer);
});

test("HTTP resolver prefers host Fetch without loading an external transport", async () => {
  const { resolveHttpFetch } = await import("../../src/web/fetch-http.js");
  const fetch = async () => new Response("native");
  const target = { fetch, Request, Response, Headers };
  const resolved = await resolveHttpFetch(target);

  assert.equal(resolved.source, "native");
  assert.equal(await (await resolved.fetch("https://example.test")).text(), "native");
});

test("WebSocket resolver preserves a host implementation", async () => {
  const { resolveWebSocket } = await import("../../src/web/websocket.js");
  class NativeWebSocket {}
  const resolved = await resolveWebSocket({ WebSocket: NativeWebSocket });
  assert.equal(resolved.source, "native");
  assert.equal(resolved.WebSocket, NativeWebSocket);
});

test("CrossJS EventSource parses messages through an injected Fetch transport", async () => {
  const { createEventSource } = await import("../../src/web/eventsource.js");
  let resolveMessage;
  const message = new Promise(resolve => { resolveMessage = resolve; });
  const source = createEventSource("https://example.test/events", {
    reconnect: false,
    fetch: async () => ({
      ok: true,
      status: 200,
      text: async () => ": comment\nretry: 1000\nid: 7\nevent: update\ndata: first\ndata: second\n\n"
    })
  });
  source.addEventListener("update", resolveMessage);
  const event = await message;
  assert.equal(event.type, "update");
  assert.equal(event.data, "first\nsecond");
  assert.equal(event.lastEventId, "7");
});

test("EventSource reconnects with Last-Event-ID and honors server retry", async () => {
  const { createEventSource } = await import("../../src/web/eventsource.js");
  const requests = [];
  let resolveClosed;
  const closed = new Promise(resolve => { resolveClosed = resolve; });
  const source = createEventSource("https://example.test/reconnect", {
    fetch: async (_url, init) => {
      requests.push(init);
      if (requests.length === 1) {
        return {
          status: 200,
          ok: true,
          headers: { get: () => "text/event-stream; charset=utf-8" },
          text: async () => "id: 42\nretry: 1\ndata: first\n\n"
        };
      }
      resolveClosed();
      return { status: 204, ok: true, headers: { get: () => "text/event-stream" } };
    }
  });
  const message = new Promise(resolve => { source.onmessage = resolve; });
  const event = await message;
  assert.equal(event.data, "first");
  assert.equal(event.lastEventId, "42");
  await closed;
  for (let attempt = 0; attempt < 20 && source.readyState !== 2; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 1));
  }
  assert.equal(requests.length, 2);
  assert.equal(requests[1].headers["Last-Event-ID"], "42");
  assert.equal(requests[1].credentials, "same-origin");
  assert.equal(source.readyState, 2);
});

test("EventSource decodes streamed UTF-8 across chunk and CRLF boundaries", async () => {
  const { createEventSource } = await import("../../src/web/eventsource.js");
  const encoded = new TextEncoder().encode("id: 8\r\ndata: café ☕\r\n\r\n");
  const split = encoded.findIndex((byte, index) => byte === 0xC3 && index > 0) + 1;
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(encoded.slice(0, split));
      controller.enqueue(encoded.slice(split));
      controller.close();
    }
  });
  const source = createEventSource("https://example.test/stream", {
    reconnect: false,
    fetch: async () => ({ status: 200, ok: true, body })
  });
  const event = await new Promise(resolve => { source.onmessage = resolve; });
  assert.equal(event.data, "café ☕");
  assert.equal(event.lastEventId, "8");
  for (let attempt = 0; attempt < 20 && source.readyState !== 2; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 1));
  }
  assert.equal(source.readyState, 2);
});

test("default Undici loader resolves only the declared optional peer and tolerates its absence", async () => {
  const adapters = await import("../../src/web/http-adapters.js");
  const result = await adapters.loadExternalUndici();
  if (result.module) {
    assert.equal(result.source, "optional-undici-peer");
    assert.equal(typeof result.module.fetch, "function");
  } else {
    assert.match(result.error, /undici/i);
  }
  adapters.resetExternalUndiciCache();
});
