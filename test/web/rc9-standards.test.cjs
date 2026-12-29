'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const urlImpl = require('../../src/polyfills/web/url.cjs');
const streams = require('../../src/polyfills/web/streams.cjs');
const { FormData } = require('../../src/polyfills/web/form-data.cjs');
const fetchImpl = require('../../src/polyfills/web/fetch.cjs');

test('RC9 URL host parsing', () => {
  assert.equal(new urlImpl.URL('http://0x7f.1/').hostname, '127.0.0.1');
  assert.equal(new urlImpl.URL('http://0177.1/').hostname, '127.0.0.1');
  assert.equal(new urlImpl.URL('http://ｅｘａｍｐｌｅ.com/').hostname, 'example.com');
  assert.equal(new urlImpl.URL('http://bücher.example/').hostname, 'xn--bcher-kva.example');
  assert.equal(new urlImpl.URL('http://[2001:0db8:0:0:0:0:0:1]/').hostname, '[2001:db8::1]');
  assert.throws(() => new urlImpl.URL('http://1.2.3.4.5/'), TypeError);
});

test('RC9 BYOB views preserve view type and buffer ownership', async () => {
  const rs = new streams.ReadableStream({ type: 'bytes', pull(c) { c.enqueue(new Uint8Array([4, 5, 6])); c.close(); } });
  const reader = rs.getReader({ mode: 'byob' });
  const input = new DataView(new ArrayBuffer(4));
  const result = await reader.read(input);
  assert.ok(result.value instanceof DataView);
  assert.deepEqual(Array.from(new Uint8Array(result.value.buffer, result.value.byteOffset, result.value.byteLength)), [4, 5, 6]);
  assert.equal(input.buffer.byteLength, 0, 'BYOB read transfers and detaches the supplied buffer');
  assert.notEqual(result.value.buffer, input.buffer);
  assert.equal((await reader.read(new Uint8Array(2))).done, true);
  reader.releaseLock();
});

test('RC9 BYOB close responds with EOF and invalidates stale requests', async () => {
  let controller;
  const rs = new streams.ReadableStream({ type: 'bytes', start(c) { controller = c; } });
  const reader = rs.getReader({ mode: 'byob' });
  const pending = reader.read(new Uint8Array(2));
  await Promise.resolve();
  controller.close();
  const request = controller.byobRequest;
  request.respond(0);
  assert.equal((await pending).done, true);
  assert.throws(() => request.respond(0), TypeError);
  reader.releaseLock();
});

test('RC9 multipart round trip preserves text and file bytes', async () => {
  const form = new FormData();
  form.append('title', 'hello');
  form.append('upload', new (require('../../src/polyfills/web/blob.cjs').File)([new Uint8Array([0, 255, 13, 10])], 'bytes.bin', { type: 'application/octet-stream' }));
  const encoded = await form.encodeMultipart('crossjs-rc8-boundary');
  const decoded = FormData.parseMultipart(new Uint8Array(await encoded.arrayBuffer()), encoded.type);
  assert.equal(decoded.get('title'), 'hello');
  assert.equal(decoded.get('upload').name, 'bytes.bin');
  assert.deepEqual(Array.from(new Uint8Array(await decoded.get('upload').arrayBuffer())), [0, 255, 13, 10]);
  const streamed = form.streamMultipart('crossjs-rc8-stream');
  const reader = streamed.getReader(); let total = 0;
  while (true) { const part = await reader.read(); if (part.done) break; total += part.value.byteLength; }
  assert.ok(total > 50);
});

