// In-memory filesystem with a Node-like fs adapter. Nothing touches your disk.
import assert from 'node:assert/strict';
import { VirtualFS } from '../../runtime.mjs';                       // crossjs/runtime
import { createFsAdapter } from '../../modules/node/fs.mjs';          // crossjs/node/fs

const fs = createFsAdapter(new VirtualFS());
fs.mkdirSync('/app');
await fs.promises.writeFile('/app/note.txt', 'virtual');
assert.equal(await fs.promises.readFile('/app/note.txt', 'utf8'), 'virtual');
console.log('files:', fs.readdirSync('/app'));
