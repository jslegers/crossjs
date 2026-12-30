'use strict';
const exportMap = require('./export-map.cjs');
const cache = Object.create(null);
const target = Object.create(null);
let namespace;

namespace = new Proxy(target, {
  get: function (_target, key) {
    if (key === Symbol.toStringTag) return 'CrossJSUtilityNamespace';
    if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(exportMap, key)) return undefined;
    const moduleId = exportMap[key];
    if (!Object.prototype.hasOwnProperty.call(cache, moduleId)) {
      cache[moduleId] = require('./' + moduleId + '.cjs');
    }
    return cache[moduleId][key];
  },
  has: function (_target, key) {
    return typeof key === 'string' && Object.prototype.hasOwnProperty.call(exportMap, key);
  },
  ownKeys: function () { return Object.keys(exportMap); },
  getOwnPropertyDescriptor: function (_target, key) {
    if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(exportMap, key)) return undefined;
    return { configurable: true, enumerable: true, get: function () { return namespace[key]; } };
  }
});

module.exports = namespace;
