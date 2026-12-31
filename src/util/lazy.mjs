const loaders = Object.freeze({
  errors: () => import('./errors.mjs'),
  cache: () => import('./cache.mjs'),
  timing: () => import('./timing.mjs'),
  function: () => import('./function.mjs'),
  object: () => import('./object.mjs'),
  number: () => import('./number.mjs'),
  string: () => import('./string.mjs'),
  array: () => import('./array.mjs'),
  async: () => import('./async.mjs'),
  when: () => import('./when.mjs'),
  date: () => import('./date.mjs'),
  random: () => import('./random-browser.mjs'),
  crypto: () => import('./crypto.mjs'),
  bytes: () => import('./bytes.mjs'),
  'io/index': () => import('./io/index.mjs'),
  collections: () => import('./collections.mjs'),
  traits: () => import('./traits.mjs'),
  webgpu: () => import('./webgpu.mjs'),
  gpu: () => import('./gpu.mjs')
});
export const utilModules = Object.freeze(Object.keys(loaders));
const cache = new Map();

/** Load one utility module asynchronously without evaluating unrelated modules. */
export async function loadUtilModule(name) {
  const loader = loaders[name];
  if (!loader) throw new RangeError('Unknown CrossJS utility module: ' + name);
  if (!cache.has(name)) {
    const pending = loader().catch(error => { cache.delete(name); throw error; });
    cache.set(name, pending);
  }
  const loaded = await cache.get(name);
  return loaded && loaded.default !== undefined ? loaded.default : loaded;
}

/** Load and merge only the requested utility modules, preserving aggregator precedence. */
export async function loadUtils(names) {
  const selected = names === undefined ? utilModules : (Array.isArray(names) ? names : [names]);
  const loaded = await Promise.all(selected.map(loadUtilModule));
  return Object.assign({}, ...loaded);
}
export default { utilModules, loadUtilModule, loadUtils };
