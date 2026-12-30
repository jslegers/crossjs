'use strict';
const featureLoader = require('./src/util/runtime/feature-loader.cjs');
const runtime = featureLoader.createFeatureRuntime();
module.exports = {
  registry: featureLoader.registry,
  loadFeature: async function (feature) { return runtime.loadFeature(feature); },
  loadFeatures: async function (features) { return Promise.all(features.map(runtime.loadFeature)); },
  installFeature: async function (feature, options) { return runtime.installFeatureAsync(feature, options || {}); },
  featureStatus: runtime.featureStatus
};
