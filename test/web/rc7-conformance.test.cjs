'use strict';
const assert = require('node:assert/strict');
const { URL, URLSearchParams } = require('../../src/polyfills/web/url.cjs');
const { ReadableStream } = require('../../src/polyfills/web/streams.cjs');
const { Blob } = require('../../src/polyfills/web/blob.cjs');
const { FormData } = require('../../src/polyfills/web/form-data.cjs');
const { fetch } = require('../../src/polyfills/web/fetch.cjs');
const http = require('node:http');
(async () => {
  assert.equal(new URL('https://例え.テスト/').hostname, 'xn--r8jz45g.xn--zckzah');
  assert.equal(new URL('https://[2001:0db8:0:0:0:0:0:1]/').hostname, '[2001:db8::1]');
  assert.equal(new URL('https://[::ffff:192.0.2.1]/').hostname, '[::ffff:c000:201]');
  assert.throws(() => new URL('https://[1:2:3]/'), TypeError);
  assert.equal(new URLSearchParams([['x', '~ *']]).toString(), 'x=%7E+*');

  const closed = new ReadableStream({ start(c) { c.close(); } });
  const reader = closed.getReader();
  await reader.closed;
  assert.equal((await reader.read()).done, true);

  let sourceCancelled = 0;
  const [left, right] = new ReadableStream({ pull(c) { c.enqueue('x'); }, cancel() { sourceCancelled++; } }).tee();
  await left.cancel('left');
  assert.equal(sourceCancelled, 0);
  await right.cancel('right');
  assert.equal(sourceCancelled, 1);

  const blob = new Blob(['stream-body']);
  const blobReader = blob.stream().getReader();
  assert.equal(new TextDecoder().decode((await blobReader.read()).value), 'stream-body');
  assert.equal((await blobReader.read()).done, true);

  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    res.write('part-');
    res.end(Buffer.concat(chunks));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const endpoint = 'http://127.0.0.1:' + server.address().port;
    const form = new FormData(); form.append('alpha', 'one'); form.append('alpha', 'two');
    const formResponse = await fetch(endpoint, { method: 'POST', body: form });
    const formText = await formResponse.text();
    assert.match(formText, /part-+crossjs-/);
    assert.match(formText, /name="alpha"/);
    assert.match(formText, /one/);
    assert.match(formText, /two/);

    const upload = new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('stream-upload')); c.close(); } });
    const streamed = await fetch(endpoint, { method: 'POST', body: upload });
    assert.equal(await streamed.text(), 'part-stream-upload');
  } finally { await new Promise(resolve => server.close(resolve)); }
  console.log('RC7 conformance regression tests passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
