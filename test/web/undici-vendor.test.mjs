import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const supported = Number(process.versions.node.split('.')[0]) >= 22;

test('vendored Undici loader is cached and exposes fetch and WebSocket adapters', { skip: !supported }, async () => {
  const vendor = await import('../../modules/web/src/undici-vendor.js');
  vendor._resetUndiciCache();

  const [first, second] = await Promise.all([
    vendor.loadVendoredUndici(),
    vendor.loadVendoredUndici()
  ]);

  assert.equal(first, second);
  assert.equal(first.source, 'vendored-undici');
  assert.equal(typeof first.module.fetch, 'function');

  const fetchApi = await vendor.getUndiciFetch();
  assert.equal(fetchApi.source, 'vendored-undici');
  for (const key of ['fetch', 'Request', 'Response', 'Headers', 'FormData', 'WebSocket', 'EventSource']) {
    assert.ok(fetchApi[key], key);
  }

  const websocketApi = await vendor.getUndiciWebSocket();
  assert.equal(typeof websocketApi.WebSocket, 'function');
  assert.equal(websocketApi.source, 'vendored-undici');
  assert.equal((await vendor.loadVendoredUndici()).module, first.module);
});

test('vendored Undici Fetch works through MockAgent without network access', { skip: !supported }, async () => {
  const undici = require('../../modules/web/src/vendor/undici/index.js');
  const dispatcher = new undici.MockAgent();
  dispatcher.disableNetConnect();

  try {
    dispatcher.get('http://crossjs.test')
      .intercept({ path: '/json', method: 'GET' })
      .reply(200, { ok: true, source: 'mock' }, {
        headers: { 'content-type': 'application/json', 'x-crossjs': 'undici' }
      });

    const response = await undici.fetch('http://crossjs.test/json', { dispatcher });
    assert.equal(response.status, 200);
    assert.equal(response.ok, true);
    assert.equal(response.headers.get('x-crossjs'), 'undici');
    assert.deepEqual(await response.json(), { ok: true, source: 'mock' });
    assert.equal(dispatcher.pendingInterceptors().length, 0);
  } finally {
    await dispatcher.close();
  }
});

test('vendored Undici request API handles response bodies and request options', { skip: !supported }, async () => {
  const undici = require('../../modules/web/src/vendor/undici/index.js');
  const dispatcher = new undici.MockAgent();
  dispatcher.disableNetConnect();

  try {
    dispatcher.get('http://crossjs.test')
      .intercept({ path: '/text', method: 'GET' })
      .reply(202, 'accepted', { headers: { 'content-type': 'text/plain' } });

    const result = await undici.request('http://crossjs.test/text', { dispatcher });
    assert.equal(result.statusCode, 202);
    assert.equal(await result.body.text(), 'accepted');
    assert.equal(dispatcher.pendingInterceptors().length, 0);
  } finally {
    await dispatcher.close();
  }
});

test('vendored Undici Request, Response and Headers enforce Fetch semantics', { skip: !supported }, async () => {
  const undici = require('../../modules/web/src/vendor/undici/index.js');
  const headers = new undici.Headers({ 'x-test': 'one' });
  headers.append('x-test', 'two');
  assert.equal(headers.get('x-test'), 'one, two');
  assert.equal(headers.has('x-test'), true);

  const request = new undici.Request('https://crossjs.test/path', {
    method: 'POST',
    headers,
    body: 'payload'
  });
  assert.equal(request.method, 'POST');
  assert.equal(request.headers.get('x-test'), 'one, two');
  assert.equal(await request.text(), 'payload');

  const response = undici.Response.json({ answer: 42 }, { status: 201 });
  assert.equal(response.status, 201);
  assert.equal(response.ok, true);
  assert.equal(response.headers.get('content-type'), 'application/json');
  assert.deepEqual(await response.clone().json(), { answer: 42 });
  assert.equal((await response.json()).answer, 42);
  assert.throws(() => response.clone(), TypeError);
  assert.equal(undici.Response.error().type, 'error');
  assert.equal(undici.Response.redirect('https://crossjs.test/next', 307).status, 307);
  assert.throws(() => undici.Response.redirect('https://crossjs.test/', 200), RangeError);
});

test('vendored Undici cookie helpers parse, serialize, retrieve and delete cookies', { skip: !supported }, async () => {
  const undici = require('../../modules/web/src/vendor/undici/index.js');
  const headers = new undici.Headers();

  undici.setCookie(headers, {
    name: 'session',
    value: 'abc',
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'Lax'
  });

  const cookies = undici.getSetCookies(headers);
  assert.equal(cookies.length, 1);
  assert.equal(cookies[0].name, 'session');
  assert.equal(cookies[0].value, 'abc');
  assert.equal(cookies[0].httpOnly, true);

  headers.set('cookie', 'a=1; b=two=three');
  assert.deepEqual({ ...undici.getCookies(headers) }, { a: '1', b: 'two=three' });
  assert.equal(undici.parseCookie('theme=dark; Path=/').name, 'theme');

  undici.deleteCookie(headers, 'session', { path: '/' });
  assert.match(headers.get('set-cookie'), /session=;/);
  assert.throws(() => undici.setCookie(headers, { name: 'bad' }), TypeError);
});

test('vendored Undici MIME helpers accept valid types and reject malformed input', { skip: !supported }, async () => {
  const undici = require('../../modules/web/src/vendor/undici/index.js');
  assert.deepEqual(undici.parseMIMEType(' Text/Plain ; charset=UTF-8 '), {
    type: 'text',
    subtype: 'plain',
    essence: 'text/plain',
    parameters: new Map([['charset', 'UTF-8']])
  });
  assert.equal(undici.parseMIMEType('not a mime type'), 'failure');
  assert.equal(undici.serializeAMimeType(undici.parseMIMEType('application/json')), 'application/json');
});

test('CrossJS HTTP resolver prefers native Fetch and exposes vendored Undici fallback', { skip: !supported }, async () => {
  const http = await import('../../modules/web/src/fetch-http.js');
  const nativeTarget = { fetch: async () => new Response('native') };
  const native = await http.resolveHttpFetch(nativeTarget);
  assert.equal(native.source, 'native');
  assert.equal(await (await native.fetch('https://example.test')).text(), 'native');

  const adapter = await http.loadVendoredUndici();
  assert.equal(adapter.source, 'vendored-undici');
  assert.equal(typeof adapter.module.fetch, 'function');
});
