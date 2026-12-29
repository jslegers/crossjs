import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { PassThrough } from 'node:stream';

const require = createRequire(import.meta.url);
const supported = Number(process.versions.node.split('.')[0]) >= 22;
const load = () => require('../../modules/web/src/vendor/undici/index.js');

test('MockAgent supports reusable, delayed, callback and error interceptors', { skip: !supported }, async () => {
  const undici = load();
  const agent = new undici.MockAgent({ enableCallHistory: true });
  agent.disableNetConnect();
  try {
    const pool = agent.get(new URL('http://mock.test'));
    pool.intercept({ path: '/once', method: 'GET' })
      .defaultReplyHeaders({ 'x-default': 'yes' })
      .replyContentLength()
      .reply(200, 'first')
      .times(1);

    pool.intercept({ path: '/dynamic', method: 'GET' })
      .reply(async ({ path }) => ({
        statusCode: 202,
        data: path,
        responseOptions: { headers: { 'x-dynamic': 'true' } }
      }));

    pool.intercept({ path: '/error', method: 'GET' })
      .replyWithError(Object.assign(new Error('mock failure'), { code: 'MOCK_FAILURE' }));

    const first = await undici.fetch('http://mock.test/once', { dispatcher: agent });
    assert.equal(first.status, 200);
    assert.equal(first.headers.get('x-default'), 'yes');
    assert.equal(await first.text(), 'first');

    const dynamic = await undici.fetch('http://mock.test/dynamic', { dispatcher: agent });
    assert.equal(dynamic.status, 202);
    assert.equal(dynamic.headers.get('x-dynamic'), 'true');
    assert.equal(await dynamic.text(), '/dynamic');

    await assert.rejects(
      undici.fetch('http://mock.test/error', { dispatcher: agent }),
      error => error instanceof TypeError && error.message === 'fetch failed'
    );

    const history = agent.getCallHistory();
    assert.equal(history.calls().length, 3);
    assert.equal(history.firstCall().path, '/once');
    assert.equal(history.lastCall().path, '/error');
    assert.equal(history.filterCalls({ method: 'GET' }).length, 3);
    assert.equal(history.filterCalls({ path: /dynamic/ }).length, 1);
    assert.equal(history.filterCalls({ origin: 'http://mock.test' }, { operator: 'AND' }).length, 3);
    assert.equal([...history].length, 3);
    assert.match(history.firstCall().toString(), /fullUrl/);
    assert.throws(() => history.nthCall(0), /positive value/);
    assert.throws(() => history.filterCalls({ path: 42 }), /string, regexp/);
    history.clear();
    assert.equal(history.calls().length, 0);
  } finally {
    await agent.close();
  }
});

test('MockAgent validates network matchers and tracks pending interceptors', { skip: !supported }, async () => {
  const undici = load();
  const agent = new undici.MockAgent();
  try {
    agent.disableNetConnect();
    assert.equal(agent.isMockActive, true);
    assert.throws(() => agent.enableNetConnect(42), /Unsupported matcher/);
    agent.enableNetConnect(/allowed\\.test/);
    agent.enableNetConnect('localhost');
    agent.enableNetConnect();
    assert.throws(() => agent.get('http://pending.test')
      .intercept({ path: '/pending' }).reply(200, 'pending') && agent.assertNoPendingInterceptors(), /pending/);

    agent.get('http://pending.test').cleanMocks();
    assert.doesNotThrow(() => agent.assertNoPendingInterceptors());
    agent.deactivate();
    assert.equal(agent.isMockActive, false);
    agent.activate();
    assert.equal(agent.isMockActive, true);
    assert.equal(agent.pendingInterceptors().length, 0);
  } finally {
    await agent.close();
  }
});

test('MockAgent supports persistent and repeated interceptors and path normalization', { skip: !supported }, async () => {
  const undici = load();
  const agent = new undici.MockAgent({ ignoreTrailingSlash: true });
  agent.disableNetConnect();
  try {
    agent.get('http://repeat.test').intercept({ path: '/repeat/' })
      .reply(200, 'repeat').persist();

    for (const path of ['/repeat', '/repeat/']) {
      const response = await undici.fetch('http://repeat.test' + path, { dispatcher: agent });
      assert.equal(await response.text(), 'repeat');
    }
    assert.equal(agent.pendingInterceptors().length, 0);
    agent.get('http://repeat.test').cleanMocks();
    assert.equal(agent.pendingInterceptors().length, 0);
  } finally {
    await agent.close();
  }
});

