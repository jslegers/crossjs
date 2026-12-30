'use strict';
const modules = require('./modules.cjs');
const cache = Object.create(null);
function loadUtilModule(name) {
  if (!modules.includes(name)) throw new RangeError('Unknown CrossJS utility module: ' + name);
  if (!Object.prototype.hasOwnProperty.call(cache, name)) cache[name] = require('./' + name + '.cjs');
  return cache[name];
}
function loadUtils(names) {
  const selected = names === undefined ? modules : (Array.isArray(names) ? names : [names]);
  const result = {};
  for (const name of selected) Object.assign(result, loadUtilModule(name));
  return result;
}
module.exports = { utilModules: modules, loadUtilModule, loadUtils };
