import bigeasy, {
  Destructible,
  extant,
  hashFnv,
  keyify
} from 'crossjs/util/bigeasy';

const record = { name: 'worker', state: 'ready' };
const key = keyify.stringify(record);
const restored = keyify.parse(key);
const selected = extant.coalesce(null, undefined, restored.state);
const bytes = new TextEncoder().encode(key);
const hash = hashFnv(0, bytes, 0, bytes.length);

const lifecycle = new Destructible('bigeasy-example');
lifecycle.destruct(() => console.log('worker stopped'));
lifecycle.destroy();
await lifecycle.promise;

console.log({
  selected,
  hash,
  availableComponents: Object.keys(bigeasy).length
});