test('RC9 Node Fetch streams FormData multipart uploads', async t => {
  let received = Buffer.alloc(0), contentType = '';
  const server = http.createServer((req, res) => {
    contentType = req.headers['content-type'];
    req.on('data', chunk => { received = Buffer.concat([received, chunk]); });
    req.on('end', () => res.end('received'));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const form = new FormData(); form.append('field', 'streamed-value');
  const response = await fetchImpl.fetch(`http://127.0.0.1:${server.address().port}/upload`, { method: 'POST', body: form });
  assert.equal(await response.text(), 'received');
  const parsed = FormData.parseMultipart(new Uint8Array(received), contentType);
  assert.equal(parsed.get('field'), 'streamed-value');
});

test('RC9 Node Fetch enforces CORS preflight and response policy', async t => {
  const seen = [];
  const server = http.createServer((req, res) => {
    seen.push([req.method, req.headers.origin, req.headers['access-control-request-method']]);
    if (req.method === 'OPTIONS') {
      res.writeHead(204, { 'access-control-allow-origin': 'http://client.example', 'access-control-allow-methods': 'PUT', 'access-control-allow-headers': 'x-crossjs-test' });
      return res.end();
    }
    res.writeHead(200, { 'access-control-allow-origin': 'http://client.example', 'content-type': 'text/plain' });
    res.end('cors-ok');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const target = `http://127.0.0.1:${server.address().port}/resource`;
  const response = await fetchImpl.fetch(target, { method: 'PUT', headers: { 'x-crossjs-test': 'yes' }, body: 'payload', referrer: 'http://client.example/page', mode: 'cors' });
  assert.equal(await response.text(), 'cors-ok');
  assert.equal(seen[0][0], 'OPTIONS');
  assert.equal(seen[1][0], 'PUT');
  await assert.rejects(fetchImpl.fetch(target, { method: 'PUT', headers: { 'x-crossjs-test': 'yes' }, body: 'payload', referrer: 'http://blocked.example/page', mode: 'cors' }), /CORS/);
});

test('RC9 IDNA contextual and bidi checks reject invalid labels', () => {
  assert.ok(new urlImpl.URL('http://l·l.example/').hostname.startsWith('xn--'));
  assert.throws(() => new urlImpl.URL('http://a·l.example/'), /CONTEXTO/);
  assert.throws(() => new urlImpl.URL('http://a\u200db.example/'), /CONTEXTJ/);
  assert.ok(new urlImpl.URL('http://क्\u200dष.example/').hostname.startsWith('xn--'));
  assert.throws(() => new urlImpl.URL('http://abcא.example/'), /bidi/i);
  assert.throws(() => new urlImpl.URL('http://ا١۲.example/'), /digit sets/);
});

test('RC9 BYOB transfers ArrayBuffers and preserves typed-array alignment', async () => {
  const rs = new streams.ReadableStream({ type: 'bytes', pull(c) { c.enqueue(new Uint8Array([1, 2, 3, 4])); c.close(); } });
  const reader = rs.getReader({ mode: 'byob' });
  const input = new Uint16Array(2);
  const result = await reader.read(input);
  assert.equal(input.buffer.byteLength, 0);
  assert.ok(result.value instanceof Uint16Array);
  assert.equal(result.value.byteLength, 4);
  assert.deepEqual(Array.from(new Uint8Array(result.value.buffer, result.value.byteOffset, result.value.byteLength)), [1, 2, 3, 4]);
});

test('RC9 FormData includes only successful controls and selected submitter', () => {
  const submitter = { name: 'commit', value: 'save', type: 'submit', form: null, disabled: false };
  const form = { elements: [
    { name: 'title', value: 'hello', type: 'text' },
    { name: 'skip', value: 'x', type: 'text', disabled: true },
    { name: 'agree', value: 'yes', type: 'checkbox', checked: false },
    submitter
  ] };
  submitter.form = form;
  const data = new FormData(form, submitter);
  assert.deepEqual(Array.from(data.entries()), [['title', 'hello'], ['commit', 'save']]);
});

test('RC9 multipart accepts boundary parameters and RFC 5987 filenames', () => {
  const body = '--edge\r\nContent-Disposition: form-data; name="upload"; filename*=UTF-8\'\'caf%C3%A9.txt\r\nContent-Type: text/plain\r\n\r\nhello\r\n--edge--\r\n';
  const parsed = FormData.parseMultipart(new TextEncoder().encode(body), 'multipart/form-data; charset=utf-8; boundary="edge"');
  assert.equal(parsed.get('upload').name, 'café.txt');
});

test('RC9 Node Fetch checks every redirect hop and credential wildcard rules', async t => {
  const target = http.createServer((req, res) => {
    res.writeHead(200, { 'access-control-allow-origin': 'http://client.example' });
    res.end('target');
  });
  await new Promise(resolve => target.listen(0, '127.0.0.1', resolve));
  t.after(() => target.close());
  const redirect = http.createServer((req, res) => {
    res.writeHead(302, { location: `http://127.0.0.1:${target.address().port}/final`, 'access-control-allow-origin': 'http://client.example' });
    res.end();
  });
  await new Promise(resolve => redirect.listen(0, '127.0.0.1', resolve));
  t.after(() => redirect.close());
  const response = await fetchImpl.fetch(`http://127.0.0.1:${redirect.address().port}/start`, { referrer: 'http://client.example/page', mode: 'cors' });
  assert.equal(await response.text(), 'target');
  const wildcard = http.createServer((req, res) => { res.writeHead(200, { 'access-control-allow-origin': '*' }); res.end('no'); });
  await new Promise(resolve => wildcard.listen(0, '127.0.0.1', resolve));
  t.after(() => wildcard.close());
  await assert.rejects(fetchImpl.fetch(`http://127.0.0.1:${wildcard.address().port}/`, { referrer: 'http://client.example/page', mode: 'cors', credentials: 'include' }), /CORS/);
});
