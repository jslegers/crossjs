import test from 'node:test';
import assert from 'node:assert/strict';
import { URL, URLSearchParams, ReadableStream, WritableStream, TransformStream, Headers, Request, Response } from '../../index.mjs';

test('RC5 Web implementations are exported from native ESM', async () => {
  assert.equal(new URL('/x', 'https://example.test/a').href, 'https://example.test/x');
  assert.equal(new URLSearchParams('a=1').get('a'), '1');
  const stream = new ReadableStream({ start(c) { c.enqueue(7); c.close(); } });
  assert.deepEqual(await stream.getReader().read(), { value: 7, done: false });
  const sink = []; const writer = new WritableStream({ write(v) { sink.push(v); } }).getWriter();
  await writer.write('ok'); await writer.close(); assert.deepEqual(sink, ['ok']);
  const transform = new TransformStream({ transform(v, c) { c.enqueue(v + 1); } });
  const tw = transform.writable.getWriter(); const tr = transform.readable.getReader();
  await tw.write(1); assert.deepEqual(await tr.read(), { value: 2, done: false }); await tw.close();
  const headers = new Headers({ 'x-rc5': 'yes' }); assert.equal(headers.get('X-RC5'), 'yes');
  assert.equal(await new Request('https://example.test', { method: 'POST', body: 'a' }).text(), 'a');
  assert.equal(await new Response('body').text(), 'body');
});