test('MockAgent constructor, call-history options and dispatcher helpers validate inputs', { skip: !supported }, async () => {
  const undici = load();
  assert.throws(() => new undici.MockAgent({ agent: {} }), /must implement Agent/);
  const agent = new undici.MockAgent({ enableCallHistory: true });
  assert.equal(agent.disableCallHistory(), agent);
  assert.equal(agent.enableCallHistory(), agent);
  assert.ok(agent.getCallHistory());
  assert.throws(() => undici.request(null), /invalid url/);
  assert.throws(() => undici.request('http://mock.test', 42), /invalid opts/);
  assert.throws(() => undici.request('http://mock.test', { path: 42 }), /invalid opts.path/);
  assert.throws(() => undici.request('http://mock.test', { agent: {} }), /unsupported opts.agent/);
  const original = undici.getGlobalDispatcher();
  const replacement = new undici.MockAgent();
  try {
    undici.setGlobalDispatcher(replacement);
    assert.equal(undici.getGlobalDispatcher(), replacement);
  } finally {
    undici.setGlobalDispatcher(original);
    await replacement.close();
    await agent.close();
  }
});

test('vendored dispatcher classes can be constructed and closed without opening sockets', { skip: !supported }, async () => {
  const undici = load();
  const client = new undici.Client('http://127.0.0.1:1');
  const pool = new undici.Pool('http://127.0.0.1:1', { connections: 1 });
  const agent = new undici.Agent({ connections: 1 });
  assert.equal(typeof client.dispatch, 'function');
  assert.equal(typeof pool.dispatch, 'function');
  assert.equal(typeof agent.dispatch, 'function');
  await Promise.all([
    new Promise((resolve, reject) => client.close(err => err ? reject(err) : resolve())),
    new Promise((resolve, reject) => pool.close(err => err ? reject(err) : resolve())),
    new Promise((resolve, reject) => agent.close(err => err ? reject(err) : resolve()))
  ]);
  assert.equal(undici.util.headerNameToString('content-type'), 'content-type');
  assert.deepEqual(undici.util.parseHeaders(['x-test', 'one']), { 'x-test': 'one' });
});

test('MemoryCacheStore stores, retrieves, expires, varies and deletes entries', { skip: !supported }, async () => {
  const undici = load();
  const store = new undici.cacheStores.MemoryCacheStore({ maxCount: 4, maxSize: 1024, maxEntrySize: 512 });
  const key = { origin: 'https://cache.test', path: '/item', method: 'GET', headers: { accept: 'json' } };
  const now = Date.now();
  const value = {
    statusCode: 200,
    statusMessage: 'OK',
    headers: { 'content-type': 'text/plain' },
    cachedAt: now,
    staleAt: now + 10000,
    deleteAt: now + 20000,
    vary: { accept: 'json' },
    etag: '"v1"'
  };
  const stream = store.createWriteStream(key, value);
  const finished = once(stream, 'finish');
  stream.end(Buffer.from('cached body'));
  await finished;

  assert.equal(store.isFull(), false);
  assert.equal(store.size, 11);
  const hit = store.get(key);
  assert.equal(hit.statusCode, 200);
  assert.equal(Buffer.concat(hit.body).toString(), 'cached body');
  assert.equal(store.get({ ...key, headers: { accept: 'html' } }), undefined);
  assert.equal(store.get({ ...key, method: 'POST' }), undefined);

  const replacement = store.createWriteStream(key, { ...value, etag: '"v2"' });
  const replaced = once(replacement, 'finish');
  replacement.end('new');
  await replaced;
  assert.equal(store.size, 3);
  assert.equal(store.get(key).etag, '"v2"');
  store.delete(key);
  assert.equal(store.size, 0);
  assert.equal(store.get(key), undefined);
  assert.throws(() => new undici.cacheStores.MemoryCacheStore({ maxCount: -1 }), /non-negative integer/);
  assert.throws(() => store.get('invalid'), /expected key to be object/);
});

