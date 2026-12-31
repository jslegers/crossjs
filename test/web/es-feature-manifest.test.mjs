import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const compatibility = JSON.parse(fs.readFileSync(path.join(root, 'compatibility.json'), 'utf8'));
const runtimeRegistry = JSON.parse(fs.readFileSync(path.join(root, 'src/util/runtime/feature-registry.json'), 'utf8'));

test('every ECMAScript feature has edition, normative reference and paired module metadata', () => {
  const features = compatibility.features.filter(feature => feature.domain === 'ecmascript');
  assert.ok(features.length >= 18);
  for (const feature of features) {
    assert.ok(Array.isArray(feature.edition) && feature.edition.length, feature.id);
    assert.match(feature.spec, /^https:\/\//, feature.id);
    assert.equal(typeof feature.rootFeature, 'boolean', feature.id);
    if (feature.status === 'planned') {
      assert.equal(feature.module, undefined, feature.id + ' must not claim an implementation');
      assert.equal(feature.rootFeature, false, feature.id);
      assert.equal(runtimeRegistry[feature.id], undefined, feature.id);
    } else {
      assert.match(feature.module, /^src\\/es\\/.+\\.cjs$/, feature.id);
      assert.ok(fs.existsSync(path.join(root, feature.module)), feature.id + ' CJS');
      assert.ok(fs.existsSync(path.join(root, feature.module.replace(/\\.cjs$/, '.mjs'))), feature.id + ' ESM');
      if (feature.rootFeature) assert.equal(runtimeRegistry[feature.id]?.cjs, './es/' + path.basename(feature.module), feature.id);
      else assert.equal(runtimeRegistry[feature.id], undefined, feature.id);
    }
    if (feature.test262) {
      assert.match(feature.test262.directory, /^built-ins\//, feature.id);
      assert.ok(feature.test262.target && feature.test262.key, feature.id);
    }
  }
});

test('the core-js aggregate is isolated at the ES component root', () => {
  assert.ok(fs.existsSync(path.join(root, 'src/es/core-js.bundle.js')));
  assert.ok(fs.existsSync(path.join(root, 'src/es/core-js.LICENSE')));
  assert.equal(fs.existsSync(path.join(root, 'src/es/vendor')), false);
});
