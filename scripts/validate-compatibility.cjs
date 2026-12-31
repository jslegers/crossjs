'use strict';
var fs = require('fs');
var path = require('path');
var db = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'compatibility.json'), 'utf8'));
var ids = Object.create(null);
db.features.forEach(function (feature) {
  if (!feature.id || ids[feature.id]) throw new Error('Missing or duplicate feature id: ' + feature.id);
  ids[feature.id] = true;
  if (['implemented', 'partial', 'planned'].indexOf(feature.status) < 0) throw new Error('Invalid status: ' + feature.id);
  if (['native-api', 'node-runtime', 'bundle-marker', 'not-implemented'].indexOf(feature.detection) < 0) throw new Error('Missing or invalid detection metadata: ' + feature.id);
  if (feature.status === 'planned' && feature.detection !== 'not-implemented') throw new Error('Planned feature must not claim a detector: ' + feature.id);
  if (feature.status !== 'planned' && feature.id === 'es.core-js' && feature.detection !== 'bundle-marker') throw new Error('core-js feature must use bundle-marker detection: ' + feature.id);
  if (feature.status !== 'planned' && feature.domain === 'node' && feature.detection !== 'node-runtime') throw new Error('Node feature must use node-runtime detection: ' + feature.id);
  if (feature.status !== 'planned' && feature.domain !== 'node' && feature.detection !== 'native-api' && feature.id !== 'es.core-js') throw new Error('Feature must use native-api detection: ' + feature.id);
  ['node', 'browsers'].forEach(function (target) {
    if (!feature.support || !feature.support[target] || typeof feature.support[target] !== 'object') {
      throw new Error('Missing support metadata: ' + feature.id + '/' + target);
    }
  });
});
// ECMAScript entries are traceable from a public compatibility id to a
// maintained implementation, normative edition/clause and (where mapped) Test262.
var runtimeRegistry = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src/util/runtime/feature-registry.json'), 'utf8'));
db.features.filter(function (feature) { return feature.domain === 'ecmascript'; }).forEach(function (feature) {
  if (!Array.isArray(feature.edition) || !feature.edition.length || feature.edition.some(function (edition) { return typeof edition !== 'string' || !edition; })) {
    throw new Error('Missing ECMAScript edition metadata: ' + feature.id);
  }
  if (typeof feature.spec !== 'string' || !/^https:\/\//.test(feature.spec)) {
    throw new Error('Missing normative/upstream specification URL: ' + feature.id);
  }
  if (typeof feature.rootFeature !== 'boolean') {
    throw new Error('Missing root installer metadata: ' + feature.id);
  }
  var runtimeEntry = runtimeRegistry[feature.id];
  if (feature.status === 'planned') {
    if (feature.module !== undefined) {
      throw new Error('Planned feature must not claim an implementation module: ' + feature.id);
    }
    if (feature.rootFeature || runtimeEntry) {
      throw new Error('Planned feature must not be registered as a root installer: ' + feature.id);
    }
  } else {
    if (typeof feature.module !== 'string' || !/^src\\/es\\/[a-z0-9-]+\\.cjs$/.test(feature.module)) {
      throw new Error('Missing or invalid ECMAScript implementation module: ' + feature.id);
    }
    var cjsPath = path.join(__dirname, '..', feature.module);
    var esmPath = cjsPath.replace(/\\.cjs$/, '.mjs');
    if (!fs.existsSync(cjsPath) || !fs.existsSync(esmPath)) {
      throw new Error('Missing CommonJS or generated ESM implementation: ' + feature.id);
    }
    var expectedModule = './es/' + path.basename(feature.module);
    if (feature.rootFeature && (!runtimeEntry || runtimeEntry.cjs !== expectedModule)) {
      throw new Error('Compatibility/runtime registry module mismatch: ' + feature.id);
    }
    if (!feature.rootFeature && runtimeEntry) {
      throw new Error('Standalone ECMAScript module must not be registered as a root installer: ' + feature.id);
    }
  }
  if (feature.test262) {
    var test262 = feature.test262;
    if (typeof test262.directory !== 'string' || !/^built-ins\//.test(test262.directory) ||
        typeof test262.target !== 'string' || typeof test262.key !== 'string') {
      throw new Error('Invalid Test262 mapping: ' + feature.id);
    }
  }
});
if (!db.policy || !db.policy.featureDetection || !db.policy.featureDetection.meaning) throw new Error('Missing feature-detection policy.');
console.log('Validated ' + db.features.length + ' compatibility records and detection metadata.');