test('FormData supports append, set, delete, iteration and Blob file values', { skip: !supported }, async () => {
  const undici = load();
  const form = new undici.FormData();
  form.append('tag', 'one');
  form.append('tag', 'two');
  assert.deepEqual(form.getAll('tag'), ['one', 'two']);
  form.set('tag', 'updated');
  assert.equal(form.get('tag'), 'updated');
  form.append('file', new Blob(['contents'], { type: 'text/plain' }), 'note.txt');
  const file = form.get('file');
  assert.equal(file.name, 'note.txt');
  assert.equal(file.type, 'text/plain');
  assert.equal(await file.text(), 'contents');
  assert.deepEqual([...form.keys()], ['tag', 'file']);
  assert.equal([...form.entries()].length, 2);
  let visited = 0;
  form.forEach(() => { visited++; });
  assert.equal(visited, 2);
  form.delete('tag');
  assert.equal(form.has('tag'), false);
  form.append('coerced', { toString: () => 'converted' });
  assert.equal(form.get('coerced'), 'converted');
});

test('WebSocket event classes expose their Web IDL fields and defaults', { skip: !supported }, () => {
  const undici = load();
  const message = new undici.MessageEvent('message', {
    data: 'hello',
    origin: 'https://events.test',
    lastEventId: '42'
  });
  assert.equal(message.data, 'hello');
  assert.equal(message.origin, 'https://events.test');
  assert.equal(message.lastEventId, '42');
  assert.deepEqual(message.ports, []);
  assert.equal(message.initMessageEvent('next', false, false, 'updated').data, 'updated');

  const close = new undici.CloseEvent('close', { code: 1000, reason: 'done', wasClean: true });
  assert.equal(close.code, 1000);
  assert.equal(close.reason, 'done');
  assert.equal(close.wasClean, true);

  const error = new undici.ErrorEvent('error', { message: 'failed', filename: 'app.js', lineno: 3, colno: 4 });
  assert.equal(error.message, 'failed');
  assert.equal(error.filename, 'app.js');
  assert.equal(error.lineno, 3);
  assert.equal(error.colno, 4);
  assert.throws(() => new undici.MessageEvent(), TypeError);
});


test('CacheHandler invalidates unsafe request targets and forwards lifecycle events', { skip: !supported }, () => {
  const CacheHandler = require('../../modules/web/src/vendor/undici/lib/handler/cache-handler.js');
  const deleted = [];
  const events = [];
  const store = {
    delete(key) { deleted.push({ ...key }); },
    createWriteStream() { throw new Error('unexpected cache write'); }
  };
  const downstream = {
    onRequestStart() { events.push('request-start'); },
    onBodySent() { events.push('body-sent'); },
    onRequestSent() { events.push('request-sent'); },
    onResponseStart(_controller, status) { events.push('response-' + status); },
    onResponseEnd() { events.push('response-end'); }
  };
  const controller = {
    pause() {}, resume() {}, abort() {},
    get aborted() { return false; },
    get reason() { return undefined; },
    rawHeaders: [], rawTrailers: []
  };
  const key = {
    origin: 'https://cache-handler.test',
    path: '/submit',
    method: 'POST',
    headers: {}
  };
  const handler = new CacheHandler({ store, type: 'shared' }, key, downstream);
  handler.onRequestStart(controller, {});
  handler.onBodySent(Buffer.from('payload'));
  handler.onRequestSent();
  handler.onResponseStart(controller, 201, {
    location: '/created?id=1',
    'content-location': 'https://cache-handler.test/representation'
  }, 'Created');
  handler.onResponseEnd(controller, []);

  assert.ok(deleted.some(item => item.path === '/submit'));
  assert.ok(deleted.some(item => item.path === '/created?id=1'));
  assert.ok(deleted.some(item => item.path === '/representation'));
  assert.ok(deleted.some(item => item.method === 'GET' && item.path === '/submit'));
  assert.deepEqual(events, ['request-start', 'body-sent', 'request-sent', 'response-201', 'response-end']);
});

