'use strict';
var fs = require('fs');
var path = require('path');
var db = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'compatibility.json'), 'utf8'));
var ids = Object.create(null);
db.features.forEach(function (feature) {
  if (!feature.id || ids[feature.id]) throw new Error('Missing or duplicate feature id: ' + feature.id);
  ids[feature.id] = true;
  if (['implemented', 'partial', 'planned'].indexOf(feature.status) < 0) throw new Error('Invalid status: ' + feature.id);
  ['node', 'browsers'].forEach(function (target) {
    if (!feature.support || !feature.support[target] || typeof feature.support[target] !== 'object') {
      throw new Error('Missing support metadata: ' + feature.id + '/' + target);
    }
  });
});
console.log('Validated ' + db.features.length + ' compatibility records.');
