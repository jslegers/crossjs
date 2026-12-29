import test from 'node:test';
import assert from 'node:assert/strict';
import { URL, ReadableStream, FormData, File, fetch } from '../../index.mjs';
import http from 'node:http';

test('RC9 ESM exports updated URL and BYOB behavior', async () => {
  assert.equal(new URL('http://0x7f.1/').hostname, '127.0.0.1');
  const stream = new ReadableStream({ type: 'bytes', pull(c) { c.enqueue(new Uint8Array([8, 9])); c.close(); } });
  const reader = stream.getReader({ mode: 'byob' });
  const result = await reader.read(new DataView(new ArrayBuffer(4)));
  assert.ok(result.value instanceof DataView);
  assert.deepEqual(Array.from(new Uint8Array(result.value.buffer, result.value.byteOffset, result.value.byteLength)), [8, 9]);
});

test('RC9 ESM BYOB close completes pending reads', async () => {
  let controller;
  const stream = new ReadableStream({ type: 'bytes', start(c) { controller = c; } });
  const reader = stream.getReader({ mode: 'byob' });
  const pending = reader.read(new Uint8Array(2));
  await Promise.resolve();
  controller.close();
  controller.byobRequest.respond(0);
  assert.equal((await pending).done, true);
});

test('RC9 ESM multipart parsing and serialization', async () => {
  const form = new FormData();
  form.append('file', new File([new Uint8Array([1, 0, 255])], 'x.bin'));
  const body = await form.encodeMultipart('esm-boundary');
  const parsed = FormData.parseMultipart(new Uint8Array(await body.arrayBuffer()), body.type);
  assert.deepEqual(Array.from(new Uint8Array(await parsed.get('file').arrayBuffer())), [1, 0, 255]);
});

test('RC9 ESM Fetch streams multipart FormData uploads', async t => {
  let received = Buffer.alloc(0), contentType = '';
  const server = http.createServer((req, res) => {
    contentType = req.headers['content-type'];
    req.on('data', chunk => { received = Buffer.concat([received, chunk]); });
    req.on('end', () => res.end('received'));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const form = new FormData(); form.append('field', 'esm-streamed');
  const response = await fetch(`http://127.0.0.1:${server.address().port}/upload`, { method: 'POST', body: form });
  assert.equal(await response.text(), 'received');
  const parsed = FormData.parseMultipart(new Uint8Array(received), contentType);
  assert.equal(parsed.get('field'), 'esm-streamed');
});

test('RC9 ESM Node Fetch enforces CORS on preflight requests', async t => {
  const server = http.createServer((req, res) => {
    if (req.method === 'OPTIONS') return res.writeHead(204, {
      'access-control-allow-origin': 'http://esm-client.test',
      'access-control-allow-methods': 'PATCH',
      'access-control-allow-headers': 'x-esm-test'
    }).end();
    res.writeHead(200, { 'access-control-allow-origin': 'http://esm-client.test' }).end('ok');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const response = await fetch(`http://127.0.0.1:${server.address().port}/`, {
    method: 'PATCH', headers: { 'x-esm-test': '1' }, body: 'x',
    referrer: 'http://esm-client.test/page', mode: 'cors'
  });
  assert.equal(await response.text(), 'ok');
});
