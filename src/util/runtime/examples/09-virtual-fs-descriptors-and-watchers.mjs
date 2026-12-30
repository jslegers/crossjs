import { VirtualFS } from '../../../runtime.mjs';

const fs = new VirtualFS();
fs.mkdirSync('/data');
fs.writeFileSync('/data/log.txt', 'start');

const events = [];
const watcher = fs.watch('/data', { recursive: true }, (event, filename) => {
  events.push({ event, filename });
});

const fd = fs.openSync('/data/log.txt', 'r+');
const patch = new TextEncoder().encode('ready');
fs.writeSync(fd, patch, 0, patch.length, 0);
fs.closeSync(fd);

fs.appendFileSync('/data/log.txt', '\nfinished');
watcher.close();

console.log('Content:', fs.readFileSync('/data/log.txt', 'utf8'));
console.log('Observed changes:', events);

// Promise and callback-compatible APIs are also available.
console.log('Async read:', await fs.promises.readFile('/data/log.txt', 'utf8'));
console.log('Exists:', await new Promise(resolve => fs.exists('/data/log.txt', resolve)));
