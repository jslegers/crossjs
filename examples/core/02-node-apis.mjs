import assert from 'node:assert/strict';
import Buffer from '../../src/node/buffer.mjs';          // crossjs/node/buffer
import EventEmitter from '../../src/node/events.mjs';    // crossjs/node/events
import path from '../../src/node/path.mjs';              // crossjs/node/path
import { parse, stringify } from '../../src/node/querystring.mjs'; // crossjs/node/querystring

const hex = Buffer.from('héllo').toString('hex');
assert.equal(Buffer.from(hex, 'hex').toString(), 'héllo');

const bus = new EventEmitter();
bus.once('greet', name => console.log('hello', name));
bus.emit('greet', 'world');

assert.equal(path.join('/srv', 'app', '../data.json'), '/srv/data.json');
assert.equal(stringify({ tag: ['a', 'b'] }), 'tag=a&tag=b');
assert.deepEqual(parse('tag=a&tag=b').tag, ['a', 'b']);
console.log('hex:', hex);
