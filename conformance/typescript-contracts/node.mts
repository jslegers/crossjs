import process from 'crossjs/node/process';
import stringDecoder from 'crossjs/node/string-decoder';
import { Channel, channel, hasSubscribers, subscribe, unsubscribe, tracingChannel } from 'crossjs/node/diagnostics-channel';

const processTitle: string = process.title;
const uptime: number = process.uptime();
const time: [number, number] = process.hrtime();
process.nextTick(() => undefined);
process.on('warning', warning => void warning);
const memory = process.memoryUsage();

const decoder = new stringDecoder.StringDecoder('utf8');
const partial: string = decoder.write(new Uint8Array([0xe2, 0x82]));
const complete: string = decoder.end(new Uint8Array([0xac]));
const plain: string = decoder.text(new Uint8Array([65]));

const events = channel<{ value: number }>('crossjs.contract');
const listener = (message: { value: number }) => void message.value;
const isChannel: boolean = events instanceof Channel;
subscribe('crossjs.contract', listener);
events.publish({ value: 1 });
const active: boolean = hasSubscribers('crossjs.contract');
const removed: boolean = unsubscribe('crossjs.contract', listener);
const trace = tracingChannel('crossjs.contract');
trace.start.subscribe(() => undefined);
const traced: number = trace.traceSync(() => 42);

// @ts-expect-error process IDs must be numeric
process.kill('not-a-pid');
// @ts-expect-error StringDecoder accepts byte buffers, not strings
decoder.write('not-bytes');
// @ts-expect-error channel names must be strings or symbols
channel({ invalid: true });

void [processTitle, uptime, time, memory, partial, complete, plain, isChannel, active, removed, traced];