test('CacheHandler refuses credentialed and cross-origin redirect chains', { skip: !supported }, () => {
  const CacheHandler = require('../../modules/web/src/vendor/undici/lib/handler/cache-handler.js');
  const writes = [];
  const store = {
    delete() {},
    createWriteStream() { writes.push(true); return new PassThrough(); }
  };
  const controller = {
    pause() {}, resume() {}, abort() {},
    get aborted() { return false; },
    get reason() { return undefined; },
    rawHeaders: [], rawTrailers: []
  };
  const headers = { 'cache-control': 'public, max-age=60' };

  const credentialed = new CacheHandler({ store, type: 'shared' }, {
    origin: 'https://cache-handler.test',
    path: '/alias',
    method: 'GET',
    headers: { authorization: 'Bearer secret' }
  }, {});
  credentialed.onRequestStart(controller, {
    history: [new URL('https://cache-handler.test/alias'), new URL('https://cache-handler.test/profile')]
  });
  credentialed.onResponseStart(controller, 200, headers, 'OK');

  const crossOrigin = new CacheHandler({ store, type: 'shared' }, {
    origin: 'https://cache-handler.test',
    path: '/asset',
    method: 'GET',
    headers: {}
  }, {});
  crossOrigin.onRequestStart(controller, {
    history: [new URL('https://cache-handler.test/asset'), new URL('https://other.test/asset')]
  });
  crossOrigin.onResponseStart(controller, 200, headers, 'OK');
  assert.equal(writes.length, 0);
});

test('CacheHandler stores cacheable responses and streams response bodies', { skip: !supported }, async () => {
  const CacheHandler = require('../../modules/web/src/vendor/undici/lib/handler/cache-handler.js');
  const stream = new PassThrough();
  const stored = [];
  const received = [];
  const store = {
    delete() {},
    createWriteStream(key, value) {
      stored.push({ key, value });
      return stream;
    }
  };
  const controller = {
    pause() { received.push('pause'); },
    resume() { received.push('resume'); },
    abort() {},
    get aborted() { return false; },
    get reason() { return undefined; },
    rawHeaders: [], rawTrailers: []
  };
  const downstream = {
    onResponseStart(_controller, status) { received.push('status:' + status); },
    onResponseData(_controller, chunk) { received.push(chunk.toString()); },
    onResponseEnd() { received.push('end'); }
  };
  const handler = new CacheHandler({ store, type: 'private' }, {
    origin: 'https://cache-handler.test',
    path: '/fresh',
    method: 'GET',
    headers: {}
  }, downstream);

  handler.onRequestStart(controller, {});
  handler.onResponseStart(controller, 200, {
    'cache-control': 'max-age=60',
    'content-type': 'text/plain',
    connection: 'keep-alive, x-hop',
    'x-hop': 'remove-me',
    etag: '"fresh"'
  }, 'OK');
  const finished = once(stream, 'finish');
  handler.onResponseData(controller, Buffer.from('cached'));
  handler.onResponseEnd(controller, []);
  await finished;

  assert.equal(stored.length, 1);
  assert.equal(stored[0].value.etag, '"fresh"');
  assert.equal(stored[0].value.headers['x-hop'], undefined);
  assert.deepEqual(received, ['status:200', 'cached', 'end']);
});


test('Cache API stores, matches, lists and deletes cached responses', { skip: !supported }, async () => {
  const undici = load();
  const name = 'crossjs-coverage-' + process.pid + '-' + Date.now();
  const cache = await undici.caches.open(name);
  const url = 'https://cache-api.test/item?version=1';

  try {
    await cache.put(url, new undici.Response('cached body', {
      headers: { 'content-type': 'text/plain' }
    }));

    assert.equal(await undici.caches.has(name), true);
    assert.ok((await undici.caches.keys()).includes(name));
    assert.equal(await (await cache.match(url)).text(), 'cached body');
    assert.equal(await cache.match('https://cache-api.test/item?version=2'), undefined);
    assert.equal(
      await (await cache.match('https://cache-api.test/item?version=2', { ignoreSearch: true })).text(),
      'cached body'
    );
    assert.equal(
      await (await undici.caches.match(url, { cacheName: name })).text(),
      'cached body'
    );

    const matches = await cache.matchAll();
    assert.equal(matches.length, 1);
    assert.equal(await matches[0].text(), 'cached body');
    const keys = await cache.keys();
    assert.equal(keys.length, 1);
    assert.equal(keys[0].url, url);
    assert.equal(await cache.delete('https://cache-api.test/item?version=2'), false);
    assert.equal(await cache.delete(url), true);
    assert.equal(await cache.match(url), undefined);

    await assert.rejects(
      cache.put('ftp://cache-api.test/item', new undici.Response('invalid')),
      /http\/s scheme/
    );
    await assert.rejects(
      cache.put('https://cache-api.test/partial', new undici.Response('partial', { status: 206 })),
      /206/
    );
    await assert.rejects(
      cache.put('https://cache-api.test/vary', new undici.Response('vary', { headers: { vary: '*' } })),
      /vary/
    );
    await assert.rejects(
      cache.put(new undici.Request('https://cache-api.test/post', { method: 'POST' }), new undici.Response('post')),
      /GET/
    );
  } finally {
    await undici.caches.delete(name);
  }

  assert.equal(await undici.caches.has(name), false);
  assert.equal((await undici.caches.keys()).includes(name), false);
});


