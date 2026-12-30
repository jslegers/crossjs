'use strict';
var fs = require('fs');
var path = require('path');
var db = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'compatibility.json'), 'utf8'));
var ids = Object.create(null);
var detectionModes = ['native-api', 'node-runtime', 'not-implemented'];
db.features.forEach(function (feature) {
  if (!feature.id || ids[feature.id]) throw new Error('Missing or duplicate feature id: ' + feature.id);
  ids[feature.id] = true;
  if (['implemented', 'partial', 'planned'].indexOf(feature.status) < 0) throw new Error('Invalid status: ' + feature.id);
  if (detectionModes.indexOf(feature.detection) < 0) throw new Error('Missing or invalid detection metadata: ' + feature.id);
  if (feature.status === 'planned' && feature.detection !== 'not-implemented') throw new Error('Planned feature must not claim a detector: ' + feature.id);
  if (feature.status !== 'planned' && feature.domain === 'node' && feature.detection !== 'node-runtime') throw new Error('Node feature must use node-runtime detection: ' + feature.id);
  if (feature.status !== 'planned' && feature.domain !== 'node' && feature.detection !== 'native-api') throw new Error('Feature must use native-api detection: ' + feature.id);
  ['node', 'browsers'].forEach(function (target) {
    if (!feature.support || !feature.support[target] || typeof feature.support[target] !== 'object') {
      throw new Error('Missing support metadata: ' + feature.id + '/' + target);
    }
  });
});
if (!db.policy || !db.policy.featureDetection || !db.policy.featureDetection.meaning) {
  throw new Error('Missing feature-detection policy.');
}
console.log('Validated ' + db.features.length + ' compatibility records and detection metadata.');
