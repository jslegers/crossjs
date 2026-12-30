'use strict';
const modules = require('./modules.cjs');
const cache = Object.create(null);
function loadUtilModule(name) {
  if (!modules.includes(name)) return Promise.reject(new RangeError('Unknown CrossJS utility module: ' + name));
  if (!Object.prototype.hasOwnProperty.call(cache, name)) {
    try { cache[name] = Promise.resolve(require('./' + name + '.cjs')); }
    catch (error) { return Promise.reject(error); }
  }
  return cache[name];
}
async function loadUtils(names) {
  const selected = names === undefined ? modules : (Array.isArray(names) ? names : [names]);
  const loaded = await Promise.all(selected.map(loadUtilModule));
  return Object.assign({}, ...loaded);
}
module.exports = { utilModules: modules, loadUtilModule, loadUtils };
