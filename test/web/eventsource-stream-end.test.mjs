import test from 'node:test';
import assert from 'node:assert/strict';
import { createEventSource } from '../../src/web/eventsource.js';

const stream = body => new Response(body, { headers: { 'content-type': 'text/event-stream' } });

async function collect(bodies) {
  const events = [], sentIds = [];
  let source;
  await new Promise(resolve => {
    source = createEventSource('https://events.test/', {
      retry: 0,
      fetch: async (url, { headers }) => {
        sentIds.push(headers['Last-Event-ID']);
        if (sentIds.length > bodies.length) {
          resolve();
          return new Response(null, { status: 204 });
        }
        return stream(bodies[sentIds.length - 1]);
      }
    });
    source.onmessage = event => events.push([event.data, event.lastEventId]);
  });
  source.close();
  return { events, sentIds };
}

for (const [label, tail] of [['a complete line', 'id: 2\ndata: cut\n'], ['a partial line', 'id: 2\ndata: cu']]) {
  test(`EventSource discards an unfinished event ending in ${label}`, async () => {
    const { events, sentIds } = await collect(['id: 1\ndata: one\n\n' + tail, 'id: 2\ndata: two\n\n']);
    assert.deepEqual(events, [['one', '1'], ['two', '2']]);
    assert.deepEqual(sentIds, [undefined, '1', '2']);
  });
}

test('EventSource dispatches an event ended by a final carriage return', async () => {
  const { events } = await collect(['data: one\r\r']);
  assert.deepEqual(events, [['one', '']]);
});