test('EventSourceStream parses chunked UTF-8 fields, line endings and ignored fields', { skip: !supported }, async () => {
  const { EventSourceStream } = require('../../modules/web/src/vendor/undici/lib/web/eventsource/eventsource-stream.js');
  const stream = new EventSourceStream({
    eventSourceSettings: { origin: 'https://events.test', lastEventId: 'old' }
  });
  const received = [];
  stream.on('data', event => received.push(event));

  // Split the BOM across writes and the event fields across arbitrary chunks.
  stream.write(Buffer.from([0xEF]));
  stream.write(Buffer.from([0xBB]));
  stream.end(Buffer.from([
    0xBF, ...Buffer.from('event: update\\r\\ndata: first\\r\\ndata: second\\r\\nid: 42\\r\\nretry: 1500\\r\\nunknown: ignored\\r\\n: comment\\r\\n\\r\\n')
  ]));
  await once(stream, 'end');

  assert.deepEqual(received, [{
    type: 'update',
    options: { data: 'first\\nsecond', lastEventId: '42', origin: 'https://events.test' }
  }]);
  assert.equal(stream.state.lastEventId, '42');
  assert.equal(stream.state.reconnectionTime, 1500);
  assert.equal(stream.checkBOM, false);
  assert.equal(stream.chunks.length, 0);
});

test('EventSourceStream validates IDs, retry values and event size limits', { skip: !supported }, async () => {
  const { EventSourceStream } = require('../../modules/web/src/vendor/undici/lib/web/eventsource/eventsource-stream.js');
  const stream = new EventSourceStream({ eventSourceSettings: { lastEventId: 'initial' } });
  const received = [];
  stream.on('data', event => received.push(event));
  stream.end(Buffer.from('id: invalid\\u0000id\\nretry: 1.5\\ndata: retained\\n\\nid:\\nretry: 250\\n\\n'));
  await once(stream, 'end');

  assert.deepEqual(received.map(event => event.options.data), ['retained']);
  assert.equal(stream.state.lastEventId, '');
  assert.equal(stream.state.reconnectionTime, 250);

  const limited = new EventSourceStream({ maxEventSize: 4 });
  const errorPromise = once(limited, 'error');
  limited.end(Buffer.from('data: too-large\\n\\n'));
  const [error] = await errorPromise;
  assert.match(error.message, /message size exceeded/);
});

