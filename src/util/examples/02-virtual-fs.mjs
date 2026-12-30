import { VirtualFS } from '../runtime/index.mjs';

const fs = new VirtualFS({ maxFileSize: 1024 * 1024 });
fs.mkdirSync('/app/data', { recursive: true });
fs.writeFileSync('/app/data/message.txt', 'hello');
fs.appendFileSync('/app/data/message.txt', ' CrossJS');

const fd = fs.openSync('/app/data/message.txt', 'r');
const bytes = new Uint8Array(5);
fs.readSync(fd, bytes, 0, bytes.length, 0);
fs.closeSync(fd);

console.log(new TextDecoder().decode(bytes)); // hello
console.log(fs.readdirSync('/app/data'));
console.log(fs.statSync('/app/data/message.txt').size);
