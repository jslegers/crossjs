'use strict';
const exportMap = require('./export-map.cjs');
const cache = Object.create(null);
const namespace = {};

Object.keys(exportMap).forEach(function (name) {
  Object.defineProperty(namespace, name, {
    configurable: true,
    enumerable: true,
    get: function () {
      const moduleId = exportMap[name];
      if (!Object.prototype.hasOwnProperty.call(cache, moduleId)) {
        cache[moduleId] = require('./' + moduleId + '.cjs');
      }
      return cache[moduleId][name];
    },
    set: function (value) {
      Object.defineProperty(namespace, name, {
        configurable: true,
        enumerable: true,
        writable: true,
        value: value
      });
    }
  });
});

module.exports = namespace;
