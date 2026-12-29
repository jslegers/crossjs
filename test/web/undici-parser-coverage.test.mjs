import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import net from 'node:net';
import { once } from 'node:events';

const require = createRequire(import.meta.url);
const supported = Number(process.versions.node.split('.')[0]) >= 22;
const undici = require('../../modules/web/src/vendor/undici/index.js');

async function withRawResponse (raw, options, run) {
  const server = net.createServer(socket => {
    socket.once('data', () => socket.end(raw));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');

  const address = server.address();
  const client = new undici.Client(`http://127.0.0.1:${address.port}`, options);

  try {
    return await run(client);
  } finally {
    await new Promise(resolve => client.destroy(null, resolve));
    await new Promise(resolve => server.close(resolve));
  }
}

test('HTTP/1 parser handles informational responses, chunked bodies and trailers', { skip: !supported }, async () => {
  const infos = [];
  const result = await withRawResponse(
    'HTTP/1.1 103 Early Hints\\r\\nLink: </style.css>; rel=preload\\r\\n\\r\\n' +
    'HTTP/1.1 200 OK\\r\\nTransfer-Encoding: chunked\\r\\nTrailer: x-check\\r\\nConnection: close\\r\\n\\r\\n' +
    '2\\r\\nok\\r\\n3\\r\\nyes\\r\\n0\\r\\nx-check: complete\\r\\n\\r\\n',
    {},
    client => client.request({
      path: '/',
      method: 'GET',
      onInfo (info) { infos.push(info.statusCode); }
    })
  );

  assert.deepEqual(infos, [103]);
  assert.equal(result.statusCode, 200);
  assert.equal(await result.body.text(), 'okyes');
  assert.equal(result.trailers['x-check'], 'complete');
});

test('HTTP/1 parser enforces configured response-size and header limits', { skip: !supported }, async () => {
  await assert.rejects(
    withRawResponse(
      'HTTP/1.1 200 OK\\r\\nContent-Length: 4\\r\\nConnection: close\\r\\n\\r\\ndata',
      { maxResponseSize: 2 },
      async client => {
        const response = await client.request({ path: '/', method: 'GET' });
        return response.body.text();
      }
    ),
    /response size exceeded/i
  );

  await assert.rejects(
    withRawResponse(
      'HTTP/1.1 200 OK\\r\\nX-Large: ' + 'x'.repeat(256) + '\\r\\nContent-Length: 0\\r\\nConnection: close\\r\\n\\r\\n',
      { maxHeaderSize: 128 },
      client => client.request({ path: '/', method: 'GET' })
    ),
    /headers overflow|header.*size/i
  );
});

test('HTTP/1 parser rejects invalid status lines and malformed chunk framing', { skip: !supported }, async () => {
  await assert.rejects(
    withRawResponse(
      'HTTP/1.1 20X Broken\\r\\nContent-Length: 0\\r\\nConnection: close\\r\\n\\r\\n',
      {},
      client => client.request({ path: '/', method: 'GET' })
    )
  );

  await assert.rejects(
    withRawResponse(
      'HTTP/1.1 200 OK\\r\\nTransfer-Encoding: chunked\\r\\nConnection: close\\r\\n\\r\\n' +
      'Z\\r\\nnot-a-size\\r\\n0\\r\\n\\r\\n',
      {},
      async client => {
        const response = await client.request({ path: '/', method: 'GET' });
        return response.body.text();
      }
    )
  );
});

test('HTTP/1 parser suppresses response bodies for HEAD and no-content statuses', { skip: !supported }, async () => {
  const head = await withRawResponse(
    'HTTP/1.1 200 OK\\r\\nContent-Length: 20\\r\\nConnection: close\\r\\n\\r\\n',
    {},
    client => client.request({ path: '/', method: 'HEAD' })
  );
  assert.equal(head.statusCode, 200);
  assert.equal(await head.body.text(), '');

  const noContent = await withRawResponse(
    'HTTP/1.1 204 No Content\\r\\nConnection: close\\r\\n\\r\\n',
    {},
    client => client.request({ path: '/', method: 'GET' })
  );
  assert.equal(noContent.statusCode, 204);
  assert.equal(await noContent.body.text(), '');
});