test('WebSocket ByteParser handles data, fragmented messages and control frames', { skip: !supported }, async () => {
  const { ByteParser } = require('../../modules/web/src/vendor/undici/lib/web/websocket/receiver.js');
  const { opcodes, states, sentCloseFrameState } = require('../../modules/web/src/vendor/undici/lib/web/websocket/constants.js');
  const socket = new PassThrough();
  const socketOutput = [];
  socket.on('data', chunk => socketOutput.push(chunk));
  const messages = [];
  const pings = [];
  const pongs = [];
  const handler = {
    readyState: states.OPEN,
    socket,
    closeState: new Set(),
    controller: { abort() {} },
    onMessage(opcode, data) { messages.push({ opcode, data: Buffer.from(data) }); },
    onPing(data) { pings.push(Buffer.from(data)); },
    onPong(data) { pongs.push(Buffer.from(data)); },
    onParserError(error) { throw error; },
    onParserDrain() {},
    onSocketClose() {},
    onSocketData() {},
    onSocketError() {}
  };
  const parser = new ByteParser(handler, null);
  const write = buffer => new Promise((resolve, reject) => {
    parser.write(buffer, error => error ? reject(error) : resolve());
  });
  const frame = (opcode, data, fin = true) => Buffer.concat([
    Buffer.from([(fin ? 0x80 : 0) | opcode, data.length]),
    data
  ]);

  try {
    await write(frame(opcodes.TEXT, Buffer.from('hello')));
    assert.equal(messages[0].opcode, opcodes.TEXT);
    assert.equal(messages[0].data.toString(), 'hello');

    await write(frame(opcodes.TEXT, Buffer.from('hel'), false));
    await write(frame(opcodes.CONTINUATION, Buffer.from('lo')));
    assert.equal(messages[1].data.toString(), 'hello');

    await write(frame(opcodes.PING, Buffer.from('p')));
    await write(frame(opcodes.PONG, Buffer.from('q')));
    assert.equal(pings[0].toString(), 'p');
    assert.equal(pongs[0].toString(), 'q');
    assert.ok(socketOutput.some(chunk => (chunk[0] & 0x0F) === opcodes.PONG));

    await write(frame(opcodes.CLOSE, Buffer.from([0x03, 0xE8])));
    assert.equal(handler.readyState, states.CLOSING);
    assert.ok(handler.closeState.has(sentCloseFrameState.RECEIVED));
    assert.ok(handler.closeState.has(sentCloseFrameState.SENT));
  } finally {
    parser.destroy();
    socket.destroy();
  }
});

test('WebSocket ByteParser rejects malformed frames and enforces payload limits', { skip: !supported }, async () => {
  const { ByteParser } = require('../../modules/web/src/vendor/undici/lib/web/websocket/receiver.js');
  const { states } = require('../../modules/web/src/vendor/undici/lib/web/websocket/constants.js');

  const makeParser = options => {
    const socket = new PassThrough();
    let aborted = 0;
    const handler = {
      readyState: states.OPEN,
      socket,
      closeState: new Set(),
      controller: { abort() { aborted++; } },
      onMessage() {},
      onPing() {},
      onPong() {},
      onParserError() {},
      onParserDrain() {},
      onSocketClose() {},
      onSocketData() {},
      onSocketError() {}
    };
    return { parser: new ByteParser(handler, null, options), handler, socket, aborted: () => aborted };
  };
  const write = (parser, data) => new Promise(resolve => parser.write(data, resolve));

  for (const [label, data, options] of [
    ['masked frame', Buffer.from([0x81, 0x80, 0, 0, 0, 0]), {}],
    ['reserved bits', Buffer.from([0xC1, 0]), {}],
    ['unknown opcode', Buffer.from([0x83, 0]), {}],
    ['oversized payload', Buffer.from([0x81, 3, 97, 98, 99]), { maxPayloadSize: 2 }],
    ['unexpected continuation', Buffer.from([0x80, 0]), {}]
  ]) {
    const item = makeParser(options);
    try {
      await write(item.parser, data);
      assert.ok(item.aborted() > 0, label);
    } finally {
      item.parser.destroy();
      item.socket.destroy();
    }
  }

  const parser = new ByteParser({
    readyState: states.OPEN,
    socket: new PassThrough(),
    closeState: new Set(),
    controller: { abort() {} },
    onMessage() {}, onPing() {}, onPong() {}, onParserError() {},
    onParserDrain() {}, onSocketClose() {}, onSocketData() {}, onSocketError() {}
  }, null);
  assert.deepEqual(parser.parseCloseBody(Buffer.alloc(0)), {
    code: undefined, reason: '', error: false
  });
  assert.equal(parser.parseCloseBody(Buffer.from([0x03, 0xED])).error, true);
  assert.deepEqual(parser.parseCloseBody(Buffer.from([0x03, 0xE8, 0xEF, 0xBB, 0xBF, 0x6F, 0x6B])), {
    code: 1000, reason: 'ok', error: false
  });
  assert.equal(parser.parseCloseBody(Buffer.from([0x03, 0xE8, 0xFF])).code, 1007);
  parser.destroy();
});
