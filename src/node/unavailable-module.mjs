function unavailable(moduleName, name) {
  return Object.assign(new Error(moduleName + '.' + name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
export function createUnavailableModule(moduleName) {
  return new Proxy(Object.create(null), {
    get(_target, key) {
      if (key === 'then') return undefined;
      if (key === Symbol.toStringTag) return moduleName;
      return function unavailableNodeApi() { throw unavailable(moduleName, String(key)); };
    },
    has() { return true; }
  });
}
