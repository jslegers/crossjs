import assert from 'node:assert/strict';
import url from '../../src/web/polyfills/url.mjs';
import streams from '../../src/web/polyfills/streams.mjs';
import blob from '../../src/web/polyfills/blob.mjs';
import form from '../../src/web/polyfills/form-data.mjs';
assert.equal(new url.URL('https://例え.テスト/').hostname, 'xn--r8jz45g.xn--zckzah');
assert.equal(new url.URL('https://[::1]/').hostname, '[::1]');
assert.equal(new url.URLSearchParams([['a', '~ *']]).toString(), 'a=%7E+*');
const rs = new streams.ReadableStream({ type: 'bytes', pull(c) { c.enqueue(new Uint8Array([7, 8])); c.close(); } });
const byob = rs.getReader({ mode: 'byob' });
assert.deepEqual(Array.from((await byob.read(new Uint8Array(2))).value), [7, 8]);
const b = new blob.Blob(['esm']);
assert.equal(new TextDecoder().decode((await b.stream().getReader().read()).value), 'esm');
const fd = new form.FormData(); fd.append('x', 'y');
const multipart = await fd.encodeMultipart('crossjs-test-boundary');
assert.match(await multipart.text(), /name="x"/);
console.log('RC7 ESM conformance tests passed');
import fetchModule from '../../src/web/polyfills/fetch.mjs';
import http from 'node:http';
const server = http.createServer(async (req, res) => {
  const chunks = []; for await (const chunk of req) chunks.push(chunk);
  res.write('esm-'); res.end(Buffer.concat(chunks));
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
try {
  const endpoint = 'http://127.0.0.1:' + server.address().port;
  const upload = new streams.ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('stream')); c.close(); } });
  const response = await fetchModule.fetch(endpoint, { method: 'POST', body: upload });
  assert.equal(await response.text(), 'esm-stream');
  const formUpload = new form.FormData(); formUpload.append('esm-field', 'esm-value');
  const formResponse = await fetchModule.fetch(endpoint, { method: 'POST', body: formUpload });
  const formText = await formResponse.text();
  assert.match(formText, /name=\"esm-field\"/); assert.match(formText, /esm-value/);
} finally { await new Promise(resolve => server.close(resolve)); }
