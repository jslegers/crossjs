import { VirtualFS } from '../runtime/index.mjs';

const original = new VirtualFS();
original.mkdirSync('/workspace', { recursive: true });
original.writeFileSync('/workspace/state.json', JSON.stringify({ version: 1 }));

// Persist the serializable snapshot using your application's storage of choice.
const snapshot = original.snapshot();
const serialized = JSON.stringify(snapshot);

// Restore into a fresh filesystem instance.
const restored = VirtualFS.fromSnapshot(JSON.parse(serialized));
console.log(restored.readFileSync('/workspace/state.json', 'utf8'));
