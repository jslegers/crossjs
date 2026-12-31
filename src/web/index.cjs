'use strict';
/**
 * CommonJS bridge. Web source is maintained as native ESM so the
 * complete surface can be loaded without a transpilation step.
 */
exports.load = function load() { return import("./index.mjs"); };
exports.installAll = async function installAll(target, options) {
  const api = await exports.load();
  return api.installAll(target || globalThis, options || {});
};
exports.ensurePlatform = async function ensurePlatform(target, options) {
  const api = await exports.load();
  return api.ensurePlatform(target || globalThis, options || {});
};
